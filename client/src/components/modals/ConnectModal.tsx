import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { TextArea } from "../ui/TextInput";
import { createConnection } from "../../api/connections";
import { ApiError } from "../../api/client";

interface ConnectModalProps {
  memberName: string;
  memberId: string;
  onClose: () => void;
  onSent: () => void;
}

/** PRD 5.4: tap Connect → short note → creates a pending connections row. */
export function ConnectModal({ memberName, memberId, onClose, onSent }: ConnectModalProps): JSX.Element {
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(): Promise<void> {
    setError(null);
    setIsSubmitting(true);
    try {
      await createConnection(memberId, note);
      onSent();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't send that request");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal title={`Connect with ${memberName}`} onClose={onClose}>
      <div className="space-y-4">
        <TextArea
          label="A short note"
          rows={3}
          placeholder="Say a little about why you'd like to connect…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          autoFocus
        />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full">
          Send request
        </Button>
      </div>
    </Modal>
  );
}
