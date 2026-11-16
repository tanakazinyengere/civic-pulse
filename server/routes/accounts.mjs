import { all, one, run, newId } from '../db.mjs';
import {
  createSession,
  createUser,
  destroySession,
  getRoles,
  publicProfile,
  publicUser,
  verifyPassword,
} from '../auth.mjs';
import { asString, HttpError, requireFields } from '../http.mjs';
import { requireAdmin, requireUser } from '../router.mjs';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Very small in-memory brute-force brake. Resets on a successful sign-in. */
const attempts = new Map();
const MAX_ATTEMPTS = 12;
const WINDOW_MS = 15 * 60 * 1000;

const attemptKey = (req, email) =>
  `${req.socket?.remoteAddress || 'unknown'}:${email.toLowerCase()}`;

const tooManyAttempts = (key) => {
  const entry = attempts.get(key);
  if (!entry) return false;
  if (Date.now() - entry.first > WINDOW_MS) {
    attempts.delete(key);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
};

const recordFailure = (key) => {
  const entry = attempts.get(key);
  if (!entry || Date.now() - entry.first > WINDOW_MS) {
    attempts.set(key, { first: Date.now(), count: 1 });
    return;
  }
  entry.count += 1;
};

const sessionPayload = async (row, session) => ({
  token: session.token,
  expiresAt: session.expiresAt,
  user: publicUser(row),
  profile: publicProfile(row),
  roles: await getRoles(row.id),
});

export function register(router) {
  router.post('/api/auth/signup', async (ctx) => {
    const body = ctx.body || {};
    requireFields(body, ['email', 'password']);

    const email = asString(body.email).trim().toLowerCase();
    const password = asString(body.password);
    const displayName = asString(body.displayName).trim();
    const userType = body.userType === 'municipality' ? 'municipality' : 'general';

    if (!EMAIL_PATTERN.test(email)) throw new HttpError(400, 'Enter a valid email address.');
    if (password.length < 8) throw new HttpError(400, 'Password must be at least 8 characters.');
    if (password.length > 200) throw new HttpError(400, 'Password is too long.');

    const existing = await one('SELECT id FROM users WHERE email = ? COLLATE NOCASE', [email]);
    if (existing) throw new HttpError(409, 'An account with that email already exists.');

    const row = await createUser({ email, password, displayName, userType });
    const session = await createSession(row.id);
    return sessionPayload(row, session);
  });

  router.post('/api/auth/signin', async (ctx) => {
    const body = ctx.body || {};
    requireFields(body, ['email', 'password']);

    const email = asString(body.email).trim().toLowerCase();
    const password = asString(body.password);
    const key = attemptKey(ctx.req, email);

    if (tooManyAttempts(key)) {
      throw new HttpError(429, 'Too many attempts. Please wait a few minutes and try again.');
    }

    const row = await one('SELECT * FROM users WHERE email = ? COLLATE NOCASE', [email]);
    const valid = row ? await verifyPassword(password, row.password_hash) : false;

    if (!row || !valid) {
      recordFailure(key);
      throw new HttpError(401, 'Email or password is incorrect.');
    }

    attempts.delete(key);
    const session = await createSession(row.id);
    return sessionPayload(row, session);
  });

  router.post('/api/auth/signout', async (ctx) => {
    await destroySession(ctx.token);
    return { ok: true };
  });

  router.get('/api/auth/me', async (ctx) => {
    const user = requireUser(ctx);
    return {
      user: publicUser(user),
      profile: publicProfile(user),
      roles: ctx.roles,
    };
  });

  router.patch('/api/profile', async (ctx) => {
    const user = requireUser(ctx);
    const body = ctx.body || {};

    const fields = {
      display_name: body.display_name,
      avatar_url: body.avatar_url,
      bio: body.bio,
      city: body.city,
      country: body.country,
      website: body.website,
      linkedin: body.linkedin,
      twitter: body.twitter,
    };

    const updates = Object.entries(fields).filter(([, value]) => typeof value === 'string');
    if (updates.length === 0) throw new HttpError(400, 'Nothing to update.');

    if (fields.display_name !== undefined && !fields.display_name.trim()) {
      throw new HttpError(400, 'Display name cannot be empty.');
    }

    const assignments = updates.map(([column]) => `${column} = ?`).join(', ');
    const values = updates.map(([, value]) => value);

    await run(
      `UPDATE users SET ${assignments}, updated_at = ? WHERE id = ?`,
      [...values, new Date().toISOString(), user.id]
    );

    const row = await one('SELECT * FROM users WHERE id = ?', [user.id]);
    return { profile: publicProfile(row), user: publicUser(row) };
  });

  router.get('/api/profiles', async (ctx) => {
    requireAdmin(ctx);
    const rows = await all('SELECT * FROM users ORDER BY created_at DESC');
    return { profiles: rows.map(publicProfile) };
  });

  router.get('/api/profiles/:userId', async (ctx) => {
    const row = await one('SELECT * FROM users WHERE id = ?', [ctx.params.userId]);
    if (!row) throw new HttpError(404, 'Profile not found.');
    return { profile: publicProfile(row) };
  });

  router.patch('/api/admin/profiles/:userId', async (ctx) => {
    requireAdmin(ctx);
    const body = ctx.body || {};
    if (typeof body.municipality_verified !== 'boolean') {
      throw new HttpError(400, 'municipality_verified must be true or false.');
    }

    const result = await run(
      'UPDATE users SET municipality_verified = ?, updated_at = ? WHERE id = ?',
      [body.municipality_verified ? 1 : 0, new Date().toISOString(), ctx.params.userId]
    );
    if (result.rowsAffected === 0) throw new HttpError(404, 'Profile not found.');

    const row = await one('SELECT * FROM users WHERE id = ?', [ctx.params.userId]);
    return { profile: publicProfile(row) };
  });

  router.post('/api/admin/roles', async (ctx) => {
    requireAdmin(ctx);
    const body = ctx.body || {};
    const userId = asString(body.userId).trim();
    const role = asString(body.role).trim();
    if (!userId || !['admin', 'municipality', 'general'].includes(role)) {
      throw new HttpError(400, 'A user id and a valid role are required.');
    }
    await run('INSERT OR IGNORE INTO user_roles (id, user_id, role) VALUES (?, ?, ?)', [
      newId(),
      userId,
      role,
    ]);
    return { roles: await getRoles(userId) };
  });
}
