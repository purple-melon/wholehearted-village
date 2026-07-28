import { Link } from "react-router-dom";
import { Avatar } from "../ui/Avatar";
import type { TopContributor } from "../../types/domain";

/** A horizontal strip of the Directory's highest Hours-contributed members. */
export function TopContributors({ contributors }: { contributors: TopContributor[] }): JSX.Element | null {
  if (contributors.length === 0) return null;

  return (
    <div>
      <h2 className="mb-2 font-heading text-lg text-ink">Top Contributors</h2>
      <div className="flex gap-4 overflow-x-auto pb-1">
        {contributors.map((contributor) => (
          <Link
            key={contributor.id}
            to={`/member/${contributor.id}`}
            className="flex flex-shrink-0 flex-col items-center gap-1 text-center"
          >
            <Avatar
              name={contributor.name}
              avatarUrl={contributor.avatar_url}
              avatarPreset={contributor.avatar_preset}
              primaryLens={contributor.primary_lens}
              size="small"
            />
            <p className="max-w-[4.5rem] truncate text-xs font-medium text-ink">{contributor.name}</p>
            <p className="text-xs text-hours">{contributor.hours_contributed}h</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
