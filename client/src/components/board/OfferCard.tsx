import { Link } from "react-router-dom";
import { Avatar } from "../ui/Avatar";
import { LensTag } from "../ui/LensTag";
import type { OfferWithProfile } from "../../types/domain";

/**
 * One listing on the Offers Board: the offer/seek text plus who's behind
 * it. No kind badge here — the card always lives inside an
 * OffersBoardSection, whose heading already says "Offering" or "Seeking".
 */
export function OfferCard({ offer }: { offer: OfferWithProfile }): JSX.Element {
  return (
    <Link
      to={`/member/${offer.profile_id}`}
      className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-hours/50"
    >
      <Avatar
        name={offer.profile_name}
        avatarUrl={offer.profile_avatar_url}
        avatarPreset={offer.profile_avatar_preset}
        primaryLens={offer.profile_primary_lens}
        size="small"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-ink">{offer.text}</p>
        <p className="truncate text-xs text-ink-muted">
          {offer.profile_name}
          {offer.profile_location && ` · ${offer.profile_location}`}
        </p>
      </div>
      <LensTag lens={offer.profile_primary_lens} size="small" />
    </Link>
  );
}
