import type { Agreement } from "../../types/domain";

interface AgreementListProps {
  agreements: Agreement[];
  myProfileId: string;
  /** Maps a counterparty's profile id to their display name. */
  nameById: Record<string, string>;
}

/** PRD section 7 stub: a read-only list of the member's own agreement drafts. */
export function AgreementList({ agreements, myProfileId, nameById }: AgreementListProps): JSX.Element {
  if (agreements.length === 0) {
    return <p className="text-sm text-ink-muted">No agreements yet.</p>;
  }

  return (
    <ul className="divide-y divide-border">
      {agreements.map((agreement) => {
        const amISelf = agreement.party_a === myProfileId;
        const counterpartyId = amISelf ? agreement.party_b : agreement.party_a;
        const counterpartyName = nameById[counterpartyId] ?? "a member";
        const iProvide = amISelf ? agreement.a_provides : agreement.b_provides;
        const theyProvide = amISelf ? agreement.b_provides : agreement.a_provides;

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
              <p className="text-xs capitalize text-ink-muted">Status: {agreement.status}</p>
            </div>
            <p className="whitespace-nowrap text-xs text-ink-muted">
              {new Date(agreement.created_at).toLocaleDateString()}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
