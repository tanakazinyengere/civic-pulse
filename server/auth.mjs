import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { all, one, run, newId } from './db.mjs';

const scryptAsync = promisify(scrypt);

const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 };
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

/**
 * Passwords are stored as `scrypt$N$r$p$salt$hash`. The plaintext password is
 * never written to the database, logs, or the repository.
 */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = await scryptAsync(password, salt, SCRYPT.keylen, {
    N: SCRYPT.N,
    r: SCRYPT.r,
    p: SCRYPT.p,
    maxmem: 64 * 1024 * 1024,
  });
  return [
    'scrypt',
    SCRYPT.N,
    SCRYPT.r,
    SCRYPT.p,
    salt.toString('base64url'),
    derived.toString('base64url'),
  ].join('$');
}

export async function verifyPassword(password, stored) {
  if (typeof stored !== 'string' || !stored.startsWith('scrypt$')) return false;
  const [, n, r, p, saltB64, hashB64] = stored.split('$');
  if (!saltB64 || !hashB64) return false;

  const expected = Buffer.from(hashB64, 'base64url');
  const derived = await scryptAsync(password, Buffer.from(saltB64, 'base64url'), expected.length, {
    N: Number(n),
    r: Number(r),
    p: Number(p),
    maxmem: 64 * 1024 * 1024,
  });
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

const hashToken = (token) => createHash('sha256').update(token).digest('hex');

export async function createSession(userId) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  await run('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)', [
    hashToken(token),
    userId,
    expiresAt,
  ]);
  return { token, expiresAt };
}

export async function destroySession(token) {
  if (!token) return;
  await run('DELETE FROM sessions WHERE token_hash = ?', [hashToken(token)]);
}

export async function readSessionUser(token) {
  if (!token) return null;
  const row = await one(
    `SELECT u.* FROM sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > ?`,
    [hashToken(token), new Date().toISOString()]
  );
  return row ?? null;
}

export const bearerToken = (req) => {
  const header = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  return match ? match[1].trim() : null;
};

export async function getRoles(userId) {
  const rows = await all('SELECT role FROM user_roles WHERE user_id = ?', [userId]);
  return rows.map((row) => row.role);
}

/** The Supabase-shaped user object the React app already understands. */
export const publicUser = (row) => ({
  id: row.id,
  email: row.email,
  aud: 'authenticated',
  role: 'authenticated',
  email_confirmed_at: row.created_at,
  confirmed_at: row.created_at,
  last_sign_in_at: row.updated_at,
  app_metadata: { provider: 'email', providers: ['email'] },
  user_metadata: {
    display_name: row.display_name,
    user_type: row.user_type,
  },
  identities: [],
  created_at: row.created_at,
  updated_at: row.updated_at,
});

/** The profile row shape consumed across the app (snake_case columns). */
export const publicProfile = (row) => ({
  id: row.id,
  user_id: row.id,
  display_name: row.display_name,
  avatar_url: row.avatar_url,
  bio: row.bio ?? '',
  user_type: row.user_type,
  city: row.city,
  country: row.country,
  website: row.website ?? '',
  linkedin: row.linkedin ?? '',
  twitter: row.twitter ?? '',
  points: row.points ?? 0,
  level: row.level ?? 1,
  is_premium: !!row.is_premium,
  is_supporter: !!row.is_supporter,
  municipality_verified: !!row.municipality_verified,
  created_at: row.created_at,
  updated_at: row.updated_at,
});

/** Create a user, profile defaults and roles in one transaction-like batch. */
export async function createUser({ email, password, displayName, userType = 'general' }) {
  const id = newId();
  const normalizedEmail = email.trim().toLowerCase();
  const name = (displayName || normalizedEmail.split('@')[0] || 'Resident').trim();
  const passwordHash = await hashPassword(password);

  await run(
    `INSERT INTO users (id, email, password_hash, display_name, user_type)
     VALUES (?, ?, ?, ?, ?)`,
    [id, normalizedEmail, passwordHash, name, userType === 'municipality' ? 'municipality' : 'general']
  );

  await run('INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, ?)', [newId(), id, 'general']);
  if (userType === 'municipality') {
    await run('INSERT INTO user_roles (id, user_id, role) VALUES (?, ?, ?)', [
      newId(),
      id,
      'municipality',
    ]);
  }

  return one('SELECT * FROM users WHERE id = ?', [id]);
}
