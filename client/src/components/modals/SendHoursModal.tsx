import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { TextInput } from "../ui/TextInput";
import { sendHours } from "../../api/transactions";
import { ApiError } from "../../api/client";
import type { Transaction } from "../../types/domain";

interface SendHoursModalProps {
  memberName: string;
  memberId: string;
  /** The signed-in member's current balance, used for the client-side guard (the server enforces it too). */
  myBalance: number;
  onClose: () => void;
  onSent: (transaction: Transaction) => void;
}

/** PRD 5.5: "the key action." Send Hours to a member, or optionally donate them to the community pot instead. */
export function SendHoursModal({
  memberName,
  memberId,
  myBalance,
  onClose,
  onSent,
}: SendHoursModalProps): JSX.Element {
  const [hours, setHours] = useState(1);
  const [note, setNote] = useState("");
  const [donateToPot, setDonateToPot] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedTransaction, setConfirmedTransaction] = useState<Transaction | null>(null);

  const exceedsBalance = hours > myBalance;
  const isValidAmount = Number.isInteger(hours) && hours > 0 && !exceedsBalance;

  async function handleConfirm(): Promise<void> {
    if (!isValidAmount) return;

    setError(null);
    setIsSubmitting(true);
    try {
      const transaction = await sendHours({
        hours,
        note: note.trim() || null,
        toProfileId: donateToPot ? undefined : memberId,
        donateToPot,
      });
      setConfirmedTransaction(transaction);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't send Hours");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (confirmedTransaction) {
    return (
      <Modal title="Hours sent!" onClose={() => onSent(confirmedTransaction)}>
        <div className="space-y-4 text-center">
          <p className="text-ink">
            You sent <span className="font-semibold text-hours">{confirmedTransaction.hours} Hours</span>{" "}
            to {donateToPot ? "the Community Pot" : memberName}.
          </p>
          <p className="text-sm text-ink-muted">Your new balance: {myBalance - confirmedTransaction.hours} Hours</p>
          {confirmedTransaction.explorer_url && (
            <a
              href={confirmedTransaction.explorer_url}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-sm text-accent-sage hover:underline"
            >
              Verified on Monad ↗
            </a>
          )}
          <Button onClick={() => onSent(confirmedTransaction)} className="w-full">
            Done
          </Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title={`Send Hours to ${memberName}`} onClose={onClose}>
      <div className="space-y-4">
        <TextInput
          label="How many Hours? (1 Hour = 1 hour of help)"
          type="number"
          min={1}
          max={myBalance}
          value={hours}
          onChange={(e) => setHours(Number(e.target.value))}
        />
        <TextInput
          label="Thank-you note (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <label className="flex items-center gap-2 text-sm text-ink-muted">
          <input
            type="checkbox"
            checked={donateToPot}
            onChange={(e) => setDonateToPot(e.target.checked)}
          />
          Donate to the Community Pot instead of {memberName}
        </label>

        {exceedsBalance && (
          <p className="text-sm text-red-700">You only have {myBalance} Hours to send.</p>
        )}
        {error && <p className="text-sm text-red-700">{error}</p>}

        <Button onClick={handleConfirm} disabled={!isValidAmount || isSubmitting} className="w-full">
          Confirm
        </Button>
      </div>
    </Modal>
  );
}
