import { useEffect, useState } from "react";
import { searchLocations } from "../../api/locations";

interface LocationAutocompleteProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const DEBOUNCE_MS = 200;
const MIN_QUERY_LENGTH = 2;

/**
 * A location text field backed by real city/country suggestions (see
 * server/src/services/location.service.ts) rather than a plain free-text
 * box. Still accepts anything typed — picking a suggestion just fills the
 * field, it doesn't require selecting one.
 */
export function LocationAutocomplete({
  label,
  value,
  onChange,
  placeholder,
}: LocationAutocompleteProps): JSX.Element {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const inputId = label.toLowerCase().replace(/\s+/g, "-");

  useEffect(() => {
    if (value.trim().length < MIN_QUERY_LENGTH) {
      setSuggestions([]);
      return;
    }

    const timeoutId = setTimeout(() => {
      searchLocations(value)
        .then(setSuggestions)
        .catch(() => setSuggestions([]));
    }, DEBOUNCE_MS);

    return () => clearTimeout(timeoutId);
  }, [value]);

  function selectSuggestion(suggestion: string): void {
    onChange(suggestion);
    setIsOpen(false);
    setSuggestions([]);
  }

  return (
    <div className="relative">
      <label htmlFor={inputId} className="block">
        <span className="mb-1.5 block text-sm font-medium text-ink-muted">{label}</span>
        <input
          id={inputId}
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          // Delayed so a suggestion's onMouseDown (below) fires first.
          onBlur={() => setTimeout(() => setIsOpen(false), 150)}
          className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-ink placeholder:text-ink-muted/60 focus:border-hours focus:outline-none"
        />
      </label>

      {isOpen && suggestions.length > 0 && (
        <ul className="absolute z-10 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-border bg-canvas shadow-lg">
          {suggestions.map((suggestion) => (
            <li key={suggestion}>
              <button
                type="button"
                onMouseDown={() => selectSuggestion(suggestion)}
                className="block w-full px-4 py-2 text-left text-sm text-ink hover:bg-surface"
              >
                {suggestion}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
