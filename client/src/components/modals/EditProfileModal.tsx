import { useState } from "react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { TextInput, TextArea } from "../ui/TextInput";
import { StepLens } from "../onboarding/StepLens";
import { updateMyProfile } from "../../api/profiles";
import { ApiError } from "../../api/client";
import type { ProfileWithDetails } from "../../types/domain";

interface EditProfileModalProps {
  profile: ProfileWithDetails;
  /** Called after a successful save, and when the modal is dismissed without saving — the caller refetches either way. */
  onClose: () => void;
}

/** "Edit profile" from My Village (PRD 5.6). Reuses the lens picker from onboarding. */
export function EditProfileModal({ profile, onClose }: EditProfileModalProps): JSX.Element {
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);
  const [location, setLocation] = useState(profile.location ?? "");
  const [primaryLens, setPrimaryLens] = useState(profile.primary_lens);
  const [threadLenses, setThreadLenses] = useState(profile.thread_lenses);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSave(): Promise<void> {
    setError(null);
    setIsSubmitting(true);
    try {
      await updateMyProfile({
        name: name.trim(),
        bio: bio.trim(),
        location: location.trim() || null,
        primary_lens: primaryLens,
        thread_lenses: threadLenses,
      });
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save your profile");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal title="Edit profile" onClose={onClose}>
      <div className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
        <TextInput label="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <TextArea label="Bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
        <TextInput label="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
        <StepLens
          primaryLens={primaryLens}
          threadLenses={threadLenses}
          onPrimaryLensChange={setPrimaryLens}
          onThreadLensesChange={setThreadLenses}
        />
        {error && <p className="text-sm text-red-700">{error}</p>}
        <Button onClick={handleSave} disabled={isSubmitting} className="w-full">
          Save changes
        </Button>
      </div>
    </Modal>
  );
}
