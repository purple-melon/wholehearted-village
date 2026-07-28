import { apiFetch } from "./client";
import type { Lens, OfferKind, OfferWithProfile, Reach } from "../types/domain";

export interface OffersBoardFilters {
  lens?: Lens;
  kind?: OfferKind;
  reach?: Reach;
  search?: string;
}

/** The Offers Board: every offer/seek village-wide, filterable by lens / offering-seeking / reach / search. */
export function listOffersBoard(filters: OffersBoardFilters): Promise<OfferWithProfile[]> {
  const params = new URLSearchParams();
  if (filters.lens) params.set("lens", filters.lens);
  if (filters.kind) params.set("kind", filters.kind);
  if (filters.reach) params.set("reach", filters.reach);
  if (filters.search) params.set("search", filters.search);

  const query = params.toString();
  return apiFetch<OfferWithProfile[]>(`/offers${query ? `?${query}` : ""}`);
}
