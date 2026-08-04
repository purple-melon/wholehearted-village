import { db } from "../db/client.js";
import { getProfileById, listProfiles } from "./profile.service.js";
import { listOffersForProfile } from "./offer.service.js";
import type { DirectoryMember, Offer, SuggestedMatch, Value } from "../types/domain.js";

const SHARED_VALUE_SCORE = 3;
const SHARED_LENS_SCORE = 1;
const OFFER_SEEK_MATCH_SCORE = 5;
const MAX_REASONS = 3;

// A short list of common words to ignore when comparing offer/seek text —
// keeps token overlap meaningful ("website" matching "website") rather than
// matching on filler words. Words under 4 characters are dropped separately.
const STOPWORDS = new Set([
  "the", "and", "for", "with", "your", "you", "from", "that", "this", "have",
  "help", "need", "want", "some", "about", "into", "just", "also", "more",
  "than", "then", "what", "when", "where", "which", "their", "them", "they",
]);

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((word) => word.length >= 4 && !STOPWORDS.has(word)),
  );
}

function tokensOverlap(a: string, b: string): boolean {
  const tokensA = tokenize(a);
  for (const token of tokenize(b)) {
    if (tokensA.has(token)) return true;
  }
  return false;
}

interface ScoredCandidate {
  candidate: DirectoryMember;
  score: number;
  reasons: string[];
}

function lensesOf(member: { primary_lens: string; thread_lenses: string[] }): string[] {
  return [member.primary_lens, ...member.thread_lenses];
}

function scoreCandidate(
  viewer: { values: Value[]; primary_lens: string; thread_lenses: string[] },
  viewerOffers: Offer[],
  candidate: DirectoryMember,
): ScoredCandidate {
  let score = 0;
  const offerSeekReasons: string[] = [];

  const viewerSeeks = viewerOffers.filter((o) => o.kind === "seek");
  const viewerGives = viewerOffers.filter((o) => o.kind === "offer");
  const candidateSeeks = candidate.offers.filter((o) => o.kind === "seek");
  const candidateGives = candidate.offers.filter((o) => o.kind === "offer");

  // They offer something you're seeking.
  outer: for (const seek of viewerSeeks) {
    for (const give of candidateGives) {
      if (tokensOverlap(seek.text, give.text)) {
        score += OFFER_SEEK_MATCH_SCORE;
        offerSeekReasons.push(`They're offering "${give.text}" — matches what you're seeking.`);
        break outer;
      }
    }
  }

  // You offer something they're seeking.
  outer: for (const give of viewerGives) {
    for (const seek of candidateSeeks) {
      if (tokensOverlap(give.text, seek.text)) {
        score += OFFER_SEEK_MATCH_SCORE;
        offerSeekReasons.push(`You're offering "${give.text}" — matches what they're seeking.`);
        break outer;
      }
    }
  }

  const sharedValues = candidate.values.filter((v) => viewer.values.includes(v));
  score += sharedValues.length * SHARED_VALUE_SCORE;

  const sharedLenses = lensesOf(candidate).filter((l) => lensesOf(viewer).includes(l));
  score += sharedLenses.length * SHARED_LENS_SCORE;

  const reasons = [...offerSeekReasons];
  if (sharedValues.length > 0 && reasons.length < MAX_REASONS) {
    reasons.push(`You both care about ${sharedValues.join(" and ")}.`);
  }
  // Lens-only matches (no shared values, no offer/seek overlap) would
  // otherwise show a card with no explanation at all.
  if (reasons.length === 0 && sharedLenses.length > 0) {
    reasons.push(`You're both focused on ${sharedLenses.join(" and ")}.`);
  }

  return { candidate, score, reasons: reasons.slice(0, MAX_REASONS) };
}

/**
 * A lightweight, dependency-free "people you might connect with" heuristic
 * (no AI/embeddings — plain shared-value, shared-lens, and offer/seek
 * keyword-overlap scoring). Excludes anyone the viewer already has a
 * Connect request with, in either direction and any status.
 */
export function getSuggestedMatches(viewerId: string, limit: number): SuggestedMatch[] {
  const viewer = getProfileById(viewerId);
  const viewerOffers = listOffersForProfile(viewerId);

  const alreadyConnectedRows = db
    .prepare("SELECT from_profile, to_profile FROM connections WHERE from_profile = ? OR to_profile = ?")
    .all(viewerId, viewerId) as { from_profile: string; to_profile: string }[];
  const alreadyConnectedIds = new Set(
    alreadyConnectedRows.flatMap((row) => [row.from_profile, row.to_profile]),
  );

  const candidates = listProfiles({}).filter(
    (member) => member.id !== viewerId && !alreadyConnectedIds.has(member.id),
  );

  return candidates
    .map((candidate) => scoreCandidate(viewer, viewerOffers, candidate))
    .filter((scored) => scored.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ candidate, reasons }) => ({
      id: candidate.id,
      name: candidate.name,
      avatar_url: candidate.avatar_url,
      avatar_preset: candidate.avatar_preset,
      primary_lens: candidate.primary_lens,
      thread_lenses: candidate.thread_lenses,
      values: candidate.values,
      reasons,
    }));
}
