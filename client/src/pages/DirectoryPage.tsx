import { useEffect, useState } from "react";
import { listDirectory } from "../api/profiles";
import { ApiError } from "../api/client";
import { DirectoryFilterBar } from "../components/directory/DirectoryFilterBar";
import type { DirectoryFilterState } from "../components/directory/DirectoryFilterBar";
import { MemberCard } from "../components/directory/MemberCard";
import { MessageBoard } from "../components/messageboard/MessageBoard";
import type { DirectoryMember } from "../types/domain";

const EMPTY_FILTERS: DirectoryFilterState = { lens: null, kind: null, reach: null, search: "" };
const SEARCH_DEBOUNCE_MS = 300;

/** The home screen (PRD 5.2) — "the heart of the app." */
export function DirectoryPage(): JSX.Element {
  const [filters, setFilters] = useState<DirectoryFilterState>(EMPTY_FILTERS);
  const [members, setMembers] = useState<DirectoryMember[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Debounce only smooths out the search box; lens/kind/reach clicks fire immediately
    // because the delay would otherwise make button taps feel laggy.
    const delayMs = filters.search ? SEARCH_DEBOUNCE_MS : 0;

    const timeoutId = setTimeout(() => {
      listDirectory({
        lens: filters.lens ?? undefined,
        kind: filters.kind ?? undefined,
        reach: filters.reach ?? undefined,
        search: filters.search || undefined,
      })
        .then(setMembers)
        .catch((err) => setError(err instanceof ApiError ? err.message : "Couldn't load the Directory"));
    }, delayMs);

    return () => clearTimeout(timeoutId);
  }, [filters]);

  return (
    <div className="space-y-6">
      <p className="font-bold text-ink">
        Find your people. Give what you can. Receive what you need. Be rewarded for your contribution.
      </p>

      <MessageBoard />

      <DirectoryFilterBar filters={filters} onFiltersChange={setFilters} />

      {error && <p className="text-sm text-red-700">{error}</p>}

      {members === null && !error && <p className="text-sm text-ink-muted">Loading the Village…</p>}

      {members !== null && members.length === 0 && (
        <p className="text-sm text-ink-muted">No members match these filters yet.</p>
      )}

      {members && members.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((member) => (
            <MemberCard key={member.id} member={member} />
          ))}
        </div>
      )}
    </div>
  );
}
