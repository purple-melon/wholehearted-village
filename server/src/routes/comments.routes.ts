import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../utils/asyncHandler.js";
import { addComment, deleteComment, updateComment } from "../services/comment.service.js";

export const commentsRouter = Router();

const addCommentSchema = z.object({
  transaction_id: z.string().min(1),
  text: z.string().min(1).max(1000),
});

const updateCommentSchema = z.object({
  text: z.string().min(1).max(1000),
});

/**
 * Leave feedback on a completed Hours transaction — text-only, no star
 * rating (see comment.service.ts). Only the sender of that transaction
 * (the one who was helped) can call this, and only once per transaction.
 */
commentsRouter.post(
  "/",
  asyncHandler(async (req, res) => {
    const { transaction_id, text } = addCommentSchema.parse(req.body);
    const comment = addComment(req.currentUserId!, transaction_id, text);
    res.status(201).json(comment);
  }),
);

/** Edit feedback — only the member who wrote it can change it. */
commentsRouter.patch(
  "/:id",
  asyncHandler(async (req, res) => {
    const { text } = updateCommentSchema.parse(req.body);
    const comment = updateComment(req.params.id!, req.currentUserId!, text);
    res.json(comment);
  }),
);

/** Delete feedback — only the member who wrote it can remove it. */
commentsRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    deleteComment(req.params.id!, req.currentUserId!);
    res.status(204).send();
  }),
);
