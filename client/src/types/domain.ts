/**
 * Client-side mirror of server/src/types/domain.ts.
 *
 * These are duplicated (not shared via a package) because the API
 * response is the actual contract between client and server — keeping
 * two small, explicit copies makes that boundary visible, rather than
 * hiding it behind a shared import.
 */

export type Lens = "People" | "Planet" | "Prosperity" | "Purpose";

/** "both" means open to either — a member can offer some things in person and others remotely. */
export type Reach = "local" | "global" | "both";

export type OfferKind = "offer" | "seek";

export type ConnectionStatus = "pending" | "accepted" | "declined";

export type MembershipContribution = "money" | "service_hours";

/** What a member cares about — a fixed set a member picks up to 5 from during onboarding. */
export type Value =
  | "Truth"
  | "Trust"
  | "Freedom"
  | "Abundance"
  | "Healing"
  | "Connection"
  | "Reciprocity"
  | "Regeneration"
  | "Creativity"
  | "Sovereignty"
  | "Play"
  | "Service"
  | "Courage"
  | "Growth";

/** A curated set of friendly emoji avatars, for members who'd rather not link a photo. */
export type AvatarPreset = "sprout" | "sun" | "butterfly" | "wave" | "star";

/**
 * Note: the API's Profile also carries a `wallet_address` field ([PHASE 2]
 * — see server/src/types/domain.ts). It's deliberately omitted here: the
 * UI must never show wallet/crypto language (see the PRD's design
 * direction), and nothing on the client needs that value.
 */
export interface Profile {
  id: string;
  name: string;
  /** At most one of avatar_url / avatar_preset is ever set. Neither set falls back to initials. */
  avatar_url: string | null;
  avatar_preset: AvatarPreset | null;
  /** What brought this member here, and what they're hoping to give or find. */
  intention: string;
  primary_lens: Lens;
  thread_lenses: Lens[];
  /** Up to 5 values (see ALL_VALUES in lib/values.ts). */
  values: Value[];
  location: string | null;
  reach: Reach;
  website_url: string | null;
  instagram_handle: string | null;
  youtube_channel: string | null;
  whatsapp_phone: string | null;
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

/** One row on the Offers Board: an offer/seek plus its owning member's public info. */
export interface OfferWithProfile extends Offer {
  profile_name: string;
  profile_avatar_url: string | null;
  profile_avatar_preset: AvatarPreset | null;
  profile_primary_lens: Lens;
  profile_location: string | null;
  profile_reach: Reach;
}

export interface Connection {
  id: string;
  from_profile: string;
  to_profile: string;
  note: string;
  status: ConnectionStatus;
  created_at: string;
}

/** A proposes -> B accepts (signed) or declines -> either party marks it complete. */
export type AgreementStatus = "proposed" | "signed" | "declined" | "complete";

/** A formal exchange between two members — the money rail alongside Hours (PRD section 7). */
export interface Agreement {
  id: string;
  party_a: string;
  party_b: string;
  a_provides: string;
  b_provides: string;
  money_amount: number | null;
  term: string | null;
  status: AgreementStatus;
  fee: number | null;
  onchain_tx: string | null;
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
  /** Whether feedback has already been left for this exchange (see Comment) — at most one per transaction. */
  has_comment: boolean;
  created_at: string;
}

/**
 * Text-only feedback (deliberately no star/numeric score) left by the
 * member who sent Hours for a transaction, about the member who received
 * them. At most one per transaction.
 */
export interface Comment {
  id: string;
  transaction_id: string;
  author_profile: string;
  subject_profile: string;
  text: string;
  created_at: string;
}

export interface CommentWithAuthor extends Comment {
  author_name: string;
  author_avatar_url: string | null;
}

/** A Directory card: a profile plus its offers and total Hours contributed. */
export interface DirectoryMember extends Profile {
  offers: Offer[];
  hours_contributed: number;
}

/** One row in the Directory homepage's "Suggested Connections" — see server/src/services/matching.service.ts. */
export interface SuggestedMatch {
  id: string;
  name: string;
  avatar_url: string | null;
  avatar_preset: AvatarPreset | null;
  primary_lens: Lens;
  thread_lenses: Lens[];
  values: Value[];
  reasons: string[];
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
  comments: CommentWithAuthor[];
}

/** A post on the Village Board (Directory homepage) — seed-only for now, no authoring UI. */
export type BoardPostKind = "announcement" | "event" | "org_callout";

export interface BoardPost {
  id: string;
  kind: BoardPostKind;
  title: string;
  body: string;
  event_date: string | null;
  location: string | null;
  org_name: string | null;
  link_url: string | null;
  created_at: string;
}

/** One row in the Directory's "Top Contributors" list. */
export interface TopContributor {
  id: string;
  name: string;
  avatar_url: string | null;
  avatar_preset: AvatarPreset | null;
  primary_lens: Lens;
  hours_contributed: number;
}

/** Shape returned by GET /api/board. */
export interface Board {
  posts: BoardPost[];
  top_contributors: TopContributor[];
}

export const COMMUNITY_POT_PROFILE_ID = "community-pot";
