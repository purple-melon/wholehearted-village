import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { listBoardPosts } from "../services/board.service.js";
import { listTopContributors } from "../services/transaction.service.js";

export const boardRouter = Router();

const TOP_CONTRIBUTORS_LIMIT = 5;

/** The Directory homepage's Village Board: announcements/events/org call-outs, plus a Top Contributors list. */
boardRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    res.json({
      posts: listBoardPosts(),
      top_contributors: listTopContributors(TOP_CONTRIBUTORS_LIMIT),
    });
  }),
);
