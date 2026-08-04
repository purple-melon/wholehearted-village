import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../utils/asyncHandler.js";
import type { ALL_LENSES } from "../types/domain.js";
import {
  createProfile,
  getProfileById,
  listProfiles,
  updateProfile,
} from "../services/profile.service.js";
import { addOffer, deleteOffer, listOffersForProfile } from "../services/offer.service.js";
import { getReputationStats } from "../services/transaction.service.js";
import { listCommentsForProfile } from "../services/comment.service.js";
import { getSuggestedMatches } from "../services/matching.service.js";

export const profilesRouter = Router();

const SUGGESTED_MATCHES_LIMIT = 5;

const lensSchema = z.enum(["People", "Planet", "Prosperity", "Purpose"]);

const valueSchema = z.enum([
  "Truth",
  "Trust",
  "Freedom",
  "Abundance",
  "Healing",
  "Connection",
  "Reciprocity",
  "Regeneration",
  "Creativity",
  "Sovereignty",
  "Play",
  "Service",
  "Courage",
  "Growth",
]);

const createProfileSchema = z.object({
  name: z.string().min(1),
  avatar_url: z.string().url().nullable().optional().default(null),
  intention: z.string().default(""),
  primary_lens: lensSchema,
  thread_lenses: z.array(lensSchema).max(2).default([]),
  values: z.array(valueSchema).max(5).default([]),
  location: z.string().nullable().optional().default(null),
  reach: z.enum(["local", "global", "both"]).default("local"),
});

// Handles/channels are stored without a leading "@" so display code can add
// it back consistently (and so "@foo" and "foo" don't end up as different values).
const socialHandleSchema = z
  .string()
  .trim()
  .min(1)
  .transform((value) => value.replace(/^@+/, ""))
  .nullable()
  .optional();

const updateProfileSchema = createProfileSchema.partial().extend({
  membership_contribution: z.enum(["money", "service_hours"]).nullable().optional(),
  avatar_preset: z.enum(["sprout", "sun", "butterfly", "wave", "star"]).nullable().optional(),
  website_url: z.string().url("Enter a full URL, e.g. https://example.com").nullable().optional(),
  instagram_handle: socialHandleSchema,
  youtube_channel: socialHandleSchema,
  whatsapp_phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s()-]{6,}$/, "Enter a valid phone number")
    .nullable()
    .optional(),
});

const addOfferSchema = z.object({
  text: z.string().min(1),
  kind: z.enum(["offer", "seek"]),
});

/**
 * Finishes onboarding by creating the profile for the currently
 * authenticated account (PRD 5.1, step 6). Grants the 3-Hour welcome
 * balance via the column default in schema.sql.
 */
profilesRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const input = createProfileSchema.parse(req.body);
    const profile = await createProfile({ id: req.currentUserId!, ...input });
    res.status(201).json(profile);
  }),
);

/** The Directory feed (PRD 5.2), filterable by lens / offering-seeking / reach / search. */
profilesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const members = listProfiles({
      lens: req.query.lens as (typeof ALL_LENSES)[number] | undefined,
      kind: req.query.kind as "offer" | "seek" | undefined,
      reach: req.query.reach as "local" | "global" | "both" | undefined,
      search: req.query.search as string | undefined,
    });
    res.json(members);
  }),
);

profilesRouter.get(
  "/me",
  asyncHandler(async (req, res) => {
    const profile = getProfileById(req.currentUserId!);
    res.json({
      ...profile,
      offers: listOffersForProfile(profile.id),
      stats: getReputationStats(profile.id),
      comments: listCommentsForProfile(profile.id),
    });
  }),
);

/** "People you might connect with" on the Directory homepage — see matching.service.ts. */
profilesRouter.get(
  "/me/matches",
  asyncHandler(async (req, res) => {
    res.json(getSuggestedMatches(req.currentUserId!, SUGGESTED_MATCHES_LIMIT));
  }),
);

profilesRouter.patch(
  "/me",
  asyncHandler(async (req, res) => {
    const patch = updateProfileSchema.parse(req.body);
    const profile = updateProfile(req.currentUserId!, patch);
    res.json(profile);
  }),
);

profilesRouter.post(
  "/me/offers",
  asyncHandler(async (req, res) => {
    const { text, kind } = addOfferSchema.parse(req.body);
    const offer = addOffer(req.currentUserId!, text, kind);
    res.status(201).json(offer);
  }),
);

profilesRouter.delete(
  "/me/offers/:offerId",
  asyncHandler(async (req, res) => {
    deleteOffer(req.params.offerId!, req.currentUserId!);
    res.status(204).send();
  }),
);

/** A single member's public profile (PRD 5.3): profile + offers/seeks + reputation. */
profilesRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const profile = getProfileById(req.params.id!);
    res.json({
      ...profile,
      offers: listOffersForProfile(profile.id),
      stats: getReputationStats(profile.id),
      comments: listCommentsForProfile(profile.id),
    });
  }),
);
