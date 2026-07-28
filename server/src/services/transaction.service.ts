import { db } from "../db/client.js";
import { generateId } from "../utils/ids.js";
import { NotFoundError, ValidationError } from "../utils/errors.js";
import { getExplorerTxUrl, isBlockchainEnabled, transferHoursOnChain } from "./blockchain.service.js";
import { COMMUNITY_POT_PROFILE_ID } from "../types/domain.js";
import type { ReputationStats, TopContributor, Transaction } from "../types/domain.js";

/**
 * A transaction plus a ready-to-use link to view it on the Monad
 * explorer, when it has an on-chain mirror, and whether feedback (see
 * comment.service.ts) has already been left for it — at most one comment
 * per transaction, so the client can show "Leave feedback" only once.
 */
export interface TransactionWithExplorerUrl extends Transaction {
  explorer_url: string | null;
  has_comment: boolean;
}

function withExplorerUrl(transaction: Transaction, hasComment: boolean): TransactionWithExplorerUrl {
  return {
    ...transaction,
    explorer_url: transaction.tx_hash ? getExplorerTxUrl(transaction.tx_hash) : null,
    has_comment: hasComment,
  };
}

interface SenderRow {
  id: string;
  hours_balance: number;
  wallet_private_key: string | null;
}

interface RecipientRow {
  id: string;
  hours_balance: number;
  wallet_address: string | null;
}

/** What commitTransfer's synchronous DB transaction hands back to the async on-chain step below it. */
interface CommittedTransfer {
  transaction: Transaction;
  senderWalletPrivateKey: string | null;
  recipientWalletAddress: string | null;
}

/**
 * Sends Hours from one member to another (PRD section 5.5 — "the key
 * action"). This is the core of the Hours ledger:
 *
 *  1. Confirm the sender has enough balance (guard: can't send more than
 *     you have).
 *  2. Debit the sender, credit the recipient, and record the transfer
 *     as one atomic SQLite transaction — either all three writes apply,
 *     or none do. That's the thing to check first for correctness. This
 *     part is synchronous and unconditional: the database is always the
 *     source of truth (PRD section 7), on-chain or not.
 *  3. [PHASE 2] If both members have on-chain wallets, mirror the same
 *     transfer on Monad and record the tx hash. This step happens *after*
 *     the DB commit and is best-effort — a failure here (or the
 *     integration being disabled) never rolls back or blocks the DB
 *     transfer above, it just leaves `tx_hash` null.
 */
export async function sendHours(
  fromProfileId: string,
  toProfileId: string,
  hours: number,
  note: string | null,
): Promise<TransactionWithExplorerUrl> {
  if (!Number.isInteger(hours) || hours <= 0) {
    throw new ValidationError("Hours must be a positive whole number");
  }
  if (fromProfileId === toProfileId) {
    throw new ValidationError("You can't send Hours to yourself");
  }

  const commitTransfer = db.transaction((): CommittedTransfer => {
    const sender = db
      .prepare("SELECT id, hours_balance, wallet_private_key FROM profiles WHERE id = ?")
      .get(fromProfileId) as SenderRow | undefined;
    if (!sender) throw new NotFoundError("Sender profile");

    const recipient = db
      .prepare("SELECT id, hours_balance, wallet_address FROM profiles WHERE id = ?")
      .get(toProfileId) as RecipientRow | undefined;
    if (!recipient) throw new NotFoundError("Recipient profile");

    if (sender.hours_balance < hours) {
      throw new ValidationError(
        `Insufficient balance: you have ${sender.hours_balance} Hours, tried to send ${hours}`,
      );
    }

    db.prepare("UPDATE profiles SET hours_balance = hours_balance - ? WHERE id = ?").run(
      hours,
      fromProfileId,
    );
    db.prepare("UPDATE profiles SET hours_balance = hours_balance + ? WHERE id = ?").run(
      hours,
      toProfileId,
    );

    const transaction: Transaction = {
      id: generateId(),
      from_profile: fromProfileId,
      to_profile: toProfileId,
      hours,
      note: note?.trim() || null,
      tx_hash: null,
      created_at: new Date().toISOString(),
    };

    db.prepare(
      "INSERT INTO transactions (id, from_profile, to_profile, hours, note, tx_hash, created_at) VALUES (@id, @from_profile, @to_profile, @hours, @note, @tx_hash, @created_at)",
    ).run(transaction);

    return {
      transaction,
      senderWalletPrivateKey: sender.wallet_private_key,
      recipientWalletAddress: recipient.wallet_address,
    };
  });

  const { transaction, senderWalletPrivateKey, recipientWalletAddress } = commitTransfer();

  if (isBlockchainEnabled && senderWalletPrivateKey && recipientWalletAddress) {
    try {
      const txHash = await transferHoursOnChain(senderWalletPrivateKey, recipientWalletAddress, hours);
      db.prepare("UPDATE transactions SET tx_hash = ? WHERE id = ?").run(txHash, transaction.id);
      transaction.tx_hash = txHash;
    } catch (err) {
      console.error(`[blockchain] Failed to mirror transfer ${transaction.id} on-chain:`, err);
    }
  }

  // Brand new — nothing could have commented on it yet.
  return withExplorerUrl(transaction, false);
}

/** Convenience wrapper for the "Donate to the Community Pot" toggle (PRD section 5.5). */
export async function donateToCommunityPot(
  fromProfileId: string,
  hours: number,
  note: string | null,
): Promise<TransactionWithExplorerUrl> {
  return sendHours(fromProfileId, COMMUNITY_POT_PROFILE_ID, hours, note);
}

interface TransactionRow extends Transaction {
  has_comment: 0 | 1;
}

/** All transactions a profile sent or received, newest first — the "My Village" history (PRD 5.6). */
export function listTransactionsForProfile(profileId: string): TransactionWithExplorerUrl[] {
  const rows = db
    .prepare(
      `SELECT t.*, EXISTS(SELECT 1 FROM comments c WHERE c.transaction_id = t.id) AS has_comment
       FROM transactions t
       WHERE t.from_profile = ? OR t.to_profile = ?
       ORDER BY t.created_at DESC`,
    )
    .all(profileId, profileId) as TransactionRow[];
  return rows.map((row) => withExplorerUrl(row, row.has_comment === 1));
}

/** Computes the reputation numbers shown on a member's profile (PRD section 5.3). */
export function getReputationStats(profileId: string): ReputationStats {
  const givenToMembers = db
    .prepare(
      "SELECT COALESCE(SUM(hours), 0) AS total FROM transactions WHERE from_profile = ? AND to_profile != ?",
    )
    .get(profileId, COMMUNITY_POT_PROFILE_ID) as { total: number };

  const donatedToPot = db
    .prepare(
      "SELECT COALESCE(SUM(hours), 0) AS total FROM transactions WHERE from_profile = ? AND to_profile = ?",
    )
    .get(profileId, COMMUNITY_POT_PROFILE_ID) as { total: number };

  const received = db
    .prepare("SELECT COALESCE(SUM(hours), 0) AS total FROM transactions WHERE to_profile = ?")
    .get(profileId) as { total: number };

  return {
    hours_given: givenToMembers.total,
    hours_received: received.total,
    // Receiving Hours means someone paid you for help you gave them — that's
    // the actual service contributed. Donating to the pot is a direct
    // contribution too. Sending Hours to another member, by contrast, means
    // *you* were helped, so it's excluded here (it's what `hours_given` is for).
    hours_contributed: received.total + donatedToPot.total,
  };
}

/**
 * The Directory's "Top Contributors" list: members ranked by the same
 * `hours_contributed` formula as getReputationStats (Hours received +
 * donated to the pot), highest first, excluding anyone at zero.
 */
export function listTopContributors(limit: number): TopContributor[] {
  return db
    .prepare(
      `SELECT * FROM (
         SELECT
           p.id, p.name, p.avatar_url, p.avatar_preset, p.primary_lens,
           (
             (SELECT COALESCE(SUM(hours), 0) FROM transactions WHERE to_profile = p.id)
             + (SELECT COALESCE(SUM(hours), 0) FROM transactions WHERE from_profile = p.id AND to_profile = @potId)
           ) AS hours_contributed
         FROM profiles p
         WHERE p.id != @potId
       )
       WHERE hours_contributed > 0
       ORDER BY hours_contributed DESC, id ASC
       LIMIT @limit`,
    )
    .all({ potId: COMMUNITY_POT_PROFILE_ID, limit }) as TopContributor[];
}
