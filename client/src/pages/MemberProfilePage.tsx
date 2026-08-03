import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProfile } from "../api/profiles";
import { ApiError } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { Avatar } from "../components/ui/Avatar";
import { LensTag } from "../components/ui/LensTag";
import { ValueTag } from "../components/ui/ValueTag";
import { Button } from "../components/ui/Button";
import { ReputationStats } from "../components/profile/ReputationStats";
import { OffersList } from "../components/profile/OffersList";
import { SocialLinks } from "../components/profile/SocialLinks";
import { MemberComments } from "../components/profile/MemberComments";
import { ConnectModal } from "../components/modals/ConnectModal";
import { SendHoursModal } from "../components/modals/SendHoursModal";
import { AgreementModal } from "../components/modals/AgreementModal";
import type { ProfileWithDetails } from "../types/domain";

/** A single member's profile (PRD 5.3): header, intention, offers/seeking, reputation, Connect + Send Hours. */
export function MemberProfilePage(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const { profile: myProfile, refreshProfile } = useAuth();

  const [member, setMember] = useState<ProfileWithDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<"connect" | "send_hours" | "agreement" | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const loadMember = useCallback(() => {
    if (!id) return;
    getProfile(id)
      .then(setMember)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Couldn't load this member"));
  }, [id]);

  useEffect(() => {
    setMember(null);
    setError(null);
    loadMember();
  }, [loadMember]);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (!member) return <p className="text-sm text-ink-muted">Loading…</p>;

  const isSelf = myProfile?.id === member.id;
  const offers = member.offers.filter((offer) => offer.kind === "offer");
  const seeks = member.offers.filter((offer) => offer.kind === "seek");

  return (
    <div className="max-w-2xl space-y-6">
      {banner && (
        <p className="rounded-xl border border-hours/30 bg-hours/5 px-4 py-2 text-sm text-hours">{banner}</p>
      )}

      <div className="flex items-start gap-4">
        <Avatar
          name={member.name}
          avatarUrl={member.avatar_url}
          avatarPreset={member.avatar_preset}
          primaryLens={member.primary_lens}
          size="large"
        />
        <div>
          <h1 className="font-heading text-2xl text-ink">{member.name}</h1>
          {member.values.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1.5">
              {member.values.map((value) => (
                <ValueTag key={value} value={value} size="small" />
              ))}
            </div>
          )}
          <div className="mt-1 flex flex-wrap gap-1.5">
            <LensTag lens={member.primary_lens} />
            {member.thread_lenses.map((lens) => (
              <LensTag key={lens} lens={lens} size="small" />
            ))}
          </div>
          {member.location && <p className="mt-1 text-sm text-ink-muted">{member.location}</p>}
        </div>
      </div>

      {member.intention && (
        <p className="font-heading text-xl italic text-ink">&ldquo;{member.intention}&rdquo;</p>
      )}

      <SocialLinks profile={member} />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <OffersList title="Offers" offers={offers} />
        <OffersList title="Seeking" offers={seeks} />
      </div>

      {/* Right below Offers/Seeking so it's easy to reach out whether you want
          their help or you're offering to fill something they're seeking. */}
      {!isSelf && (
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setActiveModal("connect")}>
            Connect
          </Button>
          <Button onClick={() => setActiveModal("send_hours")}>Send Hours</Button>
          <Button variant="secondary" onClick={() => setActiveModal("agreement")}>
            Create an agreement
          </Button>
        </div>
      )}

      <ReputationStats stats={member.stats} />

      <MemberComments
        comments={member.comments}
        currentProfileId={myProfile?.id ?? null}
        onChange={loadMember}
      />

      {activeModal === "connect" && (
        <ConnectModal
          memberName={member.name}
          memberId={member.id}
          onClose={() => setActiveModal(null)}
          onSent={() => {
            setActiveModal(null);
            setBanner("Connect request sent!");
          }}
        />
      )}

      {activeModal === "send_hours" && myProfile && (
        <SendHoursModal
          memberName={member.name}
          memberId={member.id}
          myBalance={myProfile.hours_balance}
          onClose={() => setActiveModal(null)}
          onSent={() => {
            setActiveModal(null);
            setBanner(`Sent Hours to ${member.name}!`);
            loadMember();
            void refreshProfile();
          }}
        />
      )}

      {activeModal === "agreement" && (
        <AgreementModal
          memberName={member.name}
          memberId={member.id}
          onClose={() => setActiveModal(null)}
          onCreated={() => {
            setActiveModal(null);
            setBanner(`Agreement drafted with ${member.name}!`);
          }}
        />
      )}
    </div>
  );
}
