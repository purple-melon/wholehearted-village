import { ALL_LENSES } from "../../lib/lenses";
import { LensFilterChip } from "./LensFilterChip";
import type { Lens, OfferKind, Reach } from "../../types/domain";

export interface DirectoryFilterState {
  lens: Lens | null;
  kind: OfferKind | null;
  reach: Reach | null;
  search: string;
}

interface DirectoryFilterBarProps {
  filters: DirectoryFilterState;
  onFiltersChange: (filters: DirectoryFilterState) => void;
  /** Overrides the default Directory tagline — pass null to omit it entirely. */
  heading?: string | null;
}

const DEFAULT_HEADING = "Give an hour of help. Earn 1 hour. Spend 1 Hour. Receive an hour of help.";

const KIND_OPTIONS: Array<{ value: OfferKind | null; label: string }> = [
  { value: null, label: "All" },
  { value: "offer", label: "Offering" },
  { value: "seek", label: "Seeking" },
];

const REACH_OPTIONS: Array<{ value: Reach | null; label: string; title?: string }> = [
  { value: null, label: "Everywhere" },
  { value: "local", label: "Local", title: "In-person exchanges near the member's own location" },
  { value: "global", label: "Global", title: "Open to remote-friendly exchanges with anyone in the Village" },
];

function chipClasses(isActive: boolean): string {
  return `rounded-full border px-3 py-1 text-sm transition-colors ${
    isActive ? "border-hours bg-hours/10 text-hours" : "border-border bg-surface text-ink-muted"
  }`;
}

/** The Directory's top filter bar (PRD 5.2): lens chips, offering/seeking toggle, local/global, search. */
export function DirectoryFilterBar({
  filters,
  onFiltersChange,
  heading = DEFAULT_HEADING,
}: DirectoryFilterBarProps): JSX.Element {
  return (
    <div className="space-y-3">
      {heading && <p className="font-bold text-ink">{heading}</p>}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onFiltersChange({ ...filters, lens: null })}
          className={chipClasses(filters.lens === null)}
        >
          All lenses
        </button>
        {ALL_LENSES.map((lens) => (
          <LensFilterChip
            key={lens}
            lens={lens}
            isActive={filters.lens === lens}
            onClick={() => onFiltersChange({ ...filters, lens: filters.lens === lens ? null : lens })}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex gap-2">
          {KIND_OPTIONS.map((option) => (
            <button
              key={option.label}
              onClick={() => onFiltersChange({ ...filters, kind: option.value })}
              className={chipClasses(filters.kind === option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {REACH_OPTIONS.map((option) => (
            <button
              key={option.label}
              title={option.title}
              onClick={() => onFiltersChange({ ...filters, reach: option.value })}
              className={chipClasses(filters.reach === option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          placeholder="Search the Village…"
          value={filters.search}
          onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
          className="ml-auto min-w-[200px] flex-1 rounded-full border border-border bg-surface px-4 py-1.5 text-sm placeholder:text-ink-muted/60 focus:border-hours focus:outline-none sm:flex-none"
        />
      </div>
    </div>
  );
}
