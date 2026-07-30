import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  completeAgreement,
  createAgreement,
  getAgreementForProfile,
  listAgreementsForProfile,
  respondToAgreement,
} from "../services/agreement.service.js";

export const agreementsRouter = Router();

const createAgreementSchema = z.object({
  party_b: z.string().min(1),
  a_provides: z.string().min(1),
  b_provides: z.string().min(1),
  money_amount: z.number().positive().nullable().default(null),
  term: z.string().nullable().default(null),
});

const respondSchema = z.object({
  status: z.enum(["signed", "declined"]),
});

/** Every agreement the current member is party to (PRD section 7). */
agreementsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(listAgreementsForProfile(req.currentUserId!));
  }),
);

/** "Create an agreement" → proposes it to party_b. */
agreementsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const { party_b, a_provides, b_provides, money_amount, term } = createAgreementSchema.parse(
      req.body,
    );
    const agreement = createAgreement(
      req.currentUserId!,
      party_b,
      a_provides,
      b_provides,
      money_amount,
      term,
    );
    res.status(201).json(agreement);
  }),
);

/** A single agreement, viewable only by its two parties. */
agreementsRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    res.json(getAgreementForProfile(req.params.id!, req.currentUserId!));
  }),
);

/** B accepts (signs) or declines a proposed agreement. */
agreementsRouter.patch(
  "/:id/respond",
  asyncHandler(async (req, res) => {
    const { status } = respondSchema.parse(req.body);
    const agreement = respondToAgreement(req.params.id!, req.currentUserId!, status);
    res.json(agreement);
  }),
);

/** Either party marks a signed agreement complete. */
agreementsRouter.patch(
  "/:id/complete",
  asyncHandler(async (req, res) => {
    const agreement = completeAgreement(req.params.id!, req.currentUserId!);
    res.json(agreement);
  }),
);
