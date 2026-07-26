import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ValidationError } from "../utils/errors.js";
import {
  donateToCommunityPot,
  listTransactionsForProfile,
  sendHours,
} from "../services/transaction.service.js";

export const transactionsRouter = Router();

const sendHoursSchema = z.object({
  hours: z.number().int().positive(),
  note: z.string().nullable().optional().default(null),
  // Either send to a specific member, or donate to the shared community pot —
  // exactly one of the two (PRD 5.5's "Donate to the Community Pot" toggle).
  to_profile: z.string().min(1).optional(),
  donate_to_pot: z.boolean().optional().default(false),
});

/** The current member's Hours history — given, received, donated (PRD 5.6). */
transactionsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(listTransactionsForProfile(req.currentUserId!));
  }),
);

/** Send Hours (PRD 5.5): the key action that moves the ledger and updates both balances. */
transactionsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const input = sendHoursSchema.parse(req.body);

    if (input.donate_to_pot) {
      const transaction = await donateToCommunityPot(req.currentUserId!, input.hours, input.note);
      res.status(201).json(transaction);
      return;
    }

    if (!input.to_profile) {
      throw new ValidationError("to_profile is required unless donating to the community pot");
    }

    const transaction = await sendHours(req.currentUserId!, input.to_profile, input.hours, input.note);
    res.status(201).json(transaction);
  }),
);
