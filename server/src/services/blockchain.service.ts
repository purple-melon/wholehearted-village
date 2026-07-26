/**
 * [PHASE 2] Mirrors Hours onto a real ERC-20 token on Monad, per PRD
 * section 7. Everything here is additive and feature-flagged: when the
 * required env vars aren't set, `isBlockchainEnabled` is false and every
 * exported function is simply never called — the app behaves exactly as
 * it did when the database was the only ledger.
 *
 * How "invisible wallets" work in this build: each member gets their own
 * real EOA (address + private key), generated server-side and stored in
 * `profiles.wallet_private_key` (never returned from the API — see
 * profile.service.ts). A true embedded-wallet product (thirdweb/Privy)
 * would sponsor gas via a paymaster so members never need native tokens.
 * Standing up a paymaster is out of scope for this pass, so instead each
 * new wallet gets a small one-time drip of testnet MON from the admin
 * wallet alongside its welcome Hours — enough for that wallet to sign its
 * own transfers later. The upside: transfers below are genuine on-chain
 * transfers signed by the sender's own key, not simulated.
 *
 * Required env vars (see server/.env.example):
 *   THIRDWEB_SECRET_KEY        — from thirdweb dashboard → Settings → API Keys
 *   HOURS_TOKEN_CONTRACT_ADDRESS — the deployed "Hours" ERC-20 contract
 *   HOURS_MINTER_PRIVATE_KEY   — a burner wallet granted MINTER_ROLE on that contract
 */
import {
  createThirdwebClient,
  defineChain,
  getContract,
  prepareTransaction,
  sendTransaction,
  toWei,
  type ThirdwebClient,
} from "thirdweb";
import { privateKeyToAccount } from "thirdweb/wallets";
import { mintTo, transfer } from "thirdweb/extensions/erc20";
import { generatePrivateKey, privateKeyToAddress } from "viem/accounts";

const THIRDWEB_SECRET_KEY = process.env.THIRDWEB_SECRET_KEY;
const HOURS_TOKEN_CONTRACT_ADDRESS = process.env.HOURS_TOKEN_CONTRACT_ADDRESS;
const MINTER_PRIVATE_KEY = process.env.HOURS_MINTER_PRIVATE_KEY;

/** How much testnet MON to drip into a brand-new member wallet so it can pay its own gas later. */
const GAS_DRIP_MON = process.env.HOURS_GAS_DRIP_MON ?? "0.02";

/** Monad Testnet — see https://thirdweb.com/monad-testnet. */
const MONAD_TESTNET_CHAIN_ID = 10143;

const EXPLORER_TX_BASE_URL =
  process.env.MONAD_EXPLORER_TX_BASE_URL ?? "https://monad-testnet.socialscan.io/tx/";

export const isBlockchainEnabled = Boolean(
  THIRDWEB_SECRET_KEY && HOURS_TOKEN_CONTRACT_ADDRESS && MINTER_PRIVATE_KEY,
);

let cachedClient: ThirdwebClient | null = null;

function getClient(): ThirdwebClient {
  if (!THIRDWEB_SECRET_KEY) {
    throw new Error("THIRDWEB_SECRET_KEY is not configured");
  }
  if (!cachedClient) {
    cachedClient = createThirdwebClient({ secretKey: THIRDWEB_SECRET_KEY });
  }
  return cachedClient;
}

const monadTestnet = defineChain(MONAD_TESTNET_CHAIN_ID);

function getTokenContract() {
  if (!HOURS_TOKEN_CONTRACT_ADDRESS) {
    throw new Error("HOURS_TOKEN_CONTRACT_ADDRESS is not configured");
  }
  return getContract({
    client: getClient(),
    chain: monadTestnet,
    address: HOURS_TOKEN_CONTRACT_ADDRESS,
  });
}

/** The admin/minter account. It must hold MINTER_ROLE on the deployed Hours contract. */
function getMinterAccount() {
  if (!MINTER_PRIVATE_KEY) {
    throw new Error("HOURS_MINTER_PRIVATE_KEY is not configured");
  }
  return privateKeyToAccount({ client: getClient(), privateKey: MINTER_PRIVATE_KEY });
}

/**
 * Generates a brand-new wallet for a member — the "invisible wallet" from
 * PRD section 7. Callers store `address` on the profile (public) and
 * `privateKey` in `wallet_private_key` (server-side only).
 */
export function createMemberWallet(): { address: string; privateKey: string } {
  const privateKey = generatePrivateKey();
  const address = privateKeyToAddress(privateKey);
  return { address, privateKey };
}

export function getExplorerTxUrl(txHash: string): string {
  return `${EXPLORER_TX_BASE_URL}${txHash}`;
}

/**
 * Drips a little native MON into a brand-new wallet (see the module
 * comment on why) so it can pay gas for its own transfers later. Signed
 * by the admin/minter account — the new wallet's owner never does
 * anything for this to happen.
 */
export async function dripGasToNewWallet(toAddress: string): Promise<void> {
  const minter = getMinterAccount();
  const gasDrip = prepareTransaction({
    client: getClient(),
    chain: monadTestnet,
    to: toAddress,
    value: toWei(GAS_DRIP_MON),
  });
  await sendTransaction({ transaction: gasDrip, account: minter });
}

/** Mints Hours on-chain to a wallet. Signed by the admin/minter account, which must hold MINTER_ROLE. */
export async function mintHours(toAddress: string, hours: number): Promise<void> {
  const minter = getMinterAccount();
  const mint = mintTo({ contract: getTokenContract(), to: toAddress, amount: hours });
  await sendTransaction({ transaction: mint, account: minter });
}

/**
 * Called once, right after a new member's wallet is created: drips gas
 * into it, then mints the welcome Hours grant on-chain.
 */
export async function fundNewMemberWallet(toAddress: string, welcomeHours: number): Promise<void> {
  await dripGasToNewWallet(toAddress);
  if (welcomeHours > 0) {
    await mintHours(toAddress, welcomeHours);
  }
}

/**
 * Transfers Hours on-chain from one member's wallet to another's, signed
 * by the sender's own key — a genuine peer-to-peer ERC-20 transfer that
 * mirrors the corresponding row in the `transactions` table.
 */
export async function transferHoursOnChain(
  fromPrivateKey: string,
  toAddress: string,
  hours: number,
): Promise<string> {
  const senderAccount = privateKeyToAccount({ client: getClient(), privateKey: fromPrivateKey });
  const transaction = transfer({ contract: getTokenContract(), to: toAddress, amount: hours });
  const { transactionHash } = await sendTransaction({ transaction, account: senderAccount });
  return transactionHash;
}
