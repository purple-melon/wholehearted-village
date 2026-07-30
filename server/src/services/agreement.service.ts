import { db } from "../db/client.js";
import { generateId } from "../utils/ids.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";
import type { Agreement, AgreementStatus } from "../types/domain.js";

/**
 * Creates an Agreement proposal from A to B (PRD section 7): what each
 * side provides, an optional money amount and term. Starts life as
 * `proposed` — B still needs to accept (sign) or decline it. No fee is
 * computed here; that's set (still as a placeholder) when B signs.
 */
export function createAgreement(
  partyAId: string,
  partyBId: string,
  aProvides: string,
  bProvides: string,
  moneyAmount: number | null,
  term: string | null,
): Agreement {
  if (partyAId === partyBId) {
    throw new ValidationError("You can't create an agreement with yourself");
  }

  const agreement: Agreement = {
    id: generateId(),
    party_a: partyAId,
    party_b: partyBId,
    a_provides: aProvides.trim(),
    b_provides: bProvides.trim(),
    money_amount: moneyAmount,
    term: term?.trim() || null,
    status: "proposed",
    fee: null,
    onchain_tx: null,
    created_at: new Date().toISOString(),
  };

  db.prepare(
    `INSERT INTO agreements (id, party_a, party_b, a_provides, b_provides, money_amount, term, status, fee, onchain_tx, created_at)
     VALUES (@id, @party_a, @party_b, @a_provides, @b_provides, @money_amount, @term, @status, @fee, @onchain_tx, @created_at)`,
  ).run(agreement);

  return agreement;
}

/** All agreements a member is party to (either side), newest first. */
export function listAgreementsForProfile(profileId: string): Agreement[] {
  return db
    .prepare(
      "SELECT * FROM agreements WHERE party_a = ? OR party_b = ? ORDER BY created_at DESC",
    )
    .all(profileId, profileId) as Agreement[];
}

/**
 * A single agreement, viewable only by its two parties. Not found (rather
 * than forbidden) for anyone else, so a stranger can't learn an id exists.
 */
export function getAgreementForProfile(agreementId: string, profileId: string): Agreement {
  const agreement = db.prepare("SELECT * FROM agreements WHERE id = ?").get(agreementId) as
    | Agreement
    | undefined;

  if (!agreement || (agreement.party_a !== profileId && agreement.party_b !== profileId)) {
    throw new NotFoundError("Agreement");
  }

  return agreement;
}

/**
 * B accepts (signs) or declines a proposed agreement. Only B can respond,
 * and only while it's still `proposed` — this isn't a renegotiation flow.
 * Signing doesn't compute a real fee yet; `fee` stays null until real
 * payment processing exists (PRD section 7 stub).
 */
export function respondToAgreement(
  agreementId: string,
  respondingProfileId: string,
  status: Extract<AgreementStatus, "signed" | "declined">,
): Agreement {
  const agreement = db.prepare("SELECT * FROM agreements WHERE id = ?").get(agreementId) as
    | Agreement
    | undefined;

  if (!agreement || (agreement.party_a !== respondingProfileId && agreement.party_b !== respondingProfileId)) {
    throw new NotFoundError("Agreement");
  }
  if (agreement.party_b !== respondingProfileId) {
    throw new ValidationError("Only the recipient can respond to this agreement");
  }
  if (agreement.status !== "proposed") {
    throw new ValidationError("This agreement has already been responded to");
  }

  db.prepare("UPDATE agreements SET status = ? WHERE id = ?").run(status, agreementId);
  return { ...agreement, status };
}

/**
 * Either party marks a signed agreement complete once it's been fulfilled.
 */
export function completeAgreement(agreementId: string, requestingProfileId: string): Agreement {
  const agreement = db.prepare("SELECT * FROM agreements WHERE id = ?").get(agreementId) as
    | Agreement
    | undefined;

  if (!agreement || (agreement.party_a !== requestingProfileId && agreement.party_b !== requestingProfileId)) {
    throw new NotFoundError("Agreement");
  }
  if (agreement.status !== "signed") {
    throw new ValidationError("Only a signed agreement can be marked complete");
  }

  db.prepare("UPDATE agreements SET status = 'complete' WHERE id = ?").run(agreementId);
  return { ...agreement, status: "complete" };
}
