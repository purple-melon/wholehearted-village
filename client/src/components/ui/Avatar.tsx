import { LENS_META } from "../../lib/lenses";
import type { Lens } from "../../types/domain";

interface AvatarProps {
  name: string;
  avatarUrl: string | null;
  primaryLens: Lens;
  size?: "small" | "default" | "large";
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps["size"]>, string> = {
  small: "h-10 w-10 text-sm",
  default: "h-14 w-14 text-lg",
  large: "h-24 w-24 text-3xl",
};

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

/** Falls back to lens-colored initials when a member hasn't uploaded a photo. */
export function Avatar({ name, avatarUrl, primaryLens, size = "default" }: AvatarProps): JSX.Element {
  const sizeClasses = SIZE_CLASSES[size];

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={`rounded-full object-cover ${sizeClasses}`}
      />
    );
  }

  return (
    <div
      className={`flex flex-shrink-0 items-center justify-center rounded-full font-heading font-medium ${sizeClasses} ${LENS_META[primaryLens].tagClassName}`}
    >
      {initialsFor(name)}
    </div>
  );
}
