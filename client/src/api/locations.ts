import { apiFetch } from "./client";

/** Real city/country suggestions backing the location autocomplete. */
export function searchLocations(query: string): Promise<string[]> {
  const params = new URLSearchParams({ search: query });
  return apiFetch<string[]>(`/locations?${params.toString()}`);
}
