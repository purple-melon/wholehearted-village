/**
 * Populates the database with demo members so the app "looks alive"
 * (PRD section 6). Safe to re-run — it wipes existing data first.
 *
 * Every seeded account uses the same password (see DEMO_PASSWORD below)
 * so a reviewer can log in as any member to explore the app.
 *
 * Run with: npm run seed --workspace=server
 */
// Must be the first import — see the same note in src/index.ts.
import "dotenv/config";
import { runMigrations, db } from "./client.js";
import { signUp } from "../services/auth.service.js";
import { createProfile } from "../services/profile.service.js";
import { addOffer } from "../services/offer.service.js";
import { sendHours } from "../services/transaction.service.js";
import { createMemberWallet, dripGasToNewWallet, isBlockchainEnabled } from "../services/blockchain.service.js";
import { generateId } from "../utils/ids.js";
import { COMMUNITY_POT_PROFILE_ID } from "../types/domain.js";
import type { BoardPostKind, Lens, OfferKind, Reach, Value } from "../types/domain.js";

const DEMO_PASSWORD = "village123";

runMigrations();

// Wipe existing data so this script is idempotent during development.
db.exec(`
  DELETE FROM comments;
  DELETE FROM transactions;
  DELETE FROM connections;
  DELETE FROM agreements;
  DELETE FROM offers;
  DELETE FROM board_posts;
  DELETE FROM profiles;
  DELETE FROM auth_users;
`);

// The community pot is a system account, not a real signup — it can
// never log in, but it needs an auth_users row to satisfy the foreign
// key on profiles.id (see schema.sql).
db.prepare("INSERT INTO auth_users (id, email, password_hash) VALUES (?, ?, ?)").run(
  COMMUNITY_POT_PROFILE_ID,
  "community-pot@wholehearted.village",
  "no-login-possible",
);
db.prepare(
  `INSERT INTO profiles (id, name, intention, primary_lens, thread_lenses, reach, hours_balance)
   VALUES (?, ?, ?, ?, ?, ?, 0)`,
).run(
  COMMUNITY_POT_PROFILE_ID,
  "Community Pot",
  "The Village's shared account for donated Hours.",
  "People",
  "[]",
  "local",
);

// [PHASE 2] The pot needs its own wallet too, so on-chain donations to it
// work — but no welcome mint, since it starts at 0 Hours.
if (isBlockchainEnabled) {
  const potWallet = createMemberWallet();
  db.prepare("UPDATE profiles SET wallet_address = ?, wallet_private_key = ? WHERE id = ?").run(
    potWallet.address,
    potWallet.privateKey,
    COMMUNITY_POT_PROFILE_ID,
  );
  await dripGasToNewWallet(potWallet.address);
}

interface SeedMemberSpec {
  email: string;
  name: string;
  intention: string;
  primaryLens: Lens;
  threadLenses: Lens[];
  values: Value[];
  offers: { text: string; kind: OfferKind }[];
  location: string;
  reach: Reach;
  /** Overrides the normal 3-Hour welcome grant, so supporting members can afford the demo transfers below. */
  startingBalance?: number;
}

const memberSpecs: SeedMemberSpec[] = [
  {
    email: "ann@example.com",
    name: "Ann",
    intention: "Breathwork facilitator helping people come home to their bodies.",
    primaryLens: "People",
    threadLenses: ["Purpose"],
    values: ["Healing", "Connection"],
    offers: [
      { text: "Breathwork sessions", kind: "offer" },
      { text: "Help building a website", kind: "seek" },
    ],
    location: "Portland, OR",
    reach: "local",
    // Kept at the default 3-Hour welcome grant — the live Send Hours demo (Ann -> Leo) depends on this.
  },
  {
    email: "maya@example.com",
    name: "Maya",
    intention: "Facilitates deep listening circles for people moving through grief.",
    primaryLens: "People",
    threadLenses: ["Purpose"],
    values: ["Healing", "Connection", "Reciprocity"],
    offers: [
      { text: "Deep listening circles", kind: "offer" },
      { text: "Garden tools", kind: "seek" },
    ],
    location: "Asheville, NC",
    reach: "local",
    startingBalance: 20,
  },
  {
    email: "sofia@example.com",
    name: "Sofia",
    intention: "Permaculture designer turning back yards into food forests.",
    primaryLens: "Planet",
    threadLenses: ["Prosperity"],
    values: ["Regeneration", "Creativity"],
    offers: [
      { text: "Permaculture garden consults", kind: "offer" },
      { text: "Video editing help", kind: "seek" },
    ],
    location: "Taos, NM",
    reach: "local",
    startingBalance: 20,
  },
  {
    email: "kai@example.com",
    name: "Kai",
    intention: "Organizes beach cleanups and teaches composting to neighborhoods.",
    primaryLens: "Planet",
    threadLenses: [],
    values: ["Regeneration", "Service"],
    offers: [
      { text: "Beach cleanup organizing", kind: "offer" },
      { text: "Composting setup", kind: "offer" },
      { text: "Graphic design", kind: "seek" },
    ],
    location: "San Diego, CA",
    reach: "global",
    startingBalance: 20,
  },
  {
    email: "leo@example.com",
    name: "Leo",
    intention: "Web designer who believes small businesses deserve beautiful sites.",
    primaryLens: "Prosperity",
    threadLenses: ["People"],
    values: ["Creativity", "Service", "Sovereignty"],
    offers: [
      { text: "Website design", kind: "offer" },
      { text: "Brand basics", kind: "offer" },
      { text: "Nervous-system regulation", kind: "seek" },
    ],
    location: "Portland, OR",
    reach: "local",
    // Kept at the default 3-Hour welcome grant — see the transaction history below for
    // how Leo reaches "40 Hours contributed" while still landing back on a balance of 3.
  },
  {
    email: "priya@example.com",
    name: "Priya",
    intention: "Bookkeeper for small businesses and mutual aid projects.",
    primaryLens: "Prosperity",
    threadLenses: [],
    values: ["Reciprocity", "Service", "Truth"],
    offers: [
      { text: "Bookkeeping for small business", kind: "offer" },
      { text: "Childcare swap", kind: "seek" },
    ],
    location: "Austin, TX",
    reach: "local",
    startingBalance: 20,
  },
  {
    email: "theo@example.com",
    name: "Theo",
    intention: "Life coach for people in career transitions.",
    primaryLens: "Purpose",
    threadLenses: ["People"],
    values: ["Growth", "Courage"],
    offers: [
      { text: "Life coaching session", kind: "offer" },
      { text: "Home repair help", kind: "seek" },
    ],
    location: "Denver, CO",
    reach: "local",
    startingBalance: 20,
  },
  {
    email: "nadia@example.com",
    name: "Nadia",
    intention: "Designs ceremony and ritual for life's thresholds.",
    primaryLens: "Purpose",
    threadLenses: ["Planet"],
    values: ["Sovereignty", "Play", "Healing"],
    offers: [
      { text: "Ceremony & ritual design", kind: "offer" },
      { text: "Tarot reading", kind: "offer" },
      { text: "Moving help", kind: "seek" },
    ],
    location: "Santa Fe, NM",
    reach: "global",
    startingBalance: 20,
  },
];

const profileIdByName = new Map<string, string>();

for (const spec of memberSpecs) {
  const { id } = signUp(spec.email, DEMO_PASSWORD);
  await createProfile({
    id,
    name: spec.name,
    avatar_url: null,
    intention: spec.intention,
    primary_lens: spec.primaryLens,
    thread_lenses: spec.threadLenses,
    values: spec.values,
    location: spec.location,
    reach: spec.reach,
  });
  for (const offer of spec.offers) {
    addOffer(id, offer.text, offer.kind);
  }
  if (spec.startingBalance !== undefined) {
    db.prepare("UPDATE profiles SET hours_balance = ? WHERE id = ?").run(
      spec.startingBalance,
      id,
    );
  }
  profileIdByName.set(spec.name, id);
}

/**
 * Gives Leo a believable history: six other members pay him for web
 * design/branding work (he *receives* those Hours — see the "receiving
 * Hours = being helped/paid" rule in transaction.service.ts), which is
 * what "Hours contributed" counts. He then spends an equal amount on his
 * own support (nervous-system regulation, coaching, etc.), landing back
 * on a balance of 3 — matching the PRD's demo card exactly.
 */
const leoId = profileIdByName.get("Leo")!;

const paymentsToLeo: Array<[name: string, hours: number, note: string]> = [
  ["Maya", 8, "Website design for my listening-circle page"],
  ["Sofia", 6, "Brand basics for the garden consult business"],
  ["Kai", 9, "Website design for the cleanup crew"],
  ["Priya", 5, "Brand basics for the bookkeeping site"],
  ["Theo", 7, "Website design for coaching practice"],
  ["Nadia", 5, "Brand basics for ceremony business"],
];
for (const [name, hours, note] of paymentsToLeo) {
  await sendHours(profileIdByName.get(name)!, leoId, hours, note);
}

const paymentsFromLeo: Array<[name: string, hours: number, note: string]> = [
  ["Maya", 5, "Nervous-system regulation session"],
  ["Sofia", 8, "Nervous-system regulation package"],
  ["Kai", 6, "Nervous-system regulation session"],
  ["Priya", 9, "Nervous-system regulation package"],
  ["Theo", 5, "Coaching session in exchange"],
  ["Nadia", 7, "Ceremony support session"],
];
for (const [name, hours, note] of paymentsFromLeo) {
  await sendHours(leoId, profileIdByName.get(name)!, hours, note);
}

/**
 * The Village Board on the Directory homepage (announcements/events/org
 * call-outs). No admin role or authoring UI exists yet, so this is the
 * only place these come from — see the note on board_posts in schema.sql.
 */
function daysFromNow(days: number): string {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
}

interface BoardPostSpec {
  kind: BoardPostKind;
  title: string;
  body: string;
  event_date?: string;
  location?: string;
  org_name?: string;
  link_url?: string;
}

const boardPostSpecs: BoardPostSpec[] = [
  {
    kind: "announcement",
    title: "Welcome to the redesigned Directory",
    body: "You can now browse every offer and request village-wide from the Offers Board, and leave feedback after an Hours exchange.",
  },
  {
    kind: "event",
    title: "Village Potluck & Skill Share",
    body: "Bring a dish and a 10-minute skill to teach — casual, all lenses welcome.",
    event_date: daysFromNow(14),
    location: "Portland, OR",
  },
  {
    kind: "org_callout",
    title: "Volunteers needed for a community garden build",
    body: "Looking for a weekend crew to help build raised beds for a new neighborhood plot.",
    org_name: "Regenerate Collective",
  },
];

for (const post of boardPostSpecs) {
  db.prepare(
    `INSERT INTO board_posts (id, kind, title, body, event_date, location, org_name, link_url)
     VALUES (@id, @kind, @title, @body, @event_date, @location, @org_name, @link_url)`,
  ).run({
    id: generateId(),
    kind: post.kind,
    title: post.title,
    body: post.body,
    event_date: post.event_date ?? null,
    location: post.location ?? null,
    org_name: post.org_name ?? null,
    link_url: post.link_url ?? null,
  });
}

console.log(`Seeded ${memberSpecs.length} members. Log in with any *@example.com address and password "${DEMO_PASSWORD}".`);
