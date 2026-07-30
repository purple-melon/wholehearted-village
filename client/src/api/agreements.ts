import { apiFetch } from "./client";
import type { Agreement } from "../types/domain";

/** Every agreement the current member is party to (PRD section 7 stub). */
export function listAgreements(): Promise<Agreement[]> {
  return apiFetch<Agreement[]>("/agreements");
}

/** "Create an agreement" → a draft with what each side provides and an optional money amount. */
export function createAgreement(
  partyBId: string,
  aProvides: string,
  bProvides: string,
  moneyAmount: number | null,
): Promise<Agreement> {
  return apiFetch<Agreement>("/agreements", {
    method: "POST",
    body: JSON.stringify({
      party_b: partyBId,
      a_provides: aProvides,
      b_provides: bProvides,
      money_amount: moneyAmount,
    }),
  });
}

export function getAgreement(id: string): Promise<Agreement> {
  return apiFetch<Agreement>(`/agreements/${id}`);
}
