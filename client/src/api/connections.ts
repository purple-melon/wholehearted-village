import { apiFetch } from "./client";
import type { Connection, ConnectionStatus } from "../types/domain";

/** Every Connect request the current member sent or received (PRD 5.4). */
export function listConnections(): Promise<Connection[]> {
  return apiFetch<Connection[]>("/connections");
}

/** Tap Connect → note → creates a pending request. */
export function createConnection(toProfileId: string, note: string): Promise<Connection> {
  return apiFetch<Connection>("/connections", {
    method: "POST",
    body: JSON.stringify({ to_profile: toProfileId, note }),
  });
}

/** The recipient accepts or declines a pending request. */
export function respondToConnection(
  connectionId: string,
  status: Extract<ConnectionStatus, "accepted" | "declined">,
): Promise<Connection> {
  return apiFetch<Connection>(`/connections/${connectionId}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
