/**
 * Client-side mirror of server/src/types/domain.ts.
 *
 * These are duplicated (not shared via a package) because the API
 * response is the actual contract between client and server — keeping
 * two small, explicit copies makes that boundary visible, rather than
 * hiding it behind a shared import.
 */

export type Lens = "People" | "Planet" | "Prosperity" | "Purpose";

export type Reach = "local" | "global";

export type OfferKind = "offer" | "seek";

export type ConnectionStatus = "pending" | "accepted" | "declined";

export type MembershipContribution = "money" | "service_hours";

/**
 * Note: the API's Profile also carries a `wallet_address` field ([PHASE 2]
 * — see server/src/types/domain.ts). It's deliberately omitted here: the
 * UI must never show wallet/crypto language (see the PRD's design
 * direction), and nothing on the client needs that value.
 */
export interface Profile {
  id: string;
  name: string;
  avatar_url: string | null;
  bio: string;
  primary_lens: Lens;
  thread_lenses: Lens[];
  location: string | null;
  reach: Reach;
  hours_balance: number;
  membership_contribution: MembershipContribution | null;
  created_at: string;
}

export interface Offer {
  id: string;
  profile_id: string;
  text: string;
  kind: OfferKind;
  created_at: string;
}

export interface Connection {
  id: string;
  from_profile: string;
  to_profile: string;
  note: string;
  status: ConnectionStatus;
  created_at: string;
}

export interface Transaction {
  id: string;
  from_profile: string;
  to_profile: string;
  hours: number;
  note: string | null;
  /** [PHASE 2] On-chain transaction hash, if this transfer was mirrored on Monad. */
  tx_hash: string | null;
  /** [PHASE 2] Ready-to-use link to view the transaction on the Monad explorer, when tx_hash is set. */
  explorer_url: string | null;
  created_at: string;
}

/** A Directory card: a profile plus its offers and total Hours contributed. */
export interface DirectoryMember extends Profile {
  offers: Offer[];
  hours_contributed: number;
}

export interface ReputationStats {
  hours_given: number;
  hours_received: number;
  hours_contributed: number;
}

/** Shape returned by GET /api/profiles/me and GET /api/profiles/:id. */
export interface ProfileWithDetails extends Profile {
  offers: Offer[];
  stats: ReputationStats;
}

export const COMMUNITY_POT_PROFILE_ID = "community-pot";
