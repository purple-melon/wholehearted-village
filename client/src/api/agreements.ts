import { apiFetch } from "./client";
import type { Agreement, AgreementStatus } from "../types/domain";

/** Every agreement the current member is party to (PRD section 7). */
export function listAgreements(): Promise<Agreement[]> {
  return apiFetch<Agreement[]>("/agreements");
}

/** "Create an agreement" → proposes it to the other member. */
export function createAgreement(
  partyBId: string,
  aProvides: string,
  bProvides: string,
  moneyAmount: number | null,
  term: string | null,
): Promise<Agreement> {
  return apiFetch<Agreement>("/agreements", {
    method: "POST",
    body: JSON.stringify({
      party_b: partyBId,
      a_provides: aProvides,
      b_provides: bProvides,
      money_amount: moneyAmount,
      term,
    }),
  });
}

export function getAgreement(id: string): Promise<Agreement> {
  return apiFetch<Agreement>(`/agreements/${id}`);
}

/** The recipient accepts (signs) or declines a proposed agreement. */
export function respondToAgreement(
  agreementId: string,
  status: Extract<AgreementStatus, "signed" | "declined">,
): Promise<Agreement> {
  return apiFetch<Agreement>(`/agreements/${agreementId}/respond`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

/** Either party marks a signed agreement complete. */
export function completeAgreement(agreementId: string): Promise<Agreement> {
  return apiFetch<Agreement>(`/agreements/${agreementId}/complete`, {
    method: "PATCH",
    body: JSON.stringify({}),
  });
}
