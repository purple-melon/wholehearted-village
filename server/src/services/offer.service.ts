import { db } from "../db/client.js";
import { generateId } from "../utils/ids.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";
import { COMMUNITY_POT_PROFILE_ID } from "../types/domain.js";
import type { Lens, Offer, OfferKind, OfferWithProfile, Reach } from "../types/domain.js";

/** Adds an offer ("what I offer") or seek ("what I'm seeking") to a member's profile. */
export function addOffer(profileId: string, text: string, kind: OfferKind): Offer {
  const trimmedText = text.trim();
  if (!trimmedText) {
    throw new ValidationError("Offer text cannot be empty");
  }

  const offer: Offer = {
    id: generateId(),
    profile_id: profileId,
    text: trimmedText,
    kind,
    created_at: new Date().toISOString(),
  };

  db.prepare(
    "INSERT INTO offers (id, profile_id, text, kind, created_at) VALUES (@id, @profile_id, @text, @kind, @created_at)",
  ).run(offer);

  return offer;
}

export function listOffersForProfile(profileId: string): Offer[] {
  return db
    .prepare("SELECT * FROM offers WHERE profile_id = ? ORDER BY created_at ASC")
    .all(profileId) as Offer[];
}

export interface OffersBoardFilters {
  lens?: Lens;
  kind?: OfferKind;
  reach?: Reach;
  /** Case-insensitive search across the offer/seek text and the member's name. */
  search?: string;
}

/**
 * Lists individual offers/seeks village-wide for the Offers Board — every
 * listing on its own row (unlike the Directory, which groups by member),
 * newest first, joined with just enough profile info to render a card.
 */
export function listAllOffers(filters: OffersBoardFilters): OfferWithProfile[] {
  const conditions: string[] = ["p.id != @excludedId"];
  const params: Record<string, unknown> = { excludedId: COMMUNITY_POT_PROFILE_ID };

  if (filters.lens) {
    conditions.push("(p.primary_lens = @lens OR p.thread_lenses LIKE @lensLike)");
    params.lens = filters.lens;
    params.lensLike = `%"${filters.lens}"%`;
  }

  if (filters.kind) {
    conditions.push("o.kind = @kind");
    params.kind = filters.kind;
  }

  if (filters.reach) {
    // A member whose reach is "both" is local for some offers and global for
    // others, so they should show up under either filter, not just an exact match.
    conditions.push("(p.reach = @reach OR p.reach = 'both')");
    params.reach = filters.reach;
  }

  if (filters.search) {
    conditions.push("(o.text LIKE @searchLike OR p.name LIKE @searchLike)");
    params.searchLike = `%${filters.search}%`;
  }

  const rows = db
    .prepare(
      `SELECT
         o.id, o.profile_id, o.text, o.kind, o.created_at,
         p.name AS profile_name, p.avatar_url AS profile_avatar_url, p.avatar_preset AS profile_avatar_preset,
         p.primary_lens AS profile_primary_lens, p.location AS profile_location,
         p.reach AS profile_reach
       FROM offers o
       JOIN profiles p ON p.id = o.profile_id
       WHERE ${conditions.join(" AND ")}
       ORDER BY o.created_at DESC`,
    )
    .all(params) as OfferWithProfile[];

  return rows;
}

/** Deletes an offer, but only if it belongs to the requesting profile. */
export function deleteOffer(offerId: string, requestingProfileId: string): void {
  const offer = db.prepare("SELECT * FROM offers WHERE id = ?").get(offerId) as
    | Offer
    | undefined;

  if (!offer || offer.profile_id !== requestingProfileId) {
    throw new NotFoundError("Offer");
  }

  db.prepare("DELETE FROM offers WHERE id = ?").run(offerId);
}
