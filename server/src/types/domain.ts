/**
 * Domain types for WholeHearted Village.
 *
 * These mirror the data model in section 4 of the PRD 1:1 (same table
 * names, same field names) so the JSON the API returns can be compared
 * directly against the spec. When this app moves to a real Supabase
 * project (PRD section 7, Phase 2), these shapes should need no changes.
 */

/** The four "gifts a member brings to the Village." Colors are defined client-side. */
export type Lens = "People" | "Planet" | "Prosperity" | "Purpose";

export const ALL_LENSES: readonly Lens[] = ["People", "Planet", "Prosperity", "Purpose"];

/** Whether a member is browsing/offering locally or open to global connections. */
export type Reach = "local" | "global";

/** An offer is either something a member gives ("offer") or something they need ("seek"). */
export type OfferKind = "offer" | "seek";

/** Lifecycle of a Connect request between two members. */
export type ConnectionStatus = "pending" | "accepted" | "declined";

/** How a member fulfills their Membership commitment (PRD section 5.7). */
export type MembershipContribution = "money" | "service_hours";

/**
 * A member of the Village.
 *
 * `id` is the same id as the account used to sign in (auth_users.id in the
 * DB), matching the PRD's note that `profiles.id` = the auth user id.
 */
export interface Profile {
  id: string;
  name: string;
  avatar_url: string | null;
  bio: string;
  primary_lens: Lens;
  /** Up to 2 secondary lenses. Stored as JSON in SQLite, exposed as an array here. */
  thread_lenses: Lens[];
  location: string | null;
  reach: Reach;
  hours_balance: number;
  membership_contribution: MembershipContribution | null;
  /** [PHASE 2] The member's on-chain wallet address, if the blockchain integration is enabled. Public. */
  wallet_address: string | null;
  created_at: string;
}

/** Something a member offers to give, or is seeking, in the Directory. */
export interface Offer {
  id: string;
  profile_id: string;
  text: string;
  kind: OfferKind;
  created_at: string;
}

/** A Connect request from one member to another. */
export interface Connection {
  id: string;
  from_profile: string;
  to_profile: string;
  note: string;
  status: ConnectionStatus;
  created_at: string;
}

/**
 * One entry in the Hours ledger: a transfer of `hours` Hours from one
 * member to another. This table is the single source of truth for
 * balances while the app runs on the database (see PRD section 4 note
 * and section 7 for the future on-chain mirror).
 */
export interface Transaction {
  id: string;
  from_profile: string;
  to_profile: string;
  hours: number;
  note: string | null;
  /** [PHASE 2] The on-chain transaction hash, if this transfer was mirrored on Monad. */
  tx_hash: string | null;
  created_at: string;
}

/** The id of the shared community account that "Donate to the Community Pot" sends Hours to. */
export const COMMUNITY_POT_PROFILE_ID = "community-pot";

/**
 * A member as shown in the Directory grid (PRD section 5.2): their
 * profile plus their offers (so the card can show "their top offer in
 * one line") and how many Hours they've contributed overall.
 */
export interface DirectoryMember extends Profile {
  offers: Offer[];
  hours_contributed: number;
}

/**
 * The three reputation numbers shown on a member profile (PRD section
 * 5.3). Deliberately no star rating anywhere — reputation here is
 * contribution only. Note the direction: per PRD section 1, "when
 * someone helps you, you send them Hours" — so *receiving* Hours means
 * you were the one who helped.
 *  - hours_given: Hours sent to other members (you were helped, and paid for it).
 *  - hours_received: Hours received from other members (you helped them).
 *  - hours_contributed: hours_received + Hours donated to the community
 *    pot — the fullest measure of "what this member has put into the Village."
 */
export interface ReputationStats {
  hours_given: number;
  hours_received: number;
  hours_contributed: number;
}
