import { TextInput } from "../ui/TextInput";
import type { Reach } from "../../types/domain";

interface StepLocationProps {
  location: string;
  reach: Reach;
  onLocationChange: (location: string) => void;
  onReachChange: (reach: Reach) => void;
}

export function StepLocation({
  location,
  reach,
  onLocationChange,
  onReachChange,
}: StepLocationProps): JSX.Element {
  return (
    <div className="space-y-4">
      <h2 className="font-heading text-2xl text-ink">Where are you?</h2>
      <TextInput
        label="Location (optional)"
        placeholder="e.g. Portland, OR"
        value={location}
        onChange={(e) => onLocationChange(e.target.value)}
      />

      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink-muted">Reach</span>
        <div className="flex gap-2">
          {(["local", "global"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onReachChange(option)}
              className={`rounded-full border px-4 py-1.5 text-sm capitalize transition-colors ${
                reach === option ? "border-hours bg-hours/10 text-hours" : "border-border bg-surface text-ink-muted"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
