import { beforeEach, describe, expect, it } from "vitest";
import { db, runMigrations } from "../src/db/client.js";
import {
  donateToCommunityPot,
  getReputationStats,
  sendHours,
} from "../src/services/transaction.service.js";
import { COMMUNITY_POT_PROFILE_ID } from "../src/types/domain.js";

runMigrations();

function seedProfile(id: string, hoursBalance: number): void {
  db.prepare("INSERT INTO auth_users (id, email, password_hash) VALUES (?, ?, ?)").run(
    id,
    `${id}@test.local`,
    "unused-hash",
  );
  db.prepare(
    "INSERT INTO profiles (id, name, primary_lens, thread_lenses, hours_balance) VALUES (?, ?, 'People', '[]', ?)",
  ).run(id, id, hoursBalance);
}

function getBalance(id: string): number {
  const row = db.prepare("SELECT hours_balance FROM profiles WHERE id = ?").get(id) as {
    hours_balance: number;
  };
  return row.hours_balance;
}

beforeEach(() => {
  db.exec(
    "DELETE FROM transactions; DELETE FROM connections; DELETE FROM offers; DELETE FROM profiles; DELETE FROM auth_users;",
  );
  seedProfile("alice", 3);
  seedProfile("bob", 3);
  seedProfile(COMMUNITY_POT_PROFILE_ID, 0);
});

// sendHours/donateToCommunityPot are async because of the [PHASE 2]
// on-chain mirror step (see transaction.service.ts) — but no THIRDWEB_*
// env vars are set in tests, so isBlockchainEnabled is false and that
// step is always skipped. These tests only exercise the DB ledger.

describe("sendHours", () => {
  it("debits the sender and credits the recipient", async () => {
    await sendHours("alice", "bob", 2, "thanks for the help");

    expect(getBalance("alice")).toBe(1);
    expect(getBalance("bob")).toBe(5);
  });

  it("records a transaction row with the right fields", async () => {
    const transaction = await sendHours("alice", "bob", 1, "note");

    expect(transaction.from_profile).toBe("alice");
    expect(transaction.to_profile).toBe("bob");
    expect(transaction.hours).toBe(1);
    expect(transaction.note).toBe("note");
    expect(transaction.tx_hash).toBeNull();
    expect(transaction.explorer_url).toBeNull();
  });

  it("rejects sending more Hours than the sender has, and leaves both balances untouched", async () => {
    await expect(sendHours("alice", "bob", 4, null)).rejects.toThrow(/Insufficient balance/);

    expect(getBalance("alice")).toBe(3);
    expect(getBalance("bob")).toBe(3);
  });

  it("rejects sending Hours to yourself", async () => {
    await expect(sendHours("alice", "alice", 1, null)).rejects.toThrow();
  });

  it("rejects zero or negative amounts", async () => {
    await expect(sendHours("alice", "bob", 0, null)).rejects.toThrow();
    await expect(sendHours("alice", "bob", -1, null)).rejects.toThrow();
  });

  it("rejects non-integer amounts", async () => {
    await expect(sendHours("alice", "bob", 1.5, null)).rejects.toThrow();
  });
});

describe("donateToCommunityPot", () => {
  it("sends Hours to the shared pot account", async () => {
    await donateToCommunityPot("alice", 1, "for the village");

    expect(getBalance(COMMUNITY_POT_PROFILE_ID)).toBe(1);
    expect(getBalance("alice")).toBe(2);
  });
});

describe("getReputationStats", () => {
  it("treats receiving Hours as the contribution, and donating to the pot as an additional one", async () => {
    await sendHours("alice", "bob", 2, null); // alice was helped by bob and pays him 2 Hours
    await donateToCommunityPot("bob", 1, null); // bob also donates 1 Hour to the pot

    const bobStats = getReputationStats("bob");
    expect(bobStats.hours_received).toBe(2);
    expect(bobStats.hours_given).toBe(0);
    expect(bobStats.hours_contributed).toBe(2 + 1);
  });

  it("counts Hours given to other members separately from Hours donated to the pot", async () => {
    await sendHours("alice", "bob", 2, null);
    await donateToCommunityPot("alice", 1, null);

    const aliceStats = getReputationStats("alice");
    expect(aliceStats.hours_given).toBe(2);
    expect(aliceStats.hours_received).toBe(0);
    expect(aliceStats.hours_contributed).toBe(1); // only the pot donation counts as contributed
  });
});
