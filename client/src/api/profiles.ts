import { apiFetch } from "./client";
import type {
  AvatarPreset,
  DirectoryMember,
  Lens,
  MembershipContribution,
  Offer,
  OfferKind,
  Profile,
  ProfileWithDetails,
  Reach,
  SuggestedMatch,
  Value,
} from "../types/domain";

export interface CreateProfileInput {
  name: string;
  avatar_url: string | null;
  intention: string;
  primary_lens: Lens;
  thread_lenses: Lens[];
  values: Value[];
  location: string | null;
  reach: Reach;
}

/** Finishes onboarding by creating the profile for the currently authenticated account. */
export function createProfile(input: CreateProfileInput): Promise<Profile> {
  return apiFetch<Profile>("/profiles", { method: "POST", body: JSON.stringify(input) });
}

export interface DirectoryFilters {
  lens?: Lens;
  kind?: OfferKind;
  reach?: Reach;
  search?: string;
}

/** The Directory feed (PRD 5.2), filterable by lens / offering-seeking / reach / search. */
export function listDirectory(filters: DirectoryFilters): Promise<DirectoryMember[]> {
  const params = new URLSearchParams();
  if (filters.lens) params.set("lens", filters.lens);
  if (filters.kind) params.set("kind", filters.kind);
  if (filters.reach) params.set("reach", filters.reach);
  if (filters.search) params.set("search", filters.search);

  const query = params.toString();
  return apiFetch<DirectoryMember[]>(`/profiles${query ? `?${query}` : ""}`);
}

export function getMyProfile(): Promise<ProfileWithDetails> {
  return apiFetch<ProfileWithDetails>("/profiles/me");
}

/** "People you might connect with" on the Directory homepage. */
export function getSuggestedMatches(): Promise<SuggestedMatch[]> {
  return apiFetch<SuggestedMatch[]>("/profiles/me/matches");
}

export function getProfile(id: string): Promise<ProfileWithDetails> {
  return apiFetch<ProfileWithDetails>(`/profiles/${id}`);
}

export interface UpdateProfileInput extends Partial<CreateProfileInput> {
  membership_contribution?: MembershipContribution | null;
  avatar_preset?: AvatarPreset | null;
  website_url?: string | null;
  instagram_handle?: string | null;
  youtube_channel?: string | null;
  whatsapp_phone?: string | null;
}

/** Used by "Edit profile" from My Village, and by the Membership page's money/service-hours choice. */
export function updateMyProfile(patch: UpdateProfileInput): Promise<Profile> {
  return apiFetch<Profile>("/profiles/me", { method: "PATCH", body: JSON.stringify(patch) });
}

export function addOffer(text: string, kind: OfferKind): Promise<Offer> {
  return apiFetch<Offer>("/profiles/me/offers", {
    method: "POST",
    body: JSON.stringify({ text, kind }),
  });
}

export function deleteOffer(offerId: string): Promise<void> {
  return apiFetch<void>(`/profiles/me/offers/${offerId}`, { method: "DELETE" });
}
