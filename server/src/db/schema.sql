-- WholeHearted Village — SQLite schema.
--
-- This is a local stand-in for the Supabase/Postgres schema described in
-- PRD section 4. Table and column names match the PRD exactly. All
-- `CREATE TABLE` statements are idempotent so this file can be re-run
-- safely every time the server starts.

-- Minimal auth store. Real Supabase auth is a whole separate service;
-- here it's just enough to sign up / log in with email + password.
CREATE TABLE IF NOT EXISTS auth_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY REFERENCES auth_users(id),
  name TEXT NOT NULL,
  -- A member has at most one of avatar_url (a linked photo) or avatar_preset
  -- (one of a handful of curated emoji avatars) — the client always sends
  -- both together so only one is ever set. Neither set falls back to
  -- initials (see client/src/components/ui/Avatar.tsx).
  avatar_url TEXT,
  avatar_preset TEXT CHECK (avatar_preset IS NULL OR avatar_preset IN ('sprout', 'sun', 'butterfly', 'wave', 'star')),
  -- What brought this member here, and what they're hoping to give or find (PRD 5.1's bio step, repurposed).
  intention TEXT NOT NULL DEFAULT '',
  primary_lens TEXT NOT NULL CHECK (primary_lens IN ('People', 'Planet', 'Prosperity', 'Purpose')),
  -- JSON-encoded array of up to 2 secondary lenses, e.g. '["Planet","Purpose"]'.
  thread_lenses TEXT NOT NULL DEFAULT '[]',
  -- JSON-encoded array of up to 5 values (see ALL_VALUES in domain.ts), e.g.
  -- '["Healing","Connection"]'. Named core_values (not `values`) to avoid
  -- colliding with the SQL keyword.
  core_values TEXT NOT NULL DEFAULT '[]',
  location TEXT,
  -- 'both' means open to either — a member can be local for some offers and global for others.
  reach TEXT NOT NULL DEFAULT 'local' CHECK (reach IN ('local', 'global', 'both')),
  -- Optional links a member can add to their profile. All nullable —
  -- nothing here is required to join or use the Village.
  website_url TEXT,
  instagram_handle TEXT,
  youtube_channel TEXT,
  whatsapp_phone TEXT,
  -- Every new member starts with the 3-Hour welcome grant (PRD section 5.1, step 6).
  hours_balance INTEGER NOT NULL DEFAULT 3,
  membership_contribution TEXT CHECK (membership_contribution IN ('money', 'service_hours')),
  -- [PHASE 2] The member's own on-chain wallet (PRD section 7). Public — safe to
  -- return from the API. Populated only when the blockchain integration is enabled.
  wallet_address TEXT,
  -- [PHASE 2] The wallet's private key, so the server can sign transfers on this
  -- member's behalf ("invisible wallet"). SERVER-SIDE ONLY — must never be
  -- selected into an API response. See blockchain.service.ts.
  wallet_private_key TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS offers (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES profiles(id),
  text TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('offer', 'seek')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS connections (
  id TEXT PRIMARY KEY,
  from_profile TEXT NOT NULL REFERENCES profiles(id),
  to_profile TEXT NOT NULL REFERENCES profiles(id),
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- The Hours ledger. Balances on `profiles.hours_balance` are derived by
-- applying each row here; see transaction.service.ts for how a transfer
-- updates both sides atomically.
CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  from_profile TEXT NOT NULL REFERENCES profiles(id),
  to_profile TEXT NOT NULL REFERENCES profiles(id),
  hours INTEGER NOT NULL CHECK (hours > 0),
  note TEXT,
  -- [PHASE 2] The on-chain transaction hash, if this transfer was mirrored on
  -- Monad (see blockchain.service.ts). Null when the blockchain integration
  -- is disabled or the on-chain mirror failed — the DB row is still the
  -- source of truth for the balance either way.
  tx_hash TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Text-only feedback (deliberately no star/numeric score — see the "no star
-- ratings" note on ReputationStats.tsx) left by the member who sent Hours
-- for a transaction (the one who was helped) about the member who received
-- them (the one who helped). UNIQUE on transaction_id means at most one
-- comment per exchange, and there's no comment without a real transaction.
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  transaction_id TEXT NOT NULL UNIQUE REFERENCES transactions(id),
  author_profile TEXT NOT NULL REFERENCES profiles(id),
  subject_profile TEXT NOT NULL REFERENCES profiles(id),
  text TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- The Village Board on the Directory homepage: platform announcements,
-- events, and organization call-outs. Seed-only for now — there's no
-- admin role or authoring UI yet, so these come from seed.ts the same
-- way demo members do (see the note there).
CREATE TABLE IF NOT EXISTS board_posts (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('announcement', 'event', 'org_callout')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  -- Event-only.
  event_date TEXT,
  location TEXT,
  -- Org callout-only — just a display name for now, since there's no
  -- separate Organization entity in the data model.
  org_name TEXT,
  link_url TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Phase 7 (PRD section 4/7): a formal exchange between two members —
-- bigger than a simple Hours send (time, in-kind, or money). A proposes,
-- B accepts (signs) or declines; once fulfilled either party marks it
-- complete. No fee computation or payment processing yet — `fee` and
-- `onchain_tx` are reserved columns, set to null until that's built.
CREATE TABLE IF NOT EXISTS agreements (
  id TEXT PRIMARY KEY,
  party_a TEXT NOT NULL REFERENCES profiles(id),
  party_b TEXT NOT NULL REFERENCES profiles(id),
  a_provides TEXT NOT NULL,
  b_provides TEXT NOT NULL,
  money_amount REAL,
  term TEXT,
  status TEXT NOT NULL DEFAULT 'proposed' CHECK (status IN ('proposed', 'signed', 'declined', 'complete')),
  fee REAL,
  onchain_tx TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_offers_profile ON offers(profile_id);
CREATE INDEX IF NOT EXISTS idx_agreements_party_a ON agreements(party_a);
CREATE INDEX IF NOT EXISTS idx_agreements_party_b ON agreements(party_b);
CREATE INDEX IF NOT EXISTS idx_board_posts_kind ON board_posts(kind);
CREATE INDEX IF NOT EXISTS idx_comments_subject_profile ON comments(subject_profile);
CREATE INDEX IF NOT EXISTS idx_connections_from_profile ON connections(from_profile);
CREATE INDEX IF NOT EXISTS idx_connections_to_profile ON connections(to_profile);
CREATE INDEX IF NOT EXISTS idx_transactions_from_profile ON transactions(from_profile);
CREATE INDEX IF NOT EXISTS idx_transactions_to_profile ON transactions(to_profile);
