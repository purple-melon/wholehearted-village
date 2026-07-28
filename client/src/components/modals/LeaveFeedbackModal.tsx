import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { TextArea } from "../ui/TextInput";
import { addComment } from "../../api/comments";
import { ApiError } from "../../api/client";

interface LeaveFeedbackModalProps {
  counterpartyName: string;
  transactionId: string;
  onClose: () => void;
  onSent: () => void;
}

/** Text-only feedback on a completed Hours exchange — no star rating (see comment.service.ts). */
export function LeaveFeedbackModal({
  counterpartyName,
  transactionId,
  onClose,
  onSent,
}: LeaveFeedbackModalProps): JSX.Element {
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(): Promise<void> {
    setError(null);
    setIsSubmitting(true);
    try {
      await addComment(transactionId, text);
      onSent();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't leave feedback");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal title={`Leave feedback for ${counterpartyName}`} onClose={onClose}>
      <div className="space-y-4">
        <TextArea
          label="How did it go?"
          rows={3}
          placeholder={`Tell the Village about the help you got from ${counterpartyName}…`}
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoFocus
        />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <Button onClick={handleSubmit} disabled={isSubmitting || !text.trim()} className="w-full">
          Post feedback
        </Button>
      </div>
    </Modal>
  );
}
