/**
 * Domain types for WholeHearted Village.
 *
 * These mirror the data model in section 4 of the PRD 1:1 (same table
 * names, same field names) so the JSON the API returns can be compared
 * directly against the spec. When this app moves to a real Supabase
 * project (PRD section 7, Phase 2), these shapes should need no changes.
 */

/** The four "gifts a member brings to the Village." Colors are defined client-side. */
export type Lens = "People" | "Planet" | "Prosperity" | "Purpose";

export const ALL_LENSES: readonly Lens[] = ["People", "Planet", "Prosperity", "Purpose"];

/** What a member cares about — a fixed set a member picks up to 5 from during onboarding. */
export type Value =
  | "Truth"
  | "Trust"
  | "Freedom"
  | "Abundance"
  | "Healing"
  | "Connection"
  | "Reciprocity"
  | "Regeneration"
  | "Creativity"
  | "Sovereignty"
  | "Play"
  | "Service"
  | "Courage"
  | "Growth";

export const ALL_VALUES: readonly Value[] = [
  "Truth",
  "Trust",
  "Freedom",
  "Abundance",
  "Healing",
  "Connection",
  "Reciprocity",
  "Regeneration",
  "Creativity",
  "Sovereignty",
  "Play",
  "Service",
  "Courage",
  "Growth",
];

/** Whether a member is browsing/offering locally or open to global connections. */
/** "both" means open to either — a member can offer some things in person and others remotely. */
export type Reach = "local" | "global" | "both";

/** An offer is either something a member gives ("offer") or something they need ("seek"). */
export type OfferKind = "offer" | "seek";

/** Lifecycle of a Connect request between two members. */
export type ConnectionStatus = "pending" | "accepted" | "declined";

/** How a member fulfills their Membership commitment (PRD section 5.7). */
export type MembershipContribution = "money" | "service_hours";

/** A curated set of friendly emoji avatars, for members who'd rather not link a photo. */
export type AvatarPreset = "sprout" | "sun" | "butterfly" | "wave" | "star";

export const ALL_AVATAR_PRESETS: readonly AvatarPreset[] = ["sprout", "sun", "butterfly", "wave", "star"];

/**
 * A member of the Village.
 *
 * `id` is the same id as the account used to sign in (auth_users.id in the
 * DB), matching the PRD's note that `profiles.id` = the auth user id.
 */
export interface Profile {
  id: string;
  name: string;
  /** At most one of avatar_url / avatar_preset is ever set — see schema.sql. Neither set falls back to initials. */
  avatar_url: string | null;
  avatar_preset: AvatarPreset | null;
  /** What brought this member here, and what they're hoping to give or find. */
  intention: string;
  primary_lens: Lens;
  /** Up to 2 secondary lenses. Stored as JSON in SQLite, exposed as an array here. */
  thread_lenses: Lens[];
  /** Up to 5 values (see ALL_VALUES). Stored as JSON in SQLite, exposed as an array here. */
  values: Value[];
  location: string | null;
  reach: Reach;
  /** Optional links a member can add to their profile — all nullable, nothing here is required. */
  website_url: string | null;
  instagram_handle: string | null;
  youtube_channel: string | null;
  whatsapp_phone: string | null;
  hours_balance: number;
  membership_contribution: MembershipContribution | null;
  /** [PHASE 2] The member's on-chain wallet address, if the blockchain integration is enabled. Public. */
  wallet_address: string | null;
  created_at: string;
}

/** Something a member offers to give, or is seeking, in the Directory. */
export interface Offer {
  id: string;
  profile_id: string;
  text: string;
  kind: OfferKind;
  created_at: string;
}

/**
 * One row on the Offers Board: an offer/seek plus enough of its owning
 * member's profile to render a card without a second lookup per row.
 */
export interface OfferWithProfile extends Offer {
  profile_name: string;
  profile_avatar_url: string | null;
  profile_avatar_preset: AvatarPreset | null;
  profile_primary_lens: Lens;
  profile_location: string | null;
  profile_reach: Reach;
}

/** A Connect request from one member to another. */
export interface Connection {
  id: string;
  from_profile: string;
  to_profile: string;
  note: string;
  status: ConnectionStatus;
  created_at: string;
}

/**
 * One entry in the Hours ledger: a transfer of `hours` Hours from one
 * member to another. This table is the single source of truth for
 * balances while the app runs on the database (see PRD section 4 note
 * and section 7 for the future on-chain mirror).
 */
export interface Transaction {
  id: string;
  from_profile: string;
  to_profile: string;
  hours: number;
  note: string | null;
  /** [PHASE 2] The on-chain transaction hash, if this transfer was mirrored on Monad. */
  tx_hash: string | null;
  created_at: string;
}

/**
 * Text-only feedback (deliberately no star/numeric score — see the "no
 * star ratings" note on ReputationStats) left by the member who sent
 * Hours for a transaction (the one who was helped), about the member who
 * received them (the one who helped). At most one per transaction.
 */
export interface Comment {
  id: string;
  transaction_id: string;
  author_profile: string;
  subject_profile: string;
  text: string;
  created_at: string;
}

/** A comment plus enough of its author's profile to render it without a second lookup. */
export interface CommentWithAuthor extends Comment {
  author_name: string;
  author_avatar_url: string | null;
}

/** A post on the Village Board (Directory homepage) — see schema.sql for why this is seed-only for now. */
export type BoardPostKind = "announcement" | "event" | "org_callout";

export interface BoardPost {
  id: string;
  kind: BoardPostKind;
  title: string;
  body: string;
  /** Event-only. */
  event_date: string | null;
  location: string | null;
  /** Org callout-only — the org's display name. */
  org_name: string | null;
  link_url: string | null;
  created_at: string;
}

/** One row in the Directory's "Top Contributors" list — enough of a profile to render a chip. */
export interface TopContributor {
  id: string;
  name: string;
  avatar_url: string | null;
  avatar_preset: AvatarPreset | null;
  primary_lens: Lens;
  hours_contributed: number;
}

/** The id of the shared community account that "Donate to the Community Pot" sends Hours to. */
export const COMMUNITY_POT_PROFILE_ID = "community-pot";

/**
 * Lifecycle of a formal exchange between two members (PRD section 7):
 * A proposes -> B accepts (signed) or declines -> either party marks it
 * complete once fulfilled.
 */
export type AgreementStatus = "proposed" | "signed" | "declined" | "complete";

/**
 * A formal exchange between two members — the money rail alongside Hours,
 * for when an exchange is bigger than a simple Hours send (time, in-kind,
 * or money). Real payment processing and the on-chain contract are out of
 * scope for now; this just captures the flow and reserves the `fee` /
 * `onchain_tx` fields for later.
 */
export interface Agreement {
  id: string;
  party_a: string;
  party_b: string;
  a_provides: string;
  b_provides: string;
  money_amount: number | null;
  term: string | null;
  status: AgreementStatus;
  fee: number | null;
  onchain_tx: string | null;
  created_at: string;
}

/**
 * A member as shown in the Directory grid (PRD section 5.2): their
 * profile plus their offers (so the card can show "their top offer in
 * one line") and how many Hours they've contributed overall.
 */
export interface DirectoryMember extends Profile {
  offers: Offer[];
  hours_contributed: number;
}

/**
 * One row in the Directory homepage's "Suggested Connections" — a
 * lightweight heuristic match (shared values, shared lens, offer/seek
 * keyword overlap; see matching.service.ts) with short human-readable
 * reasons for why they were surfaced.
 */
export interface SuggestedMatch {
  id: string;
  name: string;
  avatar_url: string | null;
  avatar_preset: AvatarPreset | null;
  primary_lens: Lens;
  thread_lenses: Lens[];
  values: Value[];
  reasons: string[];
}

/**
 * The three reputation numbers shown on a member profile (PRD section
 * 5.3). Deliberately no star rating anywhere — reputation here is
 * contribution only. Note the direction: per PRD section 1, "when
 * someone helps you, you send them Hours" — so *receiving* Hours means
 * you were the one who helped.
 *  - hours_given: Hours sent to other members (you were helped, and paid for it).
 *  - hours_received: Hours received from other members (you helped them).
 *  - hours_contributed: hours_received + Hours donated to the community
 *    pot — the fullest measure of "what this member has put into the Village."
 */
export interface ReputationStats {
  hours_given: number;
  hours_received: number;
  hours_contributed: number;
}
