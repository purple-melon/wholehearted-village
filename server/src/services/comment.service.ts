import { db } from "../db/client.js";
import { generateId } from "../utils/ids.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";
import type { Comment, CommentWithAuthor, Transaction } from "../types/domain.js";

/**
 * Text-only feedback (deliberately no star/numeric score — see the "no
 * star ratings" note on ReputationStats.tsx) gated to a real completed
 * Hours transaction: only the member who sent Hours for it (the one who
 * was helped) can leave one comment, about the member who received them
 * (the one who helped). Never left freely on any profile.
 */
export function addComment(authorProfileId: string, transactionId: string, text: string): CommentWithAuthor {
  const trimmedText = text.trim();
  if (!trimmedText) {
    throw new ValidationError("Comment can't be empty");
  }

  const transaction = db.prepare("SELECT * FROM transactions WHERE id = ?").get(transactionId) as
    | Transaction
    | undefined;
  if (!transaction) throw new NotFoundError("Transaction");

  if (transaction.from_profile !== authorProfileId) {
    throw new ValidationError("Only the member who sent Hours for this exchange can leave feedback on it");
  }

  const alreadyCommented = db
    .prepare("SELECT id FROM comments WHERE transaction_id = ?")
    .get(transactionId);
  if (alreadyCommented) {
    throw new ValidationError("You've already left feedback for this exchange");
  }

  const comment: Comment = {
    id: generateId(),
    transaction_id: transactionId,
    author_profile: authorProfileId,
    subject_profile: transaction.to_profile,
    text: trimmedText,
    created_at: new Date().toISOString(),
  };

  db.prepare(
    `INSERT INTO comments (id, transaction_id, author_profile, subject_profile, text, created_at)
     VALUES (@id, @transaction_id, @author_profile, @subject_profile, @text, @created_at)`,
  ).run(comment);

  return getCommentWithAuthor(comment.id);
}

/** Edits the text of a comment, but only if it belongs to the requesting profile. */
export function updateComment(commentId: string, requestingProfileId: string, text: string): CommentWithAuthor {
  const trimmedText = text.trim();
  if (!trimmedText) {
    throw new ValidationError("Comment can't be empty");
  }

  const comment = db.prepare("SELECT * FROM comments WHERE id = ?").get(commentId) as Comment | undefined;
  if (!comment || comment.author_profile !== requestingProfileId) {
    throw new NotFoundError("Comment");
  }

  db.prepare("UPDATE comments SET text = ? WHERE id = ?").run(trimmedText, commentId);
  return getCommentWithAuthor(commentId);
}

/** Deletes a comment, but only if it belongs to the requesting profile. */
export function deleteComment(commentId: string, requestingProfileId: string): void {
  const comment = db.prepare("SELECT * FROM comments WHERE id = ?").get(commentId) as Comment | undefined;
  if (!comment || comment.author_profile !== requestingProfileId) {
    throw new NotFoundError("Comment");
  }

  db.prepare("DELETE FROM comments WHERE id = ?").run(commentId);
}

function getCommentWithAuthor(commentId: string): CommentWithAuthor {
  const row = db
    .prepare(
      `SELECT c.*, p.name AS author_name, p.avatar_url AS author_avatar_url
       FROM comments c JOIN profiles p ON p.id = c.author_profile
       WHERE c.id = ?`,
    )
    .get(commentId) as CommentWithAuthor;
  return row;
}

/** Feedback received by a profile, newest first — shown on their profile page. */
export function listCommentsForProfile(subjectProfileId: string): CommentWithAuthor[] {
  return db
    .prepare(
      `SELECT c.*, p.name AS author_name, p.avatar_url AS author_avatar_url
       FROM comments c JOIN profiles p ON p.id = c.author_profile
       WHERE c.subject_profile = ?
       ORDER BY c.created_at DESC`,
    )
    .all(subjectProfileId) as CommentWithAuthor[];
}
