import type { ReputationStats as ReputationStatsType } from "../../types/domain";

/**
 * PRD 5.3: "show Hours given, received, and contributed. No star ratings
 * anywhere — reputation is contribution only."
 */
export function ReputationStats({ stats }: { stats: ReputationStatsType }): JSX.Element {
  const items: Array<{ label: string; value: number }> = [
    { label: "Given", value: stats.hours_given },
    { label: "Received", value: stats.hours_received },
    { label: "Contributed", value: stats.hours_contributed },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {items.map((item) => (
        <div key={item.label} className="rounded-xl border border-border bg-surface p-4 text-center">
          <p className="font-heading text-2xl text-hours">{item.value}</p>
          <p className="text-xs text-ink-muted">{item.label}</p>
        </div>
      ))}
    </div>
  );
}
