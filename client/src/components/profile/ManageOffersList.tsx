import { useState } from "react";
import { Button } from "../ui/Button";
import { TextInput } from "../ui/TextInput";
import { addOffer, deleteOffer } from "../../api/profiles";
import { ApiError } from "../../api/client";
import type { Offer, OfferKind } from "../../types/domain";

interface ManageOffersListProps {
  title: string;
  kind: OfferKind;
  offers: Offer[];
  placeholder: string;
  /** Called after a successful add/remove so the parent can refetch the profile. */
  onChange: () => void;
}

/**
 * Editable "Offers"/"Seeking" list for the signed-in member's own profile
 * (My Village). Adding/removing hits the API immediately — same
 * immediate-effect pattern as Connect and Send Hours, no separate save step.
 * Mirrors the visual style of the onboarding wizard's offer editor
 * (components/onboarding/StepOffers.tsx) so the interaction feels familiar.
 */
export function ManageOffersList({
  title,
  kind,
  offers,
  placeholder,
  onChange,
}: ManageOffersListProps): JSX.Element {
  const [draftText, setDraftText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleAdd(): Promise<void> {
    const trimmed = draftText.trim();
    if (!trimmed) return;

    setError(null);
    setIsSubmitting(true);
    try {
      await addOffer(trimmed, kind);
      setDraftText("");
      onChange();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't add that");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRemove(offerId: string): Promise<void> {
    setError(null);
    try {
      await deleteOffer(offerId);
      onChange();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't remove that");
    }
  }

  return (
    <div>
      <h3 className="mb-2 font-heading text-lg text-ink">{title}</h3>

      {offers.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-2">
          {offers.map((offer) => (
            <li
              key={offer.id}
              className="flex items-center gap-2 rounded-full border border-border bg-canvas px-3 py-1 text-sm text-ink"
            >
              {offer.text}
              <button
                type="button"
                onClick={() => void handleRemove(offer.id)}
                aria-label={`Remove ${offer.text}`}
                className="text-ink-muted hover:text-ink"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <div className="flex-1">
          <TextInput
            label={`Add to ${title.toLowerCase()}`}
            placeholder={placeholder}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void handleAdd();
              }
            }}
          />
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => void handleAdd()}
          disabled={isSubmitting || !draftText.trim()}
          className="mt-6 self-start"
        >
          Add
        </Button>
      </div>
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
