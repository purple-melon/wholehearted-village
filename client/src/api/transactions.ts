import { apiFetch } from "./client";
import type { Transaction } from "../types/domain";

/** The current member's Hours history — given, received, donated (PRD 5.6). */
export function listTransactions(): Promise<Transaction[]> {
  return apiFetch<Transaction[]>("/transactions");
}

export interface SendHoursInput {
  hours: number;
  note?: string | null;
  /** Set this OR donateToPot — never both. */
  toProfileId?: string;
  donateToPot?: boolean;
}

/** Send Hours (PRD 5.5): the key action that moves the ledger and updates both balances. */
export function sendHours(input: SendHoursInput): Promise<Transaction> {
  return apiFetch<Transaction>("/transactions", {
    method: "POST",
    body: JSON.stringify({
      hours: input.hours,
      note: input.note ?? null,
      to_profile: input.toProfileId,
      donate_to_pot: input.donateToPot ?? false,
    }),
  });
}
