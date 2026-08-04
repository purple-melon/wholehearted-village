import { useState } from "react";
import { Button } from "../ui/Button";
import { TextInput } from "../ui/TextInput";
import type { OfferKind } from "../../types/domain";

export interface PendingOffer {
  text: string;
  kind: OfferKind;
}

interface StepOffersProps {
  offers: PendingOffer[];
  onOffersChange: (offers: PendingOffer[]) => void;
}

function OfferListEditor({
  kind,
  title,
  inputLabel,
  placeholder,
  offers,
  onOffersChange,
}: {
  kind: OfferKind;
  title: string;
  inputLabel: string;
  placeholder: string;
  offers: PendingOffer[];
  onOffersChange: (offers: PendingOffer[]) => void;
}): JSX.Element {
  const [draftText, setDraftText] = useState("");
  const itemsOfThisKind = offers.filter((offer) => offer.kind === kind);

  function addItem(): void {
    const trimmed = draftText.trim();
    if (!trimmed) return;
    onOffersChange([...offers, { text: trimmed, kind }]);
    setDraftText("");
  }

  function removeItem(textToRemove: string): void {
    onOffersChange(offers.filter((offer) => !(offer.kind === kind && offer.text === textToRemove)));
  }

  return (
    <div>
      <h3 className="mb-2 font-heading text-lg text-ink">{title}</h3>
      <div className="flex gap-2">
        <div className="flex-1">
          <TextInput
            label={inputLabel}
            placeholder={placeholder}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addItem();
              }
            }}
          />
        </div>
        <Button type="button" variant="secondary" onClick={addItem} className="self-start mt-6">
          Add
        </Button>
      </div>

      {itemsOfThisKind.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {itemsOfThisKind.map((offer) => (
            <li
              key={offer.text}
              className="flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-sm text-ink"
            >
              {offer.text}
              <button
                type="button"
                onClick={() => removeItem(offer.text)}
                aria-label={`Remove ${offer.text}`}
                className="text-ink-muted hover:text-ink"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** PRD 5.1 step 4: "What do you offer?" and "What are you seeking?" — both build the same `offers` table. */
export function StepOffers({ offers, onOffersChange }: StepOffersProps): JSX.Element {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-heading text-2xl text-ink">What do you bring, and what do you need?</h2>
        <p className="mt-1 text-sm text-ink-muted">
          (Don't be shy 🌱 — your gifts count, and so does what you need.)
        </p>
      </div>
      <OfferListEditor
        kind="offer"
        title="What can you offer or contribute to the village?"
        inputLabel="Add an offer"
        placeholder="e.g. Breathwork sessions"
        offers={offers}
        onOffersChange={onOffersChange}
      />
      <OfferListEditor
        kind="seek"
        title="What are you seeking help with or need?"
        inputLabel="Add a seek"
        placeholder="e.g. Help building a website"
        offers={offers}
        onOffersChange={onOffersChange}
      />
    </div>
  );
}
