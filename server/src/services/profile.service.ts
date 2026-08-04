import { db } from "../db/client.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";
import { listOffersForProfile } from "./offer.service.js";
import { getReputationStats } from "./transaction.service.js";
import { createMemberWallet, fundNewMemberWallet, isBlockchainEnabled } from "./blockchain.service.js";
import { COMMUNITY_POT_PROFILE_ID } from "../types/domain.js";
import type { AvatarPreset, DirectoryMember, Lens, OfferKind, Profile, Reach, Value } from "../types/domain.js";

/**
 * Raw shape of a `profiles` row as SQLite returns it: `thread_lenses` and
 * `core_values` are still JSON strings, and `wallet_private_key` must
 * never leak into a `Profile` (see mapRowToProfile) — it's read directly
 * by name only where it's actually needed (getWalletPrivateKey below).
 */
interface ProfileRow {
  id: string;
  name: string;
  avatar_url: string | null;
  avatar_preset: AvatarPreset | null;
  intention: string;
  primary_lens: Lens;
  thread_lenses: string;
  core_values: string;
  location: string | null;
  reach: Reach;
  website_url: string | null;
  instagram_handle: string | null;
  youtube_channel: string | null;
  whatsapp_phone: string | null;
  hours_balance: number;
  membership_contribution: Profile["membership_contribution"];
  wallet_address: string | null;
  wallet_private_key: string | null;
  created_at: string;
}

function mapRowToProfile(row: ProfileRow): Profile {
  // Deliberately destructured out and discarded — never spread into the
  // returned Profile, which is what the API sends to clients.
  const { wallet_private_key: _walletPrivateKey, thread_lenses, core_values, ...publicFields } = row;
  return {
    ...publicFields,
    thread_lenses: JSON.parse(thread_lenses) as Lens[],
    values: JSON.parse(core_values) as Value[],
  };
}

export interface CreateProfileInput {
  id: string;
  name: string;
  avatar_url: string | null;
  intention: string;
  primary_lens: Lens;
  thread_lenses: Lens[];
  values: Value[];
  location: string | null;
  reach: Reach;
}

/**
 * Creates a member's profile at the end of onboarding, with the 3-Hour
 * welcome grant. [PHASE 2] When the blockchain integration is enabled,
 * this also generates the member's invisible wallet and mints that same
 * welcome grant on-chain — see blockchain.service.ts. That step is
 * best-effort: if it fails (network hiccup, etc.), the profile still
 * exists with its DB balance intact, since the database remains the
 * source of truth (PRD section 7).
 */
export async function createProfile(input: CreateProfileInput): Promise<Profile> {
  if (input.thread_lenses.length > 2) {
    throw new ValidationError("You can pick up to 2 thread lenses");
  }
  if (input.values.length > 5) {
    throw new ValidationError("You can pick up to 5 values");
  }
  if (!input.name.trim()) {
    throw new ValidationError("Name is required");
  }

  // Onboarding's "Finish" step can be retried (a double-click, or a retry
  // after the offers-adding step below failed even though the profile
  // itself was created). Treat a second call for the same account as a
  // no-op rather than crashing on the primary-key/foreign-key violation —
  // this also matters once the blockchain integration is on, since
  // otherwise a retry would mint a second welcome grant to a second wallet.
  const alreadyExists = db.prepare("SELECT id FROM profiles WHERE id = ?").get(input.id);
  if (alreadyExists) {
    return getProfileById(input.id);
  }

  const row = {
    id: input.id,
    name: input.name.trim(),
    avatar_url: input.avatar_url,
    intention: input.intention.trim(),
    primary_lens: input.primary_lens,
    thread_lenses: JSON.stringify(input.thread_lenses),
    core_values: JSON.stringify(input.values),
    location: input.location,
    reach: input.reach,
  };

  db.prepare(
    `INSERT INTO profiles (id, name, avatar_url, intention, primary_lens, thread_lenses, core_values, location, reach)
     VALUES (@id, @name, @avatar_url, @intention, @primary_lens, @thread_lenses, @core_values, @location, @reach)`,
  ).run(row);

  const profile = getProfileById(input.id);

  if (isBlockchainEnabled) {
    try {
      const wallet = createMemberWallet();
      db.prepare("UPDATE profiles SET wallet_address = ?, wallet_private_key = ? WHERE id = ?").run(
        wallet.address,
        wallet.privateKey,
        input.id,
      );
      await fundNewMemberWallet(wallet.address, profile.hours_balance);
      return getProfileById(input.id);
    } catch (err) {
      console.error(`[blockchain] Failed to set up an on-chain wallet for profile ${input.id}:`, err);
    }
  }

  return profile;
}

export function getProfileById(id: string): Profile {
  const row = db.prepare("SELECT * FROM profiles WHERE id = ?").get(id) as
    | ProfileRow
    | undefined;
  if (!row) throw new NotFoundError("Profile");
  return mapRowToProfile(row);
}

export interface UpdateProfileInput {
  name?: string;
  avatar_url?: string | null;
  avatar_preset?: AvatarPreset | null;
  intention?: string;
  primary_lens?: Lens;
  thread_lenses?: Lens[];
  values?: Value[];
  location?: string | null;
  reach?: Reach;
  website_url?: string | null;
  instagram_handle?: string | null;
  youtube_channel?: string | null;
  whatsapp_phone?: string | null;
  membership_contribution?: Profile["membership_contribution"];
}

const UPDATABLE_FIELDS = [
  "name",
  "avatar_url",
  "avatar_preset",
  "intention",
  "primary_lens",
  "thread_lenses",
  "values",
  "location",
  "reach",
  "website_url",
  "instagram_handle",
  "youtube_channel",
  "whatsapp_phone",
  "membership_contribution",
] as const satisfies readonly (keyof UpdateProfileInput)[];

/** `values` is the JS/API field name; the DB column is `core_values` (see schema.sql). */
const COLUMN_OVERRIDES: Partial<Record<(typeof UPDATABLE_FIELDS)[number], string>> = {
  values: "core_values",
};

/** Applies a partial update to a profile (used by "Edit profile" from My Village). */
export function updateProfile(id: string, patch: UpdateProfileInput): Profile {
  if (patch.thread_lenses && patch.thread_lenses.length > 2) {
    throw new ValidationError("You can pick up to 2 thread lenses");
  }
  if (patch.values && patch.values.length > 5) {
    throw new ValidationError("You can pick up to 5 values");
  }

  const fieldsToUpdate = UPDATABLE_FIELDS.filter((field) => patch[field] !== undefined);
  if (fieldsToUpdate.length === 0) {
    return getProfileById(id);
  }

  const setClause = fieldsToUpdate
    .map((field) => `${COLUMN_OVERRIDES[field] ?? field} = @${field}`)
    .join(", ");
  const params: Record<string, unknown> = { id };
  for (const field of fieldsToUpdate) {
    const value = patch[field];
    params[field] = field === "thread_lenses" || field === "values" ? JSON.stringify(value) : value;
  }

  db.prepare(`UPDATE profiles SET ${setClause} WHERE id = @id`).run(params);
  return getProfileById(id);
}

export interface DirectoryFilters {
  /** Filter to members whose primary or thread lenses include this lens. */
  lens?: Lens;
  /** Filter to members who have at least one listing of this kind (offer or seek). */
  kind?: OfferKind;
  reach?: Reach;
  /** Case-insensitive search across name, intention, and offer/seek text. */
  search?: string;
}

/**
 * Lists members for the Directory grid (PRD section 5.2), applying the
 * lens / offering-seeking / reach / search filters and attaching each
 * member's offers + total Hours contributed, so the card can be rendered
 * without a second round trip per member.
 */
export function listProfiles(filters: DirectoryFilters): DirectoryMember[] {
  const conditions: string[] = ["id != @excludedId"];
  const params: Record<string, unknown> = { excludedId: COMMUNITY_POT_PROFILE_ID };

  if (filters.lens) {
    conditions.push("(primary_lens = @lens OR thread_lenses LIKE @lensLike)");
    params.lens = filters.lens;
    params.lensLike = `%"${filters.lens}"%`;
  }

  if (filters.reach) {
    // A member whose reach is "both" is local for some offers and global for
    // others, so they should show up under either filter, not just an exact match.
    conditions.push("(reach = @reach OR reach = 'both')");
    params.reach = filters.reach;
  }

  if (filters.kind) {
    conditions.push(
      "id IN (SELECT profile_id FROM offers WHERE kind = @kind)",
    );
    params.kind = filters.kind;
  }

  if (filters.search) {
    conditions.push(
      `(name LIKE @searchLike OR intention LIKE @searchLike
        OR id IN (SELECT profile_id FROM offers WHERE text LIKE @searchLike))`,
    );
    params.searchLike = `%${filters.search}%`;
  }

  const rows = db
    .prepare(
      `SELECT * FROM profiles WHERE ${conditions.join(" AND ")} ORDER BY created_at ASC`,
    )
    .all(params) as ProfileRow[];

  return rows.map((row) => {
    const profile = mapRowToProfile(row);
    return {
      ...profile,
      offers: listOffersForProfile(profile.id),
      hours_contributed: getReputationStats(profile.id).hours_contributed,
    };
  });
}
