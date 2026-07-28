import { Link } from "react-router-dom";
import { Avatar } from "../ui/Avatar";
import { LensTag } from "../ui/LensTag";
import type { DirectoryMember } from "../../types/domain";

/** One card in the Directory grid (PRD 5.2): avatar, lens tags, top offer, Hours contributed. */
export function MemberCard({ member }: { member: DirectoryMember }): JSX.Element {
  const topOffer = member.offers.find((offer) => offer.kind === "offer");

  return (
    <Link
      to={`/member/${member.id}`}
      className="block rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-hours/50"
    >
      <div className="flex items-start gap-3">
        <Avatar
          name={member.name}
          avatarUrl={member.avatar_url}
          avatarPreset={member.avatar_preset}
          primaryLens={member.primary_lens}
        />
        <div className="min-w-0">
          <p className="truncate font-heading text-lg text-ink">{member.name}</p>
          <div className="mt-1 flex flex-wrap gap-1">
            <LensTag lens={member.primary_lens} />
            {member.thread_lenses.map((lens) => (
              <LensTag key={lens} lens={lens} size="small" />
            ))}
          </div>
        </div>
      </div>

      {topOffer && <p className="mt-3 truncate text-sm text-ink">{topOffer.text}</p>}

      <p className="mt-3 text-xs font-medium text-hours">{member.hours_contributed} Hours contributed</p>
    </Link>
  );
}
