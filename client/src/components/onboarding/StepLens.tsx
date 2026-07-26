import { ALL_LENSES, LENS_META } from "../../lib/lenses";
import type { Lens } from "../../types/domain";

interface StepLensProps {
  primaryLens: Lens | null;
  threadLenses: Lens[];
  onPrimaryLensChange: (lens: Lens) => void;
  onThreadLensesChange: (lenses: Lens[]) => void;
}

const MAX_THREAD_LENSES = 2;

export function StepLens({
  primaryLens,
  threadLenses,
  onPrimaryLensChange,
  onThreadLensesChange,
}: StepLensProps): JSX.Element {
  function toggleThreadLens(lens: Lens): void {
    if (threadLenses.includes(lens)) {
      onThreadLensesChange(threadLenses.filter((l) => l !== lens));
    } else if (threadLenses.length < MAX_THREAD_LENSES) {
      onThreadLensesChange([...threadLenses, lens]);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl text-ink">What gift do you bring to the Village?</h2>
        <p className="mt-1 text-sm text-ink-muted">Choose your primary lens.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ALL_LENSES.map((lens) => {
          const meta = LENS_META[lens];
          const isSelected = primaryLens === lens;
          return (
            <button
              key={lens}
              type="button"
              onClick={() => onPrimaryLensChange(lens)}
              className={`rounded-xl border p-4 text-left transition-colors ${
                isSelected ? "border-hours bg-hours/5" : "border-border bg-surface hover:border-hours/50"
              }`}
            >
              <p className="font-heading text-lg text-ink">{meta.label}</p>
              <p className="mt-1 text-sm text-ink-muted">{meta.description}</p>
            </button>
          );
        })}
      </div>

      {primaryLens && (
        <div>
          <p className="mb-2 text-sm font-medium text-ink-muted">
            Optionally, pick up to {MAX_THREAD_LENSES} thread lenses too.
          </p>
          <div className="flex flex-wrap gap-2">
            {ALL_LENSES.filter((lens) => lens !== primaryLens).map((lens) => {
              const isSelected = threadLenses.includes(lens);
              const isDisabled = !isSelected && threadLenses.length >= MAX_THREAD_LENSES;
              return (
                <button
                  key={lens}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => toggleThreadLens(lens)}
                  className={`rounded-full border px-4 py-1.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                    isSelected ? LENS_META[lens].tagClassName : "border-border bg-surface text-ink-muted"
                  }`}
                >
                  {lens}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
