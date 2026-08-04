import type { Reach } from "../../types/domain";

interface ReachToggleProps {
  reach: Reach;
  onReachChange: (reach: Reach) => void;
}

/**
 * Local/global multi-select, shared by onboarding's StepLocation and
 * EditProfileModal. Both can be active at once ("both") — a member might
 * be local for something in-person (a haircut) and global for something
 * remote-friendly (coaching). At least one stays selected at all times.
 */
export function ReachToggle({ reach, onReachChange }: ReachToggleProps): JSX.Element {
  const isLocalSelected = reach === "local" || reach === "both";
  const isGlobalSelected = reach === "global" || reach === "both";

  function toggleLocal(): void {
    if (reach === "local") return; // can't deselect the last one
    onReachChange(reach === "global" ? "both" : "global");
  }

  function toggleGlobal(): void {
    if (reach === "global") return; // can't deselect the last one
    onReachChange(reach === "local" ? "both" : "local");
  }

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-ink-muted">Reach</span>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={toggleLocal}
          className={`rounded-full border px-4 py-1.5 text-sm capitalize transition-colors ${
            isLocalSelected ? "border-hours bg-hours/10 text-hours" : "border-border bg-surface text-ink-muted"
          }`}
        >
          Local
        </button>
        <button
          type="button"
          onClick={toggleGlobal}
          className={`rounded-full border px-4 py-1.5 text-sm capitalize transition-colors ${
            isGlobalSelected ? "border-hours bg-hours/10 text-hours" : "border-border bg-surface text-ink-muted"
          }`}
        >
          Global
        </button>
      </div>
      <p className="mt-2 text-xs text-ink-muted">
        <strong className="font-medium text-ink">Local</strong> is for exchanges that need you in
        person, like a garden consult or moving help.{" "}
        <strong className="font-medium text-ink">Global</strong> means you're open to remote-friendly
        help with anyone in the Village, like web design or coaching — no matter where they live. Pick
        both if that fits — some things you offer might need you in person, others don't.
      </p>
    </div>
  );
}
