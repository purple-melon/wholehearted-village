import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { listDirectory } from "../api/profiles";
import { listTransactions } from "../api/transactions";
import { listAgreements } from "../api/agreements";
import { ApiError } from "../api/client";
import { LensTag } from "../components/ui/LensTag";
import { ValueTag } from "../components/ui/ValueTag";
import { Button } from "../components/ui/Button";
import { Avatar } from "../components/ui/Avatar";
import { ManageOffersList } from "../components/profile/ManageOffersList";
import { TransactionHistory } from "../components/profile/TransactionHistory";
import { AgreementList } from "../components/profile/AgreementList";
import { MemberComments } from "../components/profile/MemberComments";
import { SocialLinks } from "../components/profile/SocialLinks";
import { EditProfileModal } from "../components/modals/EditProfileModal";
import { LeaveFeedbackModal } from "../components/modals/LeaveFeedbackModal";
import { COMMUNITY_POT_PROFILE_ID } from "../types/domain";
import type { Agreement, Transaction } from "../types/domain";

/** "My Village": the member's own wallet (PRD 5.6) — balance, history, and their lenses/offers at a glance. */
export function MyVillagePage(): JSX.Element {
  const { profile, refreshProfile } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[] | null>(null);
  const [agreements, setAgreements] = useState<Agreement[] | null>(null);
  const [nameById, setNameById] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [agreementsError, setAgreementsError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [feedbackTransaction, setFeedbackTransaction] = useState<Transaction | null>(null);

  function loadTransactions(): void {
    listTransactions()
      .then(setTransactions)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Couldn't load your history"));
  }

  function loadAgreements(): void {
    listAgreements()
      .then(setAgreements)
      .catch((err) =>
        setAgreementsError(err instanceof ApiError ? err.message : "Couldn't load your agreements"),
      );
  }

  useEffect(() => {
    loadTransactions();
    loadAgreements();

    // Transactions only store profile ids; the Directory listing gives us
    // every member's name in one request so history rows can show names.
    listDirectory({}).then((members) => {
      const map: Record<string, string> = { [COMMUNITY_POT_PROFILE_ID]: "the Community Pot" };
      for (const member of members) {
        map[member.id] = member.name;
      }
      setNameById(map);
    });
  }, []);

  if (!profile) return <p className="text-sm text-ink-muted">Loading…</p>;

  const offers = profile.offers.filter((offer) => offer.kind === "offer");
  const seeks = profile.offers.filter((offer) => offer.kind === "seek");

  return (
    <div className="max-w-2xl space-y-8">
      <div className="flex flex-col items-center gap-1 text-center">
        <Avatar
          name={profile.name}
          avatarUrl={profile.avatar_url}
          avatarPreset={profile.avatar_preset}
          primaryLens={profile.primary_lens}
          size="large"
        />
        <h1 className="mt-1 font-heading text-2xl text-ink">{profile.name}</h1>
        {profile.values.length > 0 && (
          <div className="flex flex-wrap justify-center gap-1.5">
            {profile.values.map((value) => (
              <ValueTag key={value} value={value} size="small" />
            ))}
          </div>
        )}
        {profile.location && <p className="text-sm text-ink-muted">{profile.location}</p>}
      </div>

      <div className="rounded-2xl border border-border bg-surface p-8 text-center">
        <p className="font-heading text-5xl text-hours">{profile.hours_balance}</p>
        <p className="text-sm text-ink-muted">Your Hours</p>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-heading text-xl text-ink">Your lenses &amp; offers</h2>
          <Button variant="secondary" onClick={() => setIsEditing(true)}>
            Edit profile
          </Button>
        </div>
        <div className="mb-4 flex flex-wrap gap-1.5">
          <LensTag lens={profile.primary_lens} />
          {profile.thread_lenses.map((lens) => (
            <LensTag key={lens} lens={lens} size="small" />
          ))}
        </div>
        <div className="mb-4 rounded-xl border border-border bg-surface p-4">
          <p
            className={`whitespace-pre-wrap text-sm ${profile.intention ? "text-ink" : "italic text-ink-muted"}`}
          >
            {profile.intention || "Add your intention to tell the Village what you're here for."}
          </p>
        </div>
        <SocialLinks profile={profile} className="mb-4" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <ManageOffersList
            title="Offers"
            kind="offer"
            offers={offers}
            placeholder="e.g. Breathwork sessions"
            onChange={refreshProfile}
          />
          <ManageOffersList
            title="Seeking"
            kind="seek"
            offers={seeks}
            placeholder="e.g. Help building a website"
            onChange={refreshProfile}
          />
        </div>
      </div>

      <div>
        <h2 className="mb-3 font-heading text-xl text-ink">Transaction history</h2>
        {error && <p className="text-sm text-red-700">{error}</p>}
        {transactions && (
          <TransactionHistory
            transactions={transactions}
            myProfileId={profile.id}
            nameById={nameById}
            onLeaveFeedback={setFeedbackTransaction}
          />
        )}
      </div>

      <div>
        <h2 className="mb-3 font-heading text-xl text-ink">Agreements</h2>
        {agreementsError && <p className="text-sm text-red-700">{agreementsError}</p>}
        {agreements && (
          <AgreementList
            agreements={agreements}
            myProfileId={profile.id}
            nameById={nameById}
            onChange={loadAgreements}
          />
        )}
      </div>

      <MemberComments comments={profile.comments} currentProfileId={profile.id} onChange={refreshProfile} />

      {isEditing && (
        <EditProfileModal
          profile={profile}
          onClose={() => {
            setIsEditing(false);
            void refreshProfile();
          }}
        />
      )}

      {feedbackTransaction && (
        <LeaveFeedbackModal
          counterpartyName={nameById[feedbackTransaction.to_profile] ?? "this member"}
          transactionId={feedbackTransaction.id}
          onClose={() => setFeedbackTransaction(null)}
          onSent={() => {
            setFeedbackTransaction(null);
            loadTransactions();
          }}
        />
      )}
    </div>
  );
}
