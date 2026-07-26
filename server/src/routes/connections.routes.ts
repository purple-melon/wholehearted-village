import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  createConnection,
  listConnectionsForProfile,
  respondToConnection,
} from "../services/connection.service.js";

export const connectionsRouter = Router();

const createConnectionSchema = z.object({
  to_profile: z.string().min(1),
  note: z.string().default(""),
});

const respondSchema = z.object({
  status: z.enum(["accepted", "declined"]),
});

/** Every Connect request the current member sent or received (PRD 5.4). */
connectionsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json(listConnectionsForProfile(req.currentUserId!));
  }),
);

/** Tap Connect → note → creates a pending request. */
connectionsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const { to_profile, note } = createConnectionSchema.parse(req.body);
    const connection = createConnection(req.currentUserId!, to_profile, note);
    res.status(201).json(connection);
  }),
);

/** The recipient accepts or declines a pending request. */
connectionsRouter.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const { status } = respondSchema.parse(req.body);
    const connection = respondToConnection(req.params.id!, req.currentUserId!, status);
    res.json(connection);
  }),
);
