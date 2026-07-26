import { LENS_META } from "../../lib/lenses";
import type { Lens } from "../../types/domain";

interface LensFilterChipProps {
  lens: Lens;
  isActive: boolean;
  onClick: () => void;
}

/**
 * A lens filter chip that shows an informational dropdown of subcategories
 * on hover. The dropdown is purely descriptive — subcategories aren't part
 * of the data model, so they don't affect filtering. It only appears once
 * a lens has subcategories defined in LENS_META (see lib/lenses.ts).
 */
export function LensFilterChip({ lens, isActive, onClick }: LensFilterChipProps): JSX.Element {
  const meta = LENS_META[lens];
  const hasSubcategories = meta.subcategories.length > 0;

  return (
    <div className="group relative">
      <button
        onClick={onClick}
        className={`rounded-full border px-3 py-1 text-sm transition-colors ${
          isActive ? meta.tagClassName : "border-border bg-surface text-ink-muted"
        }`}
      >
        {lens}
      </button>

      {hasSubcategories && (
        <div className="pointer-events-none absolute left-0 top-full z-20 mt-2 w-48 rounded-xl border border-border bg-canvas p-3 opacity-0 transition-opacity duration-150 group-hover:pointer-events-auto group-hover:opacity-100">
          <ul className="space-y-1.5">
            {meta.subcategories.map((subcategory) => (
              <li key={subcategory} className="text-sm text-ink-muted">
                {subcategory}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
