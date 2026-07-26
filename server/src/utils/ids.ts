import { randomUUID } from "node:crypto";

/** Generates a v4 UUID for new rows, matching the `uuid` id columns in the PRD data model. */
export function generateId(): string {
  return randomUUID();
}
