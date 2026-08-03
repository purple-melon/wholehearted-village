import { TextArea } from "../ui/TextInput";
import { ALL_VALUES } from "../../lib/values";
import type { Value } from "../../types/domain";

interface StepIntentionProps {
  intention: string;
  values: Value[];
  onIntentionChange: (intention: string) => void;
  onValuesChange: (values: Value[]) => void;
}

const MAX_VALUES = 5;

/** Repurposed bio step (PRD 5.1): captures why someone's here, plus what they care about. */
export function StepIntention({
  intention,
  values,
  onIntentionChange,
  onValuesChange,
}: StepIntentionProps): JSX.Element {
  function toggleValue(value: Value): void {
    if (values.includes(value)) {
      onValuesChange(values.filter((v) => v !== value));
    } else if (values.length < MAX_VALUES) {
      onValuesChange([...values, value]);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl text-ink">What are you here for?</h2>
        <p className="mt-1 text-sm text-ink-muted">
          A line or two — what brought you here, and what you're hoping to give or find.
        </p>
        <div className="mt-3">
          <TextArea
            label="Your answer"
            rows={4}
            placeholder="Share a little about what brought you here…"
            value={intention}
            onChange={(e) => onIntentionChange(e.target.value)}
            autoFocus
          />
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-ink-muted">What do you care about? Pick up to {MAX_VALUES}.</p>
        <div className="flex flex-wrap gap-2">
          {ALL_VALUES.map((value) => {
            const isSelected = values.includes(value);
            const isDisabled = !isSelected && values.length >= MAX_VALUES;
            return (
              <button
                key={value}
                type="button"
                disabled={isDisabled}
                onClick={() => toggleValue(value)}
                className={`rounded-full border px-4 py-1.5 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  isSelected ? "border-hours bg-hours/10 text-hours" : "border-border bg-surface text-ink-muted"
                }`}
              >
                {value}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
