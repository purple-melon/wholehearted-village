import type { Value } from "../../types/domain";

interface ValueTagProps {
  value: Value;
  /** Matches LensTag's size convention — used where space is tighter (directory cards). */
  size?: "default" | "small";
}

export function ValueTag({ value, size = "default" }: ValueTagProps): JSX.Element {
  const sizeClasses = size === "small" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";

  return (
    <span
      className={`inline-flex items-center rounded-full border border-border bg-surface font-medium text-ink-muted ${sizeClasses}`}
    >
      {value}
    </span>
  );
}
