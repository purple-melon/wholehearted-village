import type { NextFunction, Request, Response } from "express";
import { accountExists, verifySessionToken } from "../services/auth.service.js";
import { UnauthorizedError } from "../utils/errors.js";

// Augment Express's Request so downstream handlers get a typed
// `req.currentUserId` instead of reaching into headers themselves.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      currentUserId?: string;
    }
  }
}

/** Requires a valid `Authorization: Bearer <token>` header; attaches the account id to the request. */
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.header("authorization") ?? "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    throw new UnauthorizedError("Missing bearer token");
  }

  const accountId = verifySessionToken(token);
  if (!accountId) {
    throw new UnauthorizedError("Invalid or expired session token");
  }

  // The token's signature is valid, but the account it names might not be
  // anymore (see accountExists's doc comment) — catch that here, once, so
  // every route downstream can assume req.currentUserId is a real account.
  if (!accountExists(accountId)) {
    throw new UnauthorizedError("This session is no longer valid — please log in again");
  }

  req.currentUserId = accountId;
  next();
}
