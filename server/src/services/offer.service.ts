import { db } from "../db/client.js";
import { generateId } from "../utils/ids.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";
import type { Offer, OfferKind } from "../types/domain.js";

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
