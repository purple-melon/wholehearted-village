import type { BoardPost, BoardPostKind } from "../../types/domain";

const KIND_META: Record<BoardPostKind, { label: string; badgeClassName: string }> = {
  announcement: { label: "Announcement", badgeClassName: "bg-hours/10 text-hours border-hours/30" },
  event: { label: "Event", badgeClassName: "bg-accent-sage/10 text-accent-sage border-accent-sage/30" },
  org_callout: { label: "Call-out", badgeClassName: "bg-lens-purpose/10 text-lens-purpose border-lens-purpose/30" },
};

/** One card on the Village Board: an announcement, event, or org call-out. */
export function BoardPostCard({ post }: { post: BoardPost }): JSX.Element {
  const meta = KIND_META[post.kind];
  const formattedEventDate = post.event_date
    ? new Date(post.event_date).toLocaleDateString(undefined, { month: "short", day: "numeric" })
    : null;

  const cardClassName = `block rounded-2xl border border-border bg-canvas p-4 ${
    post.link_url ? "transition-colors hover:border-hours/50" : ""
  }`;

  const content = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.badgeClassName}`}
        >
          {meta.label}
        </span>
        {formattedEventDate && <span className="text-xs text-ink-muted">{formattedEventDate}</span>}
      </div>
      <p className="mt-2 font-heading text-base text-ink">{post.title}</p>
      <p className="mt-1 text-sm text-ink-muted">{post.body}</p>
      {(post.org_name || post.location) && (
        <p className="mt-2 text-xs text-ink-muted">
          {post.org_name}
          {post.org_name && post.location && " · "}
          {post.location}
        </p>
      )}
    </>
  );

  if (post.link_url) {
    return (
      <a href={post.link_url} target="_blank" rel="noopener noreferrer" className={cardClassName}>
        {content}
      </a>
    );
  }

  return <div className={cardClassName}>{content}</div>;
}
