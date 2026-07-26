import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { updateMyProfile } from "../api/profiles";
import { ApiError } from "../api/client";
import type { MembershipContribution } from "../types/domain";

const OPTIONS: Array<{ value: MembershipContribution; title: string; description: string }> = [
  {
    value: "money",
    title: "Choose money",
    description: "Pay what you can, starting from $20.",
  },
  {
    value: "service_hours",
    title: "Choose service hours",
    description: "Give roughly 2 service hours to the community.",
  },
];

/**
 * PRD 5.7: keeping the Village alive requires either a money contribution
 * or ~2 service hours. Real payment processing is out of scope here — this
 * just records the member's choice on their profile.
 */
export function MembershipPage(): JSX.Element {
  const { profile, refreshProfile } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function chooseContribution(contribution: MembershipContribution): Promise<void> {
    setError(null);
    setIsSaving(true);
    try {
      await updateMyProfile({ membership_contribution: contribution });
      await refreshProfile();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save your choice");
    } finally {
      setIsSaving(false);
    }
  }

  if (!profile) return <p className="text-sm text-ink-muted">Loading…</p>;

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl text-ink">Membership</h1>
        <p className="mt-2 text-ink-muted">
          To keep the Village alive, every member contributes either money or service hours. Either
          makes you a full member.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {OPTIONS.map((option) => {
          const isSelected = profile.membership_contribution === option.value;
          return (
            <button
              key={option.value}
              onClick={() => void chooseContribution(option.value)}
              disabled={isSaving}
              className={`rounded-xl border p-5 text-left transition-colors disabled:opacity-60 ${
                isSelected ? "border-hours bg-hours/5" : "border-border bg-surface hover:border-hours/50"
              }`}
            >
              <p className="font-heading text-lg text-ink">{option.title}</p>
              <p className="mt-1 text-sm text-ink-muted">{option.description}</p>
              {isSelected && <p className="mt-2 text-xs font-medium text-hours">Current choice</p>}
            </button>
          );
        })}
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
