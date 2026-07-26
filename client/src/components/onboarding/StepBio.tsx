import { TextArea } from "../ui/TextInput";

interface StepBioProps {
  bio: string;
  onBioChange: (bio: string) => void;
}

export function StepBio({ bio, onBioChange }: StepBioProps): JSX.Element {
  return (
    <div className="space-y-4">
      <h2 className="font-heading text-2xl text-ink">What moves you?</h2>
      <TextArea
        label="Your bio"
        rows={4}
        placeholder="Share a little about what you care about…"
        value={bio}
        onChange={(e) => onBioChange(e.target.value)}
        autoFocus
      />
    </div>
  );
}
