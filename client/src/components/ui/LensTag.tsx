import { LENS_META } from "../../lib/lenses";
import type { Lens } from "../../types/domain";

interface LensTagProps {
  lens: Lens;
  /** Thread (secondary) lenses render slightly smaller than the primary lens tag. */
  size?: "default" | "small";
}

export function LensTag({ lens, size = "default" }: LensTagProps): JSX.Element {
  const meta = LENS_META[lens];
  const sizeClasses = size === "small" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium ${sizeClasses} ${meta.tagClassName}`}
    >
      {meta.label}
    </span>
  );
}
