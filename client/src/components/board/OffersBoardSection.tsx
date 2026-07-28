import { OfferCard } from "./OfferCard";
import type { OfferKind, OfferWithProfile } from "../../types/domain";

const SECTION_META: Record<OfferKind, { heading: string; dotClassName: string; emptyText: string }> = {
  offer: { heading: "Offering", dotClassName: "bg-hours", emptyText: "No one's offering this yet." },
  seek: { heading: "Seeking", dotClassName: "bg-accent-sage", emptyText: "No one's seeking this yet." },
};

interface OffersBoardSectionProps {
  kind: OfferKind;
  offers: OfferWithProfile[];
}

/** One half of the Offers Board — every listing of one kind, grouped under its own heading so "offering" and "seeking" never blur together. */
export function OffersBoardSection({ kind, offers }: OffersBoardSectionProps): JSX.Element {
  const meta = SECTION_META[kind];

  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${meta.dotClassName}`} />
        <h2 className="font-heading text-lg text-ink">{meta.heading}</h2>
        <span className="text-sm text-ink-muted">({offers.length})</span>
      </div>

      {offers.length === 0 ? (
        <p className="text-sm text-ink-muted">{meta.emptyText}</p>
      ) : (
        <div className="space-y-2.5">
          {offers.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      )}
    </div>
  );
}
