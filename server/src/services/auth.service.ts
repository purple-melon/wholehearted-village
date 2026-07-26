import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db/client.js";
import { generateId } from "../utils/ids.js";
import { ValidationError } from "../utils/errors.js";

/**
 * Secret used to sign session tokens. In a real deployment this must come
 * from the environment; the fallback here only exists so the app runs
 * out of the box for local review/demo purposes.
 */
const JWT_SECRET = process.env.JWT_SECRET ?? "dev-only-secret-do-not-use-in-production";
const TOKEN_TTL = "30d";

const BCRYPT_SALT_ROUNDS = 10;

interface AuthUserRow {
  id: string;
  email: string;
  password_hash: string;
}

/**
 * Creates a new auth account. Mirrors Supabase's email/password sign-up
 * (PRD section 2) but backed by our own `auth_users` table instead of a
 * hosted auth service.
 *
 * Returns the new account's id, which is also used as the profile id
 * (see Profile.id in domain.ts).
 */
export function signUp(email: string, password: string): { id: string } {
  const existing = db.prepare("SELECT id FROM auth_users WHERE email = ?").get(email);
  if (existing) {
    throw new ValidationError("An account with that email already exists");
  }

  const id = generateId();
  const passwordHash = bcrypt.hashSync(password, BCRYPT_SALT_ROUNDS);

  db.prepare("INSERT INTO auth_users (id, email, password_hash) VALUES (?, ?, ?)").run(
    id,
    email,
    passwordHash,
  );

  return { id };
}

/** Verifies email/password credentials and returns the account id if they match. */
export function verifyCredentials(email: string, password: string): { id: string } | null {
  const user = db
    .prepare("SELECT id, email, password_hash FROM auth_users WHERE email = ?")
    .get(email) as AuthUserRow | undefined;

  if (!user) return null;

  const passwordMatches = bcrypt.compareSync(password, user.password_hash);
  return passwordMatches ? { id: user.id } : null;
}

/** Issues a signed session token for a given account id. */
export function issueSessionToken(accountId: string): string {
  return jwt.sign({ sub: accountId }, JWT_SECRET, { expiresIn: TOKEN_TTL });
}

/** Verifies a session token and returns the account id it was issued for, or null if invalid. */
export function verifySessionToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string };
    return payload.sub;
  } catch {
    return null;
  }
}

/**
 * Whether an account id still has a row in auth_users. A signed token can
 * outlive its account (e.g. a dev database reseed, or an admin deleting
 * the account) — checking this lets requireAuth reject those tokens
 * cleanly with 401 instead of the request crashing later wherever it
 * first touches a table with a foreign key to profiles(id).
 */
export function accountExists(accountId: string): boolean {
  return Boolean(db.prepare("SELECT 1 FROM auth_users WHERE id = ?").get(accountId));
}
