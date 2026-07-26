# WholeHearted Village

A community app where heart-centred people find each other by their gifts and
exchange help using **Hours** (1 hour of help = 1 credit). Built from
`WholeHearted_Village_Lovable_PRD.md`.

This is a hand-coded, full-stack implementation of that spec rather than a
Lovable/Supabase build: a local Express + SQLite backend standing in for
Supabase, with the exact same table/column names from the PRD so a future
migration to real Supabase is close to a drop-in swap. The database is
always the source of truth for balances; the Monad/thirdweb integration
described in PRD section 7 is layered on top as an optional, feature-flagged
mirror (see "Going on-chain" below) rather than a replacement.

## Project layout

```
server/   Express + TypeScript + SQLite (better-sqlite3) API
client/   React + TypeScript + Tailwind v4 (Vite) frontend
```

Both are npm workspaces under the root `package.json`.

### Server (`server/`)

- `src/db/schema.sql` — table definitions, matching PRD section 4 field-for-field.
- `src/db/seed.ts` — demo data: 8 members across the four lenses, including
  the Ann/Leo story from PRD section 6.
- `src/services/*` — business logic (one file per concern). `transaction.service.ts`
  is the Hours ledger: the atomic transfer + balance guard is the one place
  correctness really matters.
- `src/routes/*` — thin Express routers; validation lives at the edge (zod),
  everything else is delegated to services.
- `tests/` — Vitest unit tests for the ledger (transfers, guards, reputation math).

### Client (`client/`)

- `src/context/AuthContext.tsx` — the whole app's auth/session state machine
  (signed out / mid-onboarding / signed in).
- `src/pages/*` — one file per screen from PRD section 5.
- `src/components/onboarding/*` — the multi-step onboarding wizard, one
  component per step.
- `src/components/modals/*` — Connect and Send Hours (the two side-effecting
  actions), plus Edit profile.
- `src/api/*` — typed fetch wrappers, one per resource.

## Running it

```bash
npm install        # installs both workspaces
npm run seed        # populates server/data/wholehearted.sqlite with demo members
npm run dev          # runs the API (port 4000) and the client (port 5173) together
```

Then open http://localhost:5173.

Every seeded member logs in with their `@example.com` address and the
password `village123` (e.g. `ann@example.com` / `village123`, `leo@example.com`
/ `village123`). Or sign up as a brand-new member to go through the full
onboarding wizard.

### Tests

```bash
npm test   # runs the server's Vitest suite (the Hours ledger logic)
```

### Demo flow (PRD section 6)

Log in as Ann, filter the Directory by **Prosperity**, open Leo's profile,
tap **Connect**, then **Send Hours** (2). Ann's balance goes 3 → 1, Leo's
goes 3 → 5, and the transaction shows up in both members' "My Village"
history.

## Deploying

The client (`client/`) and server (`server/`) deploy separately — the
server is a persistent Express process with a SQLite file, which doesn't
fit a serverless platform like Vercel; the client is a static Vite build
that does.

**Client → Vercel:**
1. In Vercel, "Import Git Repository" and select this repo.
2. Set the project's **Root Directory** to `client`.
3. Framework preset should auto-detect as Vite (build command
   `npm run build`, output directory `dist`). `client/vercel.json` adds the
   SPA rewrite so deep links (e.g. `/directory`, `/member/:id`) don't 404
   on refresh.
4. Add an environment variable **`VITE_API_BASE_URL`** set to wherever you
   deploy the server (step below) — e.g.
   `https://wholehearted-village-api.up.railway.app`. See the comment in
   `client/src/api/client.ts` for why this is needed.

**Server → Railway / Render / Fly (any host that runs a long-lived Node process):**
1. Point it at this repo with **Root Directory** `server`, build command
   `npm run build`, start command `npm start`.
2. Set the env vars from `server/.env.example` — at minimum `JWT_SECRET`
   (a real random value in production); add the three `THIRDWEB_*` /
   `HOURS_*` vars too if you want the on-chain mirror live in production.
3. Make sure whatever you deploy to has a writable persistent disk for
   `server/data/wholehearted.sqlite` — some serverless-ish hosts reset the
   filesystem between deploys, which would wipe the database.
4. Run `npm run seed` once against the deployed server (or trigger it as a
   one-off command in the host's dashboard) to populate demo members.

## Going on-chain (PRD section 7)

`server/src/services/blockchain.service.ts` mirrors Hours onto a real
ERC-20 token on **Monad Testnet** (chain id 10143), via the
[thirdweb](https://thirdweb.com) SDK. It's entirely feature-flagged: with
no config, the app behaves exactly as described above (DB-only). Once the
three required env vars in `server/.env` are set, two things change:

- **Onboarding**: a brand-new wallet (address + private key) is generated
  server-side for the member, a small amount of testnet MON is dripped
  into it (so it can pay its own gas later), and the 3-Hour welcome grant
  is minted to it on-chain.
- **Send Hours**: the transfer is mirrored as a real ERC-20 `transfer`,
  signed by the *sender's own* wallet (not an admin-mediated move) — the
  resulting transaction hash is stored and a "Verified on Monad ↗" link
  appears in the Send Hours success screen and in "My Village" history.

The database write always happens first and is never rolled back if the
on-chain step fails — see the comments in `transaction.service.ts` and
`profile.service.ts` for exactly where that boundary is.

**"Invisible wallets"**: each member's private key is generated and stored
server-side (`profiles.wallet_private_key`, a column the API never
returns — see `mapRowToProfile` in `profile.service.ts`). A real embedded-wallet
product sponsors gas via a paymaster so users never need native tokens;
building that is out of scope here, so instead each new wallet gets a
one-time MON drip alongside its welcome Hours. That keeps every transfer a
genuine, individually-signed on-chain transaction rather than a simulation.

### Required setup (one-time, by a human)

1. Create a free account at [thirdweb.com](https://thirdweb.com) and grab a
   **Client ID** and **Secret Key** from Settings → API Keys.
2. In the thirdweb dashboard, deploy the prebuilt **Token** (ERC-20)
   contract: name it "Hours", choose **Monad Testnet** as the chain, and
   deploy with your own wallet (you'll need a little testnet MON for gas —
   thirdweb's dashboard links to a faucet).
3. Copy the deployed contract's address.
4. Under that contract's **Permissions** tab, grant `MINTER_ROLE` to the
   burner address printed when this project's minter wallet was generated
   (see `server/.env`'s comment for that address), and send that same
   address a little testnet MON so it can pay gas for mints and gas-drips.
5. Fill in `server/.env`: `THIRDWEB_SECRET_KEY` and
   `HOURS_TOKEN_CONTRACT_ADDRESS` (the minter private key is already
   populated). Restart the server and re-run `npm run seed`.

Never paste a private key for a wallet holding anything of real value into
this project or into chat with an AI assistant — the minter key here is a
disposable burner generated solely for this demo.

## Notes for review

- No crypto/wallet/blockchain language appears anywhere in the UI — members
  only ever see "Hours," per the PRD's explicit requirement. The one
  exception is the "Verified on Monad ↗" link that appears once the
  on-chain integration is enabled, which names Monad by design (it's the
  "show it's real" proof for reviewers) without using the words crypto,
  wallet, blockchain, or token. `wallet_address` is present in the API's
  Profile response but is deliberately not part of the client's `Profile`
  type or shown anywhere (see the comment in `client/src/types/domain.ts`).
- `hours_contributed` in the reputation stats counts Hours *received* (i.e.
  service you performed for others) plus pot donations — see the comment in
  `server/src/services/transaction.service.ts` for the reasoning; it's easy
  to mix up with `hours_given`.
- The 3-Hour welcome grant is a column default in `schema.sql`, not
  something the app code assigns — so it's guaranteed even if a profile is
  created some other way.
