import { useState } from "react";
import { Avatar } from "./Avatar";
import { TextInput } from "./TextInput";
import { AVATAR_PRESETS } from "../../lib/avatarPresets";
import type { AvatarPreset, Lens } from "../../types/domain";

type AvatarMode = "link" | "preset" | "initials";

export interface AvatarValue {
  avatarUrl: string | null;
  avatarPreset: AvatarPreset | null;
}

interface AvatarPickerProps {
  name: string;
  primaryLens: Lens;
  value: AvatarValue;
  onChange: (value: AvatarValue) => void;
}

function modeFor(value: AvatarValue): AvatarMode {
  if (value.avatarPreset) return "preset";
  if (value.avatarUrl) return "link";
  return "initials";
}

const MODE_OPTIONS: Array<{ value: AvatarMode; label: string }> = [
  { value: "link", label: "Photo link" },
  { value: "preset", label: "Choose an avatar" },
  { value: "initials", label: "Use my initials" },
];

function modeChipClasses(isActive: boolean): string {
  return `rounded-full border px-3 py-1.5 text-sm transition-colors ${
    isActive ? "border-hours bg-hours/10 text-hours" : "border-border bg-surface text-ink-muted"
  }`;
}

/**
 * Profile-picture picker for Edit Profile: link a photo, pick one of a
 * handful of friendly preset avatars, or fall back to initials. At most
 * one of avatarUrl / avatarPreset is ever set (see Profile in
 * types/domain.ts) — switching modes here clears the other.
 */
export function AvatarPicker({ name, primaryLens, value, onChange }: AvatarPickerProps): JSX.Element {
  const [mode, setMode] = useState<AvatarMode>(modeFor(value));

  function selectMode(nextMode: AvatarMode): void {
    setMode(nextMode);
    if (nextMode === "initials") {
      onChange({ avatarUrl: null, avatarPreset: null });
    } else if (nextMode === "preset" && !value.avatarPreset) {
      onChange({ avatarUrl: null, avatarPreset: AVATAR_PRESETS[0]!.key });
    } else if (nextMode === "link" && value.avatarPreset) {
      onChange({ avatarUrl: null, avatarPreset: null });
    }
  }

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-ink-muted">Profile picture</span>

      <div className="mb-3 flex flex-wrap items-center gap-3">
        <Avatar name={name} avatarUrl={value.avatarUrl} avatarPreset={value.avatarPreset} primaryLens={primaryLens} />
        <div className="flex flex-wrap gap-2">
          {MODE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => selectMode(option.value)}
              className={modeChipClasses(mode === option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {mode === "link" && (
        <TextInput
          label="Photo URL"
          type="url"
          placeholder="https://…"
          value={value.avatarUrl ?? ""}
          onChange={(e) => onChange({ avatarUrl: e.target.value, avatarPreset: null })}
        />
      )}

      {mode === "preset" && (
        <div className="flex flex-wrap gap-2">
          {AVATAR_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              aria-label={preset.label}
              title={preset.label}
              onClick={() => onChange({ avatarUrl: null, avatarPreset: preset.key })}
              className={`flex h-12 w-12 items-center justify-center rounded-full border text-2xl transition-shadow ${preset.className} ${
                value.avatarPreset === preset.key ? "ring-2 ring-hours ring-offset-2 ring-offset-canvas" : ""
              }`}
            >
              {preset.emoji}
            </button>
          ))}
        </div>
      )}

      {mode === "initials" && (
        <p className="text-xs text-ink-muted">Shows your initials in a lens-colored circle — no picture needed.</p>
      )}
    </div>
  );
}
