# WholeHearted Village — Build Spec for Claude Code
### Engineering PRD · lean/free prototype · React + SQLite + custom API · Monad (thirdweb now → direct later)

> **Reality check (actual current stack):** React/TypeScript frontend · **SQLite** database with a **custom API layer + JWT auth** (not Supabase) · on-chain layer present via **thirdweb**, feature-flagged **off**. The intended future direction is a direct Foundry/viem stack (no thirdweb), but that swap is **deferred** — do not change it now. Where this doc says "Supabase," read "SQLite via the API layer."

> **How to use this doc:** This is the source of truth. Reconcile anything already scaffolded to this spec. Build in the numbered **phases** below, in order. After each phase: run the app, verify the acceptance criteria, and commit. Ask before introducing any new paid service, hosted platform, or large dependency — this project is unfunded and must stay free to run while prototyping.

---

## 1. What we're building (plain)

**WholeHearted Village** — a members' community platform (members are called **citizens**) where conscious, heart-centred people find each other and take care of each other through what they bring: gifts, talents, and time.

Core citizen loop: **Find your people → give what you can → receive what you need → be rewarded for your contribution.**

The reward for contributing is concrete: you **bank Hours** (a time-credit you can spend), you can be **paid in money**, you build **standing** (visible contribution, no star ratings), and you earn **access** (events, content, perks later).

**Two rails, side by side — not competing with money:**
- **Time rail:** Hours. 1 hour of help = 1 credit. Everyone's hour is equal.
- **Money rail:** citizens may pay each other in money. When an exchange becomes a formal agreement, the platform generates the **smart contract** — a promoted, paid feature (the platform takes a small cut).

Everything is **backed and banked on the blockchain — because trust needs somewhere to live.** (On-chain is Phase 8; until then the database is the source of truth.)

---

## 2. Non-negotiable principles

1. **Keep it free to run.** Prototype on free/open-source tools and free tiers only. No Thirdweb, no paid platforms. Flag any cost before adding it.
2. **Crypto is invisible in the UI.** Never show the words "crypto," "wallet," "blockchain," or "token" to citizens. They see a balance of **Hours**.
3. **Database is the source of truth for now.** On-chain mirrors it later; don't block features on the chain.
4. **On-chain: currently thirdweb (off); direct is the future goal.** The intended end-state is Foundry + viem/wagmi + MetaMask on Monad (no third-party platform), but the swap is **deferred** — leave the existing thirdweb layer as-is for now.
5. **Build in phases, commit per phase, keep it running at every step.** No big-bang.
6. **Warm and human.** Plain, grounded language in the product. Active voice. No jargon.

---

## 3. Tech stack (assumed baseline — keep what's already chosen if it differs)

- **Frontend:** React + TypeScript + Tailwind CSS. (Vite or Next.js — keep whichever is already scaffolded.)
- **Backend/DB/Auth:** **SQLite** + a **custom API layer with JWT auth** (this is what's actually built — not Supabase). Auth rules are enforced in the API/service layer, not database RLS.
- **On-chain (Phase 8):** Solidity contract via **Foundry**; app↔chain via **wagmi + viem** + **MetaMask**; **Monad testnet** for dev (RPC/chainId/faucet from `docs.monad.xyz`, not hardcoded).
- **Hosting (later):** any free-tier static host (e.g. Vercel/Netlify free). Decide at launch, not now.

State assumptions at the top of the README and adjust if the repo already differs.

---

## 4. Suggested repo structure

```
/src
  /components      # reusable UI (Card, LensTag, HoursBadge, Button, Modal)
  /features
    /auth
    /directory
    /profile
    /exchange      # send/receive Hours, transactions
    /connect
    /membership
  /lib             # supabase client, viem/wagmi config (phase 8), helpers
  /pages | /routes
  /styles          # tailwind config + design tokens
/contracts         # Foundry project (phase 8): Hours.sol, tests, deploy script
/supabase          # schema.sql, migrations, seed.sql
```

---

## 5. Data model (SQLite, via the API layer)

**profiles** (a citizen)
- `id` uuid (= auth.users id), `name` text, `avatar_url` text null, `bio` text
- `primary_lens` text — one of `People | Planet | Prosperity | Purpose`
- `thread_lenses` text[] — up to 2
- `location` text null, `reach` text default `'local'` (`local | global`)
- `hours_balance` int default `3` — 3-Hour welcome grant
- `wallet_address` text null — Phase 8
- `membership_type` text null (`money | service`) — see Phase 7
- `created_at` timestamptz default now()

**offers** — `id`, `profile_id` fk, `text`, `kind` (`offer | seek`)

**connections** — `id`, `from_profile` fk, `to_profile` fk, `note`, `status` (`pending | accepted | declined`), `created_at`

**transactions** — the Hours ledger — `id`, `from_profile` fk, `to_profile` fk, `hours` int, `note` null, `kind` default `'hours'` (`hours | donation`), `created_at`

**agreements** (money/formal exchanges — Phase 7 stub) — `id`, `party_a` fk, `party_b` fk, `a_provides` text, `b_provides` text, `money_amount` numeric null, `status` (`draft | signed | complete`), `fee` numeric null, `onchain_tx` text null, `created_at`

Enforce in app + RLS: a citizen can't send more Hours than `hours_balance`; on a `hours` transaction, atomically decrement sender and increment recipient.

---

## 6. Design tokens (from the WHM rebrand board — use these exactly)

**Colors**
- Muted Rose `#BC8B8E` — primary accent
- Soft Cream `#F7E3A7` — warm highlight / background wash
- Teal Green `#497F7B` — secondary accent
- Pale Blush `#E0D9D4` — surface / card
- Deep Charcoal `#2B3A3B` — text / ink

**Lens colors** (tags/filters — derive tints from the above or): People = Muted Rose, Planet = Teal Green, Prosperity = Soft Cream (deepen for contrast), Purpose = a muted plum consistent with the palette.

**Type**
- Headings: **Playfair Display**
- Body/UI: **Open Sans**

**Feel:** liberation, devotion, clarity, wholeness, courage, resonance, exploration, sacred expression. Flat, warm, grounded. No gradients, no heavy shadows.

---

## 7. Build phases (do in order; verify + commit each)

**Phase 0 — Setup**
Scaffold/confirm stack, SQLite + API layer, Tailwind + design tokens, base layout, fonts.
✅ App runs; a themed home route renders with correct colors/fonts.

**Phase 1 — Auth + schema**
Email/password auth via the API (JWT); create all tables; API/service layer enforces access rules.
✅ A user can sign up/in; a `profiles` row is created; the API prevents reading others' private fields.

**Phase 2 — Onboarding / create profile**
Multi-step, one question per screen, Explorer/plain voice ("What gift do you bring to the Village?"): name, photo, bio, primary lens + up to 2 threads, offers, seeks, location, reach. On finish set `hours_balance = 3`.
✅ New citizen completes onboarding and lands with a 3-Hour balance.

**Phase 3 — Directory (home)**
Grid of citizen cards (avatar, name, primary lens tag + threads, top offer, Hours contributed). Filters: four lenses, offer/seek toggle, local/global; text search.
✅ Citizens are browsable and filter/search works against the API/SQLite.

**Phase 4 — Citizen profile**
Full lenses, bio, offers/seeks, standing (Hours given/received/contributed — no stars), Connect + Send Hours buttons.
✅ Profile renders real data; buttons open the right flows.

**Phase 5 — Exchange: Send Hours (core)**
Modal: amount (default 1), optional note, confirm → insert `transactions` row + atomic balance update. Guard against overspend. Show success + new balances. Include "donate to community pot" option.
✅ Sending N Hours moves the balance correctly for both parties; overspend is blocked; history updates.

**Phase 6 — Connect**
Connect request with note → `connections` row (pending); recipient accepts/declines; accepted connections can transact.
✅ Full request → accept → transact path works.

**Phase 7 — Membership + money + agreements (stub)**
Membership page: **pay what you can (from $20)** OR **give ~2 service hours** — save `membership_type`. Money rail visible/promoted: on a profile, "Pay in money" and "Create an agreement" → an **Agreement** draft form (`a_provides`, `b_provides`, optional `money_amount`), saved as `draft`. (Real payments + on-chain contract come later; this captures the flow and the fee field.)
✅ A citizen can choose membership; an agreement draft can be created and viewed.

**Phase 8 — On-chain (Monad) — the ONE real chain moment**
Foundry `Hours` ERC-20 in `/contracts`; deploy to **Monad testnet** (RPC/chainId/faucet from docs.monad.xyz). wagmi + viem + MetaMask. Mint the 3 welcome Hours on join; mirror each Hours `transaction` as an on-chain transfer; add `wallet_address`; link tx to Monad explorer. **Do not** add embedded/social wallets yet (that's post-funding; MetaMask is fine for now).
✅ A Send Hours action produces a real, verifiable transfer on Monad testnet, and the app reflects it.

**Phase 9 — Polish**
Seed data (~8 citizens across lenses incl. Ann=People/breathwork and Leo=Prosperity/web design), empty states, mobile pass, warmth/copy pass.
✅ App feels alive and demo-ready end to end.

---

## 8. Seed + demo path (must work)
Ann (People, breathwork, seeking a website, 3 Hours) filters Directory by **Prosperity** → finds Leo (web design) → opens profile → **Connect** → **Send 2 Hours** → Ann 3→1, Leo 3→5, both histories update. In Phase 8 the send also confirms on Monad.

---

## 9. Testing & verification
- Unit-test the Hours balance logic (send, overspend guard, donation).
- After each phase, manually run the demo path; fix before moving on.
- Phase 8: verify a transfer on the Monad testnet explorer.
- Keep a short CHANGELOG or commit messages per phase.

---

## 10. Out of scope now (roadmap — do NOT build yet)
- **Stories content room** on-platform (video/written feed with action buttons) — a couple months out; stories run on social and link into the Village for now.
- **Embedded/social-login wallets** for non-crypto citizens — post-funding; MetaMask for now.
- **Real fiat payments** and the full on-chain **Agreement Builder** service — later revenue module (fee logic already stubbed in `agreements`).
- Events, governance, multi-Village.

---

## 11. Env / secrets (use a .env, never commit)
`JWT_SECRET` (API auth), SQLite lives as a local file (no connection URL needed for dev), (Phase 8 / when going direct) `MONAD_TESTNET_RPC`, `HOURS_CONTRACT_ADDRESS`; deployer key handled by a Foundry keystore — never in the repo.

---

*Build the citizen loop first (Phases 1–6). It's a real, usable community app with the database as source of truth. The chain (Phase 8) is one clean, honest moment on top — not a prerequisite for anything else.*
