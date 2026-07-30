import { db } from "../db/client.js";
import { generateId } from "../utils/ids.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";
import type { Agreement } from "../types/domain.js";

/**
 * Creates a draft Agreement between two members (PRD section 7 stub:
 * "Create an agreement" → a_provides/b_provides/optional money_amount,
 * saved as draft). No payment processing or fee calculation yet.
 */
export function createAgreementDraft(
  partyAId: string,
  partyBId: string,
  aProvides: string,
  bProvides: string,
  moneyAmount: number | null,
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
    status: "draft",
    fee: null,
    onchain_tx: null,
    created_at: new Date().toISOString(),
  };

  db.prepare(
    `INSERT INTO agreements (id, party_a, party_b, a_provides, b_provides, money_amount, status, fee, onchain_tx, created_at)
     VALUES (@id, @party_a, @party_b, @a_provides, @b_provides, @money_amount, @status, @fee, @onchain_tx, @created_at)`,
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
