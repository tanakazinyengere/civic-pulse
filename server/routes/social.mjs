import { all, one, run, newId } from '../db.mjs';
import { asString, HttpError } from '../http.mjs';
import { requireAdmin, requireUser } from '../router.mjs';

export function register(router) {
  /* ---------------------------------- follows --------------------------------- */

  router.get('/api/follows', async (ctx) => {
    const followerId = asString(ctx.query.get('followerId')).trim();
    const followingId = asString(ctx.query.get('followingId')).trim();
    if (!followerId || !followingId) throw new HttpError(400, 'followerId and followingId are required.');

    const row = await one(
      'SELECT id FROM follows WHERE follower_id = ? AND following_id = ?',
      [followerId, followingId]
    );
    return { following: !!row };
  });

  router.post('/api/follows', async (ctx) => {
    const user = requireUser(ctx);
    const followingId = asString(ctx.body?.followingId).trim();
    if (!followingId) throw new HttpError(400, 'followingId is required.');
    if (followingId === user.id) throw new HttpError(400, 'You cannot follow yourself.');

    const target = await one('SELECT id FROM users WHERE id = ?', [followingId]);
    if (!target) throw new HttpError(404, 'That account no longer exists.');

    await run(
      'INSERT OR IGNORE INTO follows (id, follower_id, following_id) VALUES (?, ?, ?)',
      [newId(), user.id, followingId]
    );
    return { following: true };
  });

  router.delete('/api/follows/:followingId', async (ctx) => {
    const user = requireUser(ctx);
    await run('DELETE FROM follows WHERE follower_id = ? AND following_id = ?', [
      user.id,
      ctx.params.followingId,
    ]);
    return { following: false };
  });

  /* --------------------------------- sponsors -------------------------------- */

  router.get('/api/sponsors', async (ctx) => {
    const status = asString(ctx.query.get('status')).trim();
    if (status) {
      const rows = await all(
        'SELECT * FROM sponsors WHERE status = ? ORDER BY created_at DESC',
        [status]
      );
      return { sponsors: rows };
    }

    // Without a status the caller is asking for the moderation queue.
    requireAdmin(ctx);
    const rows = await all('SELECT * FROM sponsors ORDER BY created_at DESC');
    return { sponsors: rows };
  });

  router.post('/api/sponsors', async (ctx) => {
    const user = requireUser(ctx);
    const body = ctx.body || {};
    const displayName = asString(body.display_name).trim();
    if (!displayName) throw new HttpError(400, 'A display name is required.');

    const existing = await one(
      "SELECT id FROM sponsors WHERE user_id = ? AND status = 'pending'",
      [user.id]
    );
    if (existing) throw new HttpError(409, 'You already have an entry waiting for approval.');

    const id = newId();
    await run(
      `INSERT INTO sponsors (id, user_id, display_name, avatar_url, logo_url, personal_note, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [
        id,
        user.id,
        displayName.slice(0, 120),
        asString(body.avatar_url).trim() || null,
        asString(body.logo_url).trim() || null,
        asString(body.personal_note).trim().slice(0, 280) || null,
      ]
    );

    return { sponsor: await one('SELECT * FROM sponsors WHERE id = ?', [id]) };
  });

  router.patch('/api/sponsors/:id', async (ctx) => {
    requireAdmin(ctx);
    const status = asString(ctx.body?.status).trim();
    if (!['pending', 'live', 'rejected'].includes(status)) {
      throw new HttpError(400, 'status must be pending, live or rejected.');
    }

    const result = await run(
      'UPDATE sponsors SET status = ?, updated_at = ? WHERE id = ?',
      [status, new Date().toISOString(), ctx.params.id]
    );
    if (result.rowsAffected === 0) throw new HttpError(404, 'Sponsor entry not found.');

    return { sponsor: await one('SELECT * FROM sponsors WHERE id = ?', [ctx.params.id]) };
  });

  router.delete('/api/sponsors/:id', async (ctx) => {
    requireAdmin(ctx);
    const result = await run('DELETE FROM sponsors WHERE id = ?', [ctx.params.id]);
    if (result.rowsAffected === 0) throw new HttpError(404, 'Sponsor entry not found.');
    return { ok: true };
  });
}
