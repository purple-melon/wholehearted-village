import { apiFetch } from "./client";
import type { CommentWithAuthor } from "../types/domain";

/** Leave text-only feedback on a completed Hours transaction (see server/src/services/comment.service.ts). */
export function addComment(transactionId: string, text: string): Promise<CommentWithAuthor> {
  return apiFetch<CommentWithAuthor>("/comments", {
    method: "POST",
    body: JSON.stringify({ transaction_id: transactionId, text }),
  });
}

/** Edit feedback you wrote. */
export function updateComment(commentId: string, text: string): Promise<CommentWithAuthor> {
  return apiFetch<CommentWithAuthor>(`/comments/${commentId}`, {
    method: "PATCH",
    body: JSON.stringify({ text }),
  });
}

/** Delete feedback you wrote. */
export function deleteComment(commentId: string): Promise<void> {
  return apiFetch<void>(`/comments/${commentId}`, { method: "DELETE" });
}
