import { db } from "../db/client.js";
import { generateId } from "../utils/ids.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";
import type { Connection, ConnectionStatus } from "../types/domain.js";

/** Creates a pending Connect request (PRD section 5.4: tap Connect → note → pending row). */
export function createConnection(
  fromProfileId: string,
  toProfileId: string,
  note: string,
): Connection {
  if (fromProfileId === toProfileId) {
    throw new ValidationError("You can't connect with yourself");
  }

  const connection: Connection = {
    id: generateId(),
    from_profile: fromProfileId,
    to_profile: toProfileId,
    note: note.trim(),
    status: "pending",
    created_at: new Date().toISOString(),
  };

  db.prepare(
    `INSERT INTO connections (id, from_profile, to_profile, note, status, created_at)
     VALUES (@id, @from_profile, @to_profile, @note, @status, @created_at)`,
  ).run(connection);

  return connection;
}

/** All Connect requests a profile sent or received, newest first. */
export function listConnectionsForProfile(profileId: string): Connection[] {
  return db
    .prepare(
      "SELECT * FROM connections WHERE from_profile = ? OR to_profile = ? ORDER BY created_at DESC",
    )
    .all(profileId, profileId) as Connection[];
}

/**
 * Accepts or declines a pending Connect request. Only the recipient
 * (`to_profile`) is allowed to respond (PRD 5.4: "the recipient sees
 * pending requests and can Accept / Decline").
 */
export function respondToConnection(
  connectionId: string,
  respondingProfileId: string,
  status: Extract<ConnectionStatus, "accepted" | "declined">,
): Connection {
  const connection = db.prepare("SELECT * FROM connections WHERE id = ?").get(connectionId) as
    | Connection
    | undefined;

  if (!connection) throw new NotFoundError("Connection request");
  if (connection.to_profile !== respondingProfileId) {
    throw new ValidationError("Only the recipient can respond to this request");
  }

  db.prepare("UPDATE connections SET status = ? WHERE id = ?").run(status, connectionId);
  return { ...connection, status };
}
