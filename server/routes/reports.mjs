import { all, one, run, newId } from '../db.mjs';
import { asNumber, asString, HttpError, requireFields } from '../http.mjs';
import { requireUser } from '../router.mjs';

const cleanCategory = (value) => (asString(value).trim() || 'other').slice(0, 40);

export function register(router) {
  router.get('/api/reports', async (ctx) => {
    const city = asString(ctx.query.get('city')).trim();
    const limit = Math.min(Math.max(asNumber(ctx.query.get('limit')) || 100, 1), 300);

    const rows = city
      ? await all(
          `SELECT r.*, u.display_name AS author_display_name, u.avatar_url AS author_avatar_url,
                  u.city AS author_city
             FROM reports r LEFT JOIN users u ON u.id = r.user_id
            WHERE r.city = ? ORDER BY r.created_at DESC LIMIT ?`,
          [city, limit]
        )
      : await all(
          `SELECT r.*, u.display_name AS author_display_name, u.avatar_url AS author_avatar_url,
                  u.city AS author_city
             FROM reports r LEFT JOIN users u ON u.id = r.user_id
            ORDER BY r.created_at DESC LIMIT ?`,
          [limit]
        );

    return { reports: rows };
  });

  router.get('/api/reports/count', async (ctx) => {
    const userId = asString(ctx.query.get('userId')).trim();
    if (!userId) throw new HttpError(400, 'userId is required.');

    const row = await one('SELECT COUNT(*) AS count FROM reports WHERE user_id = ?', [userId]);
    return { count: Number(row?.count ?? 0) };
  });

  router.post('/api/reports', async (ctx) => {
    const user = requireUser(ctx);
    const body = ctx.body || {};
    requireFields(body, ['title', 'description']);

    const lat = asNumber(body.lat);
    const lng = asNumber(body.lng);

    const id = newId();
    await run(
      `INSERT INTO reports (id, user_id, title, description, category, status, location, lat, lng, city, country)
       VALUES (?, ?, ?, ?, ?, 'open', ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        asString(body.title).trim().slice(0, 200),
        asString(body.description),
        cleanCategory(body.category),
        asString(body.location).trim() || null,
        lat,
        lng,
        asString(body.city).trim() || null,
        asString(body.country).trim() || null,
      ]
    );

    return { report: await one('SELECT * FROM reports WHERE id = ?', [id]) };
  });

  // A public, sanitised history. Internal notes and evidence stay inside the
  // officer workspace; citizens only see what changed, when, and who owns it.
  router.get('/api/reports/:id/timeline', async (ctx) => {
    const report = await one('SELECT id FROM reports WHERE id = ?', [ctx.params.id]);
    if (!report) throw new HttpError(404, 'Report not found.');

    const rows = await all(
      `SELECT e.id, e.action, e.to_status, e.created_at,
              u.display_name AS actor_name,
              d.name AS department_name
         FROM report_events e
         LEFT JOIN users u ON u.id = e.actor_id
         LEFT JOIN report_operations o ON o.report_id = e.report_id
         LEFT JOIN departments d ON d.id = o.department_id
        WHERE e.report_id = ?
        ORDER BY e.created_at ASC`,
      [ctx.params.id]
    );

    return {
      events: rows.map((row) => ({
        id: row.id,
        action: row.action,
        toStatus: row.to_status ?? null,
        createdAt: row.created_at,
        actorName: row.actor_name ?? null,
        departmentName: row.department_name ?? null,
      })),
    };
  });

  router.get('/api/reports/:id/comments', async (ctx) => {
    const rows = await all(
      `SELECT c.*, u.display_name AS display_name
         FROM report_comments c
         LEFT JOIN users u ON u.id = c.user_id
        WHERE c.report_id = ?
        ORDER BY c.created_at ASC`,
      [ctx.params.id]
    );
    return { comments: rows };
  });

  router.post('/api/reports/:id/comments', async (ctx) => {
    const user = requireUser(ctx);
    const content = asString(ctx.body?.content).trim();
    if (!content) throw new HttpError(400, 'Write something before posting.');

    const report = await one('SELECT id FROM reports WHERE id = ?', [ctx.params.id]);
    if (!report) throw new HttpError(404, 'Report not found.');

    const id = newId();
    await run(
      'INSERT INTO report_comments (id, report_id, user_id, content) VALUES (?, ?, ?, ?)',
      [id, ctx.params.id, user.id, content.slice(0, 1000)]
    );

    const row = await one(
      `SELECT c.*, u.display_name AS display_name
         FROM report_comments c LEFT JOIN users u ON u.id = c.user_id
        WHERE c.id = ?`,
      [id]
    );
    return { comment: row };
  });

  router.delete('/api/reports/:id/comments/:commentId', async (ctx) => {
    const user = requireUser(ctx);
    const result = await run(
      'DELETE FROM report_comments WHERE id = ? AND report_id = ? AND user_id = ?',
      [ctx.params.commentId, ctx.params.id, user.id]
    );
    if (result.rowsAffected === 0) throw new HttpError(404, 'Comment not found.');
    return { ok: true };
  });
}
