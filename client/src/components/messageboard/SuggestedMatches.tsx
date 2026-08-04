import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSuggestedMatches } from "../../api/profiles";
import { ApiError } from "../../api/client";
import { Avatar } from "../ui/Avatar";
import { LensTag } from "../ui/LensTag";
import { ValueTag } from "../ui/ValueTag";
import type { SuggestedMatch } from "../../types/domain";

/**
 * "People you might connect with" — a lightweight heuristic (shared
 * values, shared lens, offer/seek overlap; see
 * server/src/services/matching.service.ts), shown above the full
 * Directory grid so new members see a curated few before everyone at
 * once. Self-contained and fails quietly, same pattern as MessageBoard.
 */
export function SuggestedMatches(): JSX.Element | null {
  const [matches, setMatches] = useState<SuggestedMatch[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getSuggestedMatches()
      .then(setMatches)
      .catch((err) => {
        setFailed(true);
        if (!(err instanceof ApiError)) throw err;
      });
  }, []);

  if (failed || !matches || matches.length === 0) return null;

  return (
    <div>
      <h2 className="mb-3 font-heading text-lg text-ink">People you might connect with</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map((match) => (
          <Link
            key={match.id}
            to={`/member/${match.id}`}
            className="block rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-hours/50"
          >
            <div className="flex items-start gap-3">
              <Avatar
                name={match.name}
                avatarUrl={match.avatar_url}
                avatarPreset={match.avatar_preset}
                primaryLens={match.primary_lens}
              />
              <div className="min-w-0">
                <p className="truncate font-heading text-lg text-ink">{match.name}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  <LensTag lens={match.primary_lens} />
                  {match.thread_lenses.map((lens) => (
                    <LensTag key={lens} lens={lens} size="small" />
                  ))}
                </div>
              </div>
            </div>

            {match.values.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1">
                {match.values.map((value) => (
                  <ValueTag key={value} value={value} size="small" />
                ))}
              </div>
            )}

            <ul className="mt-3 space-y-1">
              {match.reasons.map((reason) => (
                <li key={reason} className="text-xs text-ink-muted">
                  {reason}
                </li>
              ))}
            </ul>
          </Link>
        ))}
      </div>
    </div>
  );
}
