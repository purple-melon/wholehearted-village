import { TextInput } from "../ui/TextInput";

interface StepNameProps {
  name: string;
  avatarUrl: string;
  onNameChange: (name: string) => void;
  onAvatarUrlChange: (avatarUrl: string) => void;
}

export function StepName({ name, avatarUrl, onNameChange, onAvatarUrlChange }: StepNameProps): JSX.Element {
  return (
    <div className="space-y-4">
      <h2 className="font-heading text-2xl text-ink">What's your name?</h2>
      <TextInput label="Name" value={name} onChange={(e) => onNameChange(e.target.value)} autoFocus />
      <TextInput
        label="Photo URL (optional)"
        placeholder="https://…"
        value={avatarUrl}
        onChange={(e) => onAvatarUrlChange(e.target.value)}
      />
      <p className="text-xs text-ink-muted">
        No photo yet? You'll show up with a friendly initials avatar instead.
      </p>
    </div>
  );
}
