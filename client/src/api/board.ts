import { apiFetch } from "./client";
import type { Board } from "../types/domain";

/** The Directory homepage's Village Board: announcements/events/org call-outs, plus Top Contributors. */
export function getBoard(): Promise<Board> {
  return apiFetch<Board>("/board");
}
