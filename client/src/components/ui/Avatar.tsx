import { LENS_META } from "../../lib/lenses";
import { AVATAR_PRESET_BY_KEY } from "../../lib/avatarPresets";
import type { AvatarPreset, Lens } from "../../types/domain";

type AvatarSize = "small" | "default" | "large";

interface AvatarProps {
  name: string;
  avatarUrl: string | null;
  /** At most one of avatarUrl / avatarPreset should be set — see Profile in types/domain.ts. */
  avatarPreset?: AvatarPreset | null;
  primaryLens: Lens;
  size?: AvatarSize;
}

const DIMENSION_CLASSES: Record<AvatarSize, string> = {
  small: "h-10 w-10",
  default: "h-14 w-14",
  large: "h-24 w-24",
};

const INITIALS_TEXT_CLASSES: Record<AvatarSize, string> = {
  small: "text-sm",
  default: "text-lg",
  large: "text-3xl",
};

// Emoji read as noticeably smaller than text at the same font size, so
// presets get a larger scale than initials to actually fill the circle.
const PRESET_TEXT_CLASSES: Record<AvatarSize, string> = {
  small: "text-lg",
  default: "text-2xl",
  large: "text-4xl",
};

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
}

/**
 * Renders, in order: a curated preset emoji, a linked photo, or — if
 * neither is set — lens-colored initials. See Profile in types/domain.ts
 * for why at most one of avatarUrl / avatarPreset is ever set.
 */
export function Avatar({ name, avatarUrl, avatarPreset, primaryLens, size = "default" }: AvatarProps): JSX.Element {
  const dimensionClasses = DIMENSION_CLASSES[size];

  if (avatarPreset) {
    const preset = AVATAR_PRESET_BY_KEY[avatarPreset];
    return (
      <div
        role="img"
        aria-label={preset.label}
        title={preset.label}
        className={`flex flex-shrink-0 items-center justify-center rounded-full border ${dimensionClasses} ${PRESET_TEXT_CLASSES[size]} ${preset.className}`}
      >
        {preset.emoji}
      </div>
    );
  }

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className={`rounded-full object-cover ${dimensionClasses}`}
      />
    );
  }

  return (
    <div
      className={`flex flex-shrink-0 items-center justify-center rounded-full font-heading font-medium ${dimensionClasses} ${INITIALS_TEXT_CLASSES[size]} ${LENS_META[primaryLens].tagClassName}`}
    >
      {initialsFor(name)}
    </div>
  );
}
