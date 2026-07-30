import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { TextInput, TextArea } from "../ui/TextInput";
import { createAgreement } from "../../api/agreements";
import { ApiError } from "../../api/client";
import type { Agreement } from "../../types/domain";

interface AgreementModalProps {
  memberName: string;
  memberId: string;
  onClose: () => void;
  onCreated: (agreement: Agreement) => void;
}

/**
 * PRD section 7: "Create an agreement" → what each side provides, optional
 * money amount and term, sent to the other member as a proposal they can
 * accept (sign) or decline. No real payment or on-chain contract yet.
 */
export function AgreementModal({ memberName, memberId, onClose, onCreated }: AgreementModalProps): JSX.Element {
  const [aProvides, setAProvides] = useState("");
  const [bProvides, setBProvides] = useState("");
  const [moneyAmount, setMoneyAmount] = useState("");
  const [term, setTerm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedAgreement, setConfirmedAgreement] = useState<Agreement | null>(null);

  const isValid = aProvides.trim().length > 0 && bProvides.trim().length > 0;

  async function handleSubmit(): Promise<void> {
    if (!isValid) return;

    setError(null);
    setIsSubmitting(true);
    try {
      const amount = moneyAmount.trim() ? Number(moneyAmount) : null;
      const agreement = await createAgreement(
        memberId,
        aProvides,
        bProvides,
        amount,
        term.trim() || null,
      );
      setConfirmedAgreement(agreement);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't create that agreement");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (confirmedAgreement) {
    return (
      <Modal title="Agreement proposed" onClose={() => onCreated(confirmedAgreement)}>
        <div className="space-y-3 text-sm">
          <p className="text-ink">
            You provide: <span className="font-medium">{confirmedAgreement.a_provides}</span>
          </p>
          <p className="text-ink">
            {memberName} provides: <span className="font-medium">{confirmedAgreement.b_provides}</span>
          </p>
          {confirmedAgreement.money_amount !== null && (
            <p className="text-ink">
              Money: <span className="font-medium">${confirmedAgreement.money_amount}</span>
            </p>
          )}
          {confirmedAgreement.term && (
            <p className="text-ink">
              Term: <span className="font-medium">{confirmedAgreement.term}</span>
            </p>
          )}
          <p className="text-ink-muted">
            Sent to {memberName} to accept or decline — you'll see it update in your Agreements list on My
            Village.
          </p>
          <Button onClick={() => onCreated(confirmedAgreement)} className="mt-2 w-full">
            Done
          </Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title={`Create an agreement with ${memberName}`} onClose={onClose}>
      <div className="space-y-4">
        <TextArea
          label="What will you provide?"
          rows={2}
          placeholder="e.g. Website design and build"
          value={aProvides}
          onChange={(e) => setAProvides(e.target.value)}
          autoFocus
        />
        <TextArea
          label={`What will ${memberName} provide?`}
          rows={2}
          placeholder="e.g. Two breathwork sessions"
          value={bProvides}
          onChange={(e) => setBProvides(e.target.value)}
        />
        <TextInput
          label="Money amount (optional)"
          type="number"
          min={0}
          step="0.01"
          placeholder="0.00"
          value={moneyAmount}
          onChange={(e) => setMoneyAmount(e.target.value)}
        />
        <TextInput
          label="Term (optional)"
          placeholder="e.g. Within 4 weeks"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />

        {error && <p className="text-sm text-red-700">{error}</p>}

        <Button onClick={handleSubmit} disabled={!isValid || isSubmitting} className="w-full">
          Send proposal
        </Button>
      </div>
    </Modal>
  );
}
