import { useState } from "react";
import { completeAgreement, respondToAgreement } from "../../api/agreements";
import { ApiError } from "../../api/client";
import { Button } from "../ui/Button";
import type { Agreement } from "../../types/domain";

interface AgreementListProps {
  agreements: Agreement[];
  myProfileId: string;
  /** Maps a counterparty's profile id to their display name. */
  nameById: Record<string, string>;
  /** Called after an agreement's status changes, so the caller can refresh. */
  onChange: () => void;
}

const STATUS_LABELS: Record<Agreement["status"], string> = {
  proposed: "Proposed — awaiting response",
  signed: "Signed",
  declined: "Declined",
  complete: "Complete",
};

/**
 * PRD section 7: lists every agreement the member is party to, with
 * inline actions where it's their turn — B accepts/declines a proposal,
 * either party marks a signed agreement complete once fulfilled.
 */
export function AgreementList({ agreements, myProfileId, nameById, onChange }: AgreementListProps): JSX.Element {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (agreements.length === 0) {
    return <p className="text-sm text-ink-muted">No agreements yet.</p>;
  }

  async function handleRespond(agreementId: string, status: "signed" | "declined"): Promise<void> {
    setActionError(null);
    setBusyId(agreementId);
    try {
      await respondToAgreement(agreementId, status);
      onChange();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Couldn't update that agreement");
    } finally {
      setBusyId(null);
    }
  }

  async function handleComplete(agreementId: string): Promise<void> {
    setActionError(null);
    setBusyId(agreementId);
    try {
      await completeAgreement(agreementId);
      onChange();
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Couldn't mark that agreement complete");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-1">
      {actionError && <p className="text-sm text-red-700">{actionError}</p>}
      <ul className="divide-y divide-border">
        {agreements.map((agreement) => {
          const amPartyA = agreement.party_a === myProfileId;
          const counterpartyId = amPartyA ? agreement.party_b : agreement.party_a;
          const counterpartyName = nameById[counterpartyId] ?? "a member";
          const iProvide = amPartyA ? agreement.a_provides : agreement.b_provides;
          const theyProvide = amPartyA ? agreement.b_provides : agreement.a_provides;
          const isBusy = busyId === agreement.id;

          // Only B can accept/decline a proposal — A already committed to
          // their side by proposing it.
          const canRespond = !amPartyA && agreement.status === "proposed";
          const canComplete = agreement.status === "signed";

          return (
            <li key={agreement.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-sm text-ink">
                  Agreement with {counterpartyName}: you provide{" "}
                  <span className="font-medium">{iProvide}</span>, they provide{" "}
                  <span className="font-medium">{theyProvide}</span>
                </p>
                {agreement.money_amount !== null && (
                  <p className="text-xs text-ink-muted">Money: ${agreement.money_amount}</p>
                )}
                {agreement.term && <p className="text-xs text-ink-muted">Term: {agreement.term}</p>}
                <p className="text-xs text-ink-muted">{STATUS_LABELS[agreement.status]}</p>

                {canRespond && (
                  <div className="mt-2 flex gap-2">
                    <Button
                      variant="secondary"
                      disabled={isBusy}
                      onClick={() => handleRespond(agreement.id, "signed")}
                      className="px-3 py-1 text-xs"
                    >
                      Accept
                    </Button>
                    <Button
                      variant="ghost"
                      disabled={isBusy}
                      onClick={() => handleRespond(agreement.id, "declined")}
                      className="px-3 py-1 text-xs"
                    >
                      Decline
                    </Button>
                  </div>
                )}

                {canComplete && (
                  <Button
                    variant="secondary"
                    disabled={isBusy}
                    onClick={() => handleComplete(agreement.id)}
                    className="mt-2 px-3 py-1 text-xs"
                  >
                    Mark complete
                  </Button>
                )}
              </div>
              <p className="whitespace-nowrap text-xs text-ink-muted">
                {new Date(agreement.created_at).toLocaleDateString()}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
