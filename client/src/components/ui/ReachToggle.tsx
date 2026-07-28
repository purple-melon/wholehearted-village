import type { Reach } from "../../types/domain";

interface ReachToggleProps {
  reach: Reach;
  onReachChange: (reach: Reach) => void;
}

/** Local/global toggle, shared by onboarding's StepLocation and EditProfileModal. */
export function ReachToggle({ reach, onReachChange }: ReachToggleProps): JSX.Element {
  return (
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
      <p className="mt-2 text-xs text-ink-muted">
        <strong className="font-medium text-ink">Local</strong> is for exchanges that need you in
        person, like a garden consult or moving help.{" "}
        <strong className="font-medium text-ink">Global</strong> means you're open to remote-friendly
        help with anyone in the Village, like web design or coaching — no matter where they live.
      </p>
    </div>
  );
}
