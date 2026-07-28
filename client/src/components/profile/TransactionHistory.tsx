import { COMMUNITY_POT_PROFILE_ID } from "../../types/domain";
import type { Transaction } from "../../types/domain";

interface TransactionHistoryProps {
  transactions: Transaction[];
  myProfileId: string;
  /** Maps a counterparty's profile id to their display name. */
  nameById: Record<string, string>;
  /** Called when the member clicks "Leave feedback" on an eligible transaction. */
  onLeaveFeedback: (transaction: Transaction) => void;
}

function describeTransaction(
  transaction: Transaction,
  myProfileId: string,
  nameById: Record<string, string>,
): string {
  const isSender = transaction.from_profile === myProfileId;

  if (isSender && transaction.to_profile === COMMUNITY_POT_PROFILE_ID) {
    return `Donated ${transaction.hours} Hours to the Community Pot`;
  }

  const counterpartyId = isSender ? transaction.to_profile : transaction.from_profile;
  const counterpartyName = nameById[counterpartyId] ?? "a member";

  return isSender
    ? `Sent ${transaction.hours} Hours to ${counterpartyName}`
    : `Received ${transaction.hours} Hours from ${counterpartyName}`;
}

/** PRD 5.6: "Transaction history: given / received / donated, with names, notes, dates." */
export function TransactionHistory({
  transactions,
  myProfileId,
  nameById,
  onLeaveFeedback,
}: TransactionHistoryProps): JSX.Element {
  if (transactions.length === 0) {
    return <p className="text-sm text-ink-muted">No Hours exchanged yet.</p>;
  }

  return (
    <ul className="divide-y divide-border">
      {transactions.map((transaction) => {
        // Feedback flows one way: the member who sent Hours (was helped) can
        // leave it about the member who received them (helped) — never on the
        // system Community Pot account, and never twice for the same exchange.
        const canLeaveFeedback =
          transaction.from_profile === myProfileId &&
          transaction.to_profile !== COMMUNITY_POT_PROFILE_ID &&
          !transaction.has_comment;

        return (
          <li key={transaction.id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="text-sm text-ink">{describeTransaction(transaction, myProfileId, nameById)}</p>
              {transaction.note && <p className="text-xs text-ink-muted">"{transaction.note}"</p>}
              {transaction.explorer_url && (
                <a
                  href={transaction.explorer_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-accent-sage hover:underline"
                >
                  Verified on Monad ↗
                </a>
              )}
              {canLeaveFeedback && (
                <button
                  onClick={() => onLeaveFeedback(transaction)}
                  className="block text-xs font-medium text-hours hover:underline"
                >
                  Leave feedback
                </button>
              )}
            </div>
            <p className="whitespace-nowrap text-xs text-ink-muted">
              {new Date(transaction.created_at).toLocaleDateString()}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
