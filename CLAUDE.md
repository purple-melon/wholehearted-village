# CLAUDE.md — WholeHearted Village (project rules, read every session)

## What this is
WholeHearted Village — a members' community app (members are called **citizens**) where people find each other, give and receive help, and exchange **Hours** (a time-credit: 1 hour = 1 credit). Core loop: **find your people → give what you can → receive what you need → be rewarded for your contribution.**

Full spec: **./PRD.md** (that's the source of truth for scope).

## Actual stack (do not "correct" this)
- **Frontend:** React + TypeScript + Tailwind.
- **Backend/DB/Auth:** **SQLite** + a **custom API layer with JWT auth**. NOT Supabase. Access rules live in the API/service layer, not database RLS.
- **On-chain:** present via **thirdweb**, feature-flagged **OFF**. The database is the source of truth.

## Hard rules (do not break without asking)
1. **Don't rename `members` → `citizens` in code.** "Citizens" is user-facing language only; code stays `members` for now. Deferred.
2. **Don't swap thirdweb → Foundry/viem.** Direct Monad is the future goal but the swap is deferred. Leave thirdweb as-is.
3. **Existing working code is the source of truth.** Where PRD and code conflict, keep the code and flag the difference. Reconcile, don't rebuild.
4. **Stay free/lean.** This project is unfunded. Ask before adding any paid service, hosted platform, or large dependency.
5. **Build in phases, commit after each.** Small steps. Keep the app running at every step. Plan first, wait for approval before large changes.
6. **Keep** the Village Board and the Offers Board.

## Product principles
- **Crypto is invisible in the UI.** Never show "crypto," "wallet," "blockchain," or "token" to users. They see a balance of **Hours**.
- **Two rails, not competing with money:** time (Hours, 1hr = 1 credit, everyone's hour equal) and money (citizens may pay; formal deals become Agreements — a paid service). 
- Reputation = contribution (Hours given/received). **No star ratings.**
- Tone in the product: warm, plain, grounded. Active voice. No jargon.

## Design tokens (WHM rebrand)
- Colors: Muted Rose `#BC8B8E` · Soft Cream `#F7E3A7` · Teal Green `#497F7B` · Pale Blush `#E0D9D4` · Deep Charcoal `#2B3A3B`
- Fonts: **Playfair Display** (headings) · **Open Sans** (body)
- Flat, warm, no gradients or heavy shadows.

## Parked / roadmap (not now)
- **Agreements paid fee** — add a platform cut/fee to the Agreement flow (the revenue piece).
- **Membership price** — $11/mo · $111/yr; founding citizens $7/mo · $77/yr locked for life; service-hours path (~2 hrs/mo) and pay-what-you-can floor stay.
- **Where it goes live** — SQLite is local-only and won't persist on Vercel; when ready for a live preview, pick a host that keeps the DB (Railway/Render/Fly) or move to a hosted DB. Undecided.
- **Stories content room** on-platform (video/written feed with action buttons) — a couple months out.
- **Embedded/social-login wallets** for non-crypto citizens — post-funding; MetaMask fine for now.

## How to resume
`cd` into this repo, then `claude --continue` (or `claude -c`) to pick up the last session.
