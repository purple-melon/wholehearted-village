import { useEffect, useState } from "react";
import { listOffersBoard } from "../api/offers";
import { ApiError } from "../api/client";
import { DirectoryFilterBar } from "../components/directory/DirectoryFilterBar";
import type { DirectoryFilterState } from "../components/directory/DirectoryFilterBar";
import { OffersBoardSection } from "../components/board/OffersBoardSection";
import type { OfferWithProfile } from "../types/domain";

const EMPTY_FILTERS: DirectoryFilterState = { lens: null, kind: null, reach: null, search: "" };
const SEARCH_DEBOUNCE_MS = 300;

/** The Offers Board: every offer/seek village-wide, one listing per card (unlike the Directory, which groups by member). */
export function OffersBoardPage(): JSX.Element {
  const [filters, setFilters] = useState<DirectoryFilterState>(EMPTY_FILTERS);
  const [offers, setOffers] = useState<OfferWithProfile[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Same debounce trade-off as the Directory: only the search box waits, so
    // chip taps still feel instant.
    const delayMs = filters.search ? SEARCH_DEBOUNCE_MS : 0;

    const timeoutId = setTimeout(() => {
      listOffersBoard({
        lens: filters.lens ?? undefined,
        kind: filters.kind ?? undefined,
        reach: filters.reach ?? undefined,
        search: filters.search || undefined,
      })
        .then(setOffers)
        .catch((err) => setError(err instanceof ApiError ? err.message : "Couldn't load the Offers Board"));
    }, delayMs);

    return () => clearTimeout(timeoutId);
  }, [filters]);

  return (
    <div className="space-y-6">
      <DirectoryFilterBar
        filters={filters}
        onFiltersChange={setFilters}
        heading="Every offer and request in the Village, in one place."
      />

      {error && <p className="text-sm text-red-700">{error}</p>}

      {offers === null && !error && <p className="text-sm text-ink-muted">Loading the Offers Board…</p>}

      {offers !== null && offers.length === 0 && (
        <p className="text-sm text-ink-muted">No offers or requests match these filters yet.</p>
      )}

      {/* With no kind filter, split into "Offering" and "Seeking" columns so the two
          never mix in one grid — that's what made the board feel messy. Selecting a
          kind chip narrows the fetch to just that kind, so one full-width section is enough. */}
      {offers && offers.length > 0 && filters.kind === null && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-x-10 lg:divide-x lg:divide-border">
          <OffersBoardSection kind="offer" offers={offers.filter((offer) => offer.kind === "offer")} />
          <OffersBoardSection kind="seek" offers={offers.filter((offer) => offer.kind === "seek")} />
        </div>
      )}

      {offers && offers.length > 0 && filters.kind !== null && (
        <OffersBoardSection kind={filters.kind} offers={offers} />
      )}
    </div>
  );
}
