import type { AvatarPreset } from "../types/domain";

interface AvatarPresetMeta {
  key: AvatarPreset;
  emoji: string;
  label: string;
  /** Background + border classes, drawn from the app's existing color tokens (see index.css). */
  className: string;
}

/**
 * Five friendly emoji avatars a member can pick instead of linking a
 * photo. Self-contained (no external images) and built from the same
 * color tokens as the rest of the app — not tied to a member's lens.
 */
export const AVATAR_PRESETS: readonly AvatarPresetMeta[] = [
  { key: "sprout", emoji: "🌱", label: "Sprout", className: "bg-accent-sage/15 border-accent-sage/30" },
  { key: "sun", emoji: "🌻", label: "Sunflower", className: "bg-lens-prosperity/15 border-lens-prosperity/30" },
  { key: "butterfly", emoji: "🦋", label: "Butterfly", className: "bg-lens-purpose/15 border-lens-purpose/30" },
  { key: "wave", emoji: "🌊", label: "Wave", className: "bg-hours/15 border-hours/30" },
  { key: "star", emoji: "⭐", label: "Star", className: "bg-surface border-border" },
];

export const AVATAR_PRESET_BY_KEY: Record<AvatarPreset, AvatarPresetMeta> = Object.fromEntries(
  AVATAR_PRESETS.map((preset) => [preset.key, preset]),
) as Record<AvatarPreset, AvatarPresetMeta>;
