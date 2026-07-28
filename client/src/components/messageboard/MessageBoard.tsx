import { useEffect, useState } from "react";
import { getBoard } from "../../api/board";
import { ApiError } from "../../api/client";
import { TopContributors } from "./TopContributors";
import { BoardPostCard } from "./BoardPostCard";
import type { Board } from "../../types/domain";

/**
 * The Directory homepage's Village Board: platform announcements, events,
 * and org call-outs, plus a Top Contributors strip. Self-contained and
 * fails quietly — it's supporting content, not core to browsing the
 * Directory, so a load error here shouldn't block the page.
 */
export function MessageBoard(): JSX.Element | null {
  const [board, setBoard] = useState<Board | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getBoard()
      .then(setBoard)
      .catch((err) => {
        setFailed(true);
        if (!(err instanceof ApiError)) throw err;
      });
  }, []);

  if (failed || !board) return null;
  if (board.posts.length === 0 && board.top_contributors.length === 0) return null;

  return (
    <div className="space-y-5 rounded-2xl border border-border bg-surface p-5">
      <TopContributors contributors={board.top_contributors} />

      {board.posts.length > 0 && (
        <div>
          <h2 className="mb-2 font-heading text-lg text-ink">Village Board</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {board.posts.map((post) => (
              <BoardPostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
