import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../utils/asyncHandler.js";
import { issueSessionToken, signUp, verifyCredentials } from "../services/auth.service.js";
import { ValidationError } from "../utils/errors.js";

export const authRouter = Router();

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

/** First step of onboarding (PRD 5.1): create the account that the profile will attach to. */
authRouter.post(
  "/signup",
  asyncHandler(async (req, res) => {
    const { email, password } = credentialsSchema.parse(req.body);
    const { id } = signUp(email, password);
    const token = issueSessionToken(id);
    res.status(201).json({ id, token });
  }),
);

authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = credentialsSchema.parse(req.body);
    const account = verifyCredentials(email, password);
    if (!account) {
      throw new ValidationError("Incorrect email or password");
    }
    const token = issueSessionToken(account.id);
    res.status(200).json({ id: account.id, token });
  }),
);
