import { db } from "../db/client.js";
import type { BoardPost } from "../types/domain.js";

/**
 * The Village Board on the Directory homepage — announcements, events,
 * and org call-outs. Read-only from the API: there's no admin role or
 * authoring UI yet, so posts only ever come from seed.ts (see schema.sql).
 */
export function listBoardPosts(): BoardPost[] {
  return db.prepare("SELECT * FROM board_posts ORDER BY created_at DESC").all() as BoardPost[];
}
