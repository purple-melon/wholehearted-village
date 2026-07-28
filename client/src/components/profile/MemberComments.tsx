import { useState } from "react";
import { TextArea } from "../ui/TextInput";
import { deleteComment, updateComment } from "../../api/comments";
import { ApiError } from "../../api/client";
import type { CommentWithAuthor } from "../../types/domain";

interface CommentRowProps {
  comment: CommentWithAuthor;
  isOwn: boolean;
  onChange: () => void;
}

/** One piece of feedback, with inline edit/delete when it belongs to the signed-in member. */
function CommentRow({ comment, isOwn, onChange }: CommentRowProps): JSX.Element {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(comment.text);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSave(): Promise<void> {
    const trimmed = draftText.trim();
    if (!trimmed) return;

    setError(null);
    setIsSubmitting(true);
    try {
      await updateComment(comment.id, trimmed);
      setIsEditing(false);
      onChange();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't save that");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(): Promise<void> {
    setError(null);
    try {
      await deleteComment(comment.id);
      onChange();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't delete that");
    }
  }

  if (isEditing) {
    return (
      <li className="rounded-xl border border-border bg-surface p-3">
        <TextArea
          label="Edit feedback"
          rows={3}
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          autoFocus
        />
        {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
        <div className="mt-2 flex gap-3">
          <button
            onClick={() => void handleSave()}
            disabled={isSubmitting || !draftText.trim()}
            className="text-xs font-medium text-hours hover:underline disabled:opacity-50"
          >
            Save
          </button>
          <button
            onClick={() => {
              setDraftText(comment.text);
              setIsEditing(false);
              setError(null);
            }}
            className="text-xs text-ink-muted hover:text-ink"
          >
            Cancel
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className="rounded-xl border border-border bg-surface p-3">
      <p className="text-sm text-ink">{comment.text}</p>
      <div className="mt-1.5 flex items-center gap-2 text-xs text-ink-muted">
        <span>
          {comment.author_name} · {new Date(comment.created_at).toLocaleDateString()}
        </span>
        {isOwn && (
          <>
            <button onClick={() => setIsEditing(true)} className="text-hours hover:underline">
              Edit
            </button>
            <button onClick={() => void handleDelete()} className="text-red-700 hover:underline">
              Delete
            </button>
          </>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </li>
  );
}

interface MemberCommentsProps {
  comments: CommentWithAuthor[];
  /** The signed-in member's own profile id, if any — controls whether Edit/Delete show on a comment. */
  currentProfileId?: string | null;
  /** Called after a successful edit/delete so the parent can refetch. */
  onChange?: () => void;
}

/**
 * Feedback received on a member's profile — text-only, no star/numeric
 * score (see the "no star ratings" note on ReputationStats.tsx). Whoever
 * wrote a comment can edit or delete it from here.
 */
export function MemberComments({ comments, currentProfileId, onChange }: MemberCommentsProps): JSX.Element | null {
  if (comments.length === 0) return null;

  return (
    <div>
      <h3 className="mb-2 font-heading text-lg text-ink">Feedback from the Village</h3>
      <ul className="space-y-3">
        {comments.map((comment) => (
          <CommentRow
            key={comment.id}
            comment={comment}
            isOwn={comment.author_profile === currentProfileId}
            onChange={onChange ?? (() => {})}
          />
        ))}
      </ul>
    </div>
  );
}
