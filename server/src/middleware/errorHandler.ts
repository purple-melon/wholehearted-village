import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError } from "../utils/errors.js";

/**
 * Central error handler. Route handlers and services throw `AppError`
 * subclasses for expected failures (not found, bad input, insufficient
 * balance, etc); request bodies are validated with zod, whose errors are
 * translated into the same 400 shape. Anything else is an unexpected 500.
 *
 * Must be registered last, after all routes (Express convention for
 * error-handling middleware — it's identified by having 4 parameters).
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof ZodError) {
    const firstIssue = err.issues[0];
    res.status(400).json({ error: firstIssue?.message ?? "Invalid request" });
    return;
  }

  console.error("Unexpected error:", err);
  res.status(500).json({ error: "Something went wrong" });
}
