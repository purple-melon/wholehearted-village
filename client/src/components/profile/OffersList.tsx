import type { Offer } from "../../types/domain";

/** PRD 5.3: the profile's "Offers" and "Seeking" sections. */
export function OffersList({ title, offers }: { title: string; offers: Offer[] }): JSX.Element | null {
  if (offers.length === 0) return null;

  return (
    <div>
      <h3 className="mb-2 font-heading text-lg text-ink">{title}</h3>
      <ul className="space-y-1.5">
        {offers.map((offer) => (
          <li key={offer.id} className="text-sm text-ink">
            {offer.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
