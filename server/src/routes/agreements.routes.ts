import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createAgreementDraft,
  getAgreementForProfile,
  listAgreementsForProfile,
} from "../services/agreement.service.js";

export const agreementsRouter = Router();

const createAgreementSchema = z.object({
  party_b: z.string().min(1),
  a_provides: z.string().min(1),
  b_provides: z.string().min(1),
  money_amount: z.number().positive().nullable().default(null),
});

/** Every agreement the current member is party to (PRD section 7 stub). */
agreementsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(listAgreementsForProfile(req.currentUserId!));
  }),
);

/** "Create an agreement" → a draft with a_provides/b_provides/optional money_amount. */
agreementsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const { party_b, a_provides, b_provides, money_amount } = createAgreementSchema.parse(
      req.body,
    );
    const agreement = createAgreementDraft(
      req.currentUserId!,
      party_b,
      a_provides,
      b_provides,
      money_amount,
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
