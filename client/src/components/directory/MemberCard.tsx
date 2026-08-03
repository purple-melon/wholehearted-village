import { Link } from "react-router-dom";
import { Avatar } from "../ui/Avatar";
import { LensTag } from "../ui/LensTag";
import { ValueTag } from "../ui/ValueTag";
import type { DirectoryMember } from "../../types/domain";

const MAX_CARD_VALUES = 3;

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

      {member.values.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-1">
          {member.values.slice(0, MAX_CARD_VALUES).map((value) => (
            <ValueTag key={value} value={value} size="small" />
          ))}
        </div>
      ) : (
        member.intention && (
          <p className="mt-3 truncate text-sm italic text-ink-muted">{member.intention}</p>
        )
      )}

      {topOffer && <p className="mt-3 truncate text-sm text-ink">{topOffer.text}</p>}

      <p className="mt-3 text-xs font-medium text-hours">{member.hours_contributed} Hours contributed</p>
    </Link>
  );
}
