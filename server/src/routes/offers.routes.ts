import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import type { ALL_LENSES } from "../types/domain.js";
import { listAllOffers } from "../services/offer.service.js";

export const offersRouter = Router();

/** The Offers Board: every offer/seek village-wide, filterable by lens / offering-seeking / reach / search. */
offersRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const offers = listAllOffers({
      lens: req.query.lens as (typeof ALL_LENSES)[number] | undefined,
      kind: req.query.kind as "offer" | "seek" | undefined,
      reach: req.query.reach as "local" | "global" | "both" | undefined,
      search: req.query.search as string | undefined,
    });
    res.json(offers);
  }),
);
