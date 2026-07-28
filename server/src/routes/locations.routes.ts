import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { searchLocations } from "../services/location.service.js";

export const locationsRouter = Router();

/** Backs the location autocomplete in onboarding + edit profile: real city/country search. */
locationsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const query = typeof req.query.search === "string" ? req.query.search : "";
    res.json(searchLocations(query));
  }),
);
