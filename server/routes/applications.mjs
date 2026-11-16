import { all, one, run, newId } from '../db.mjs';
import { asString, HttpError } from '../http.mjs';
import { requireAdmin, requireUser } from '../router.mjs';

const mapApplication = (row, events = []) => {
  const base = {
    id: row.id,
    userId: row.user_id,
    applicantName: row.applicant_name,
    applicantEmail: row.applicant_email,
    submittedAt: row.submitted_at,
    status: row.status,
    reviewedAt: row.reviewed_at ?? undefined,
    reviewerNote: row.reviewer_note ?? undefined,
    history: events.map((event) => ({
      id: event.id,
      at: event.created_at,
      action: event.action,
      note: event.note ?? undefined,
      actorId: event.actor_id ?? undefined,
    })),
  };

  if (row.kind === 'partner') {
    return {
      ...base,
      kind: 'partner',
      organisation: row.organisation,
      contactName: row.contact_name,
      role: row.role,
      phone: row.phone,
      city: row.city,
      website: row.website,
      message: row.message,
      packageId: row.package_id,
    };
  }

  return {
    ...base,
    kind: 'ambassador',
    age: row.age,
    city: row.city,
    handle: row.handle,
    why: row.why,
  };
};

async function loadApplications(where = '', args = []) {
  const rows = await all(`SELECT * FROM programme_applications ${where}`, args);
  if (rows.length === 0) return [];

  const placeholders = rows.map(() => '?').join(', ');
  const events = await all(
    `SELECT * FROM programme_application_events
      WHERE application_id IN (${placeholders})
      ORDER BY created_at DESC`,
    rows.map((row) => row.id)
  );

  return rows.map((row) =>
    mapApplication(
      row,
      events.filter((event) => event.application_id === row.id)
    )
  );
}

export function register(router) {
  router.get('/api/applications', async (ctx) => {
    const user = requireUser(ctx);
    const applications = ctx.roles.includes('admin')
      ? await loadApplications('ORDER BY submitted_at DESC')
      : await loadApplications('WHERE user_id = ? ORDER BY submitted_at DESC', [user.id]);
    return { applications };
  });

  router.post('/api/applications', async (ctx) => {
    const user = requireUser(ctx);
    const body = ctx.body || {};
    const kind = body.kind === 'ambassador' ? 'ambassador' : body.kind === 'partner' ? 'partner' : null;
    if (!kind) throw new HttpError(400, 'kind must be partner or ambassador.');

    const existing = await one(
      'SELECT id FROM programme_applications WHERE user_id = ? AND kind = ?',
      [user.id, kind]
    );
    if (existing) throw new HttpError(409, 'You have already applied to this programme.');

    const id = newId();
    await run(
      `INSERT INTO programme_applications (
         id, kind, user_id, applicant_name, applicant_email, status,
         organisation, contact_name, role, phone, city, website, message, package_id,
         age, handle, why
       ) VALUES (?, ?, ?, ?, ?, 'new', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        kind,
        user.id,
        asString(body.applicantName).trim() || user.display_name,
        asString(body.applicantEmail).trim() || user.email,
        asString(body.organisation),
        asString(body.contactName),
        asString(body.role),
        asString(body.phone),
        asString(body.city),
        asString(body.website),
        asString(body.message),
        asString(body.packageId),
        asString(body.age),
        asString(body.handle),
        asString(body.why),
      ]
    );

    await run(
      `INSERT INTO programme_application_events (id, application_id, action, actor_id)
       VALUES (?, ?, 'submitted', ?)`,
      [newId(), id, user.id]
    );

    const [application] = await loadApplications('WHERE id = ?', [id]);
    return { application };
  });

  router.patch('/api/applications/:id', async (ctx) => {
    requireAdmin(ctx);
    const status = asString(ctx.body?.status).trim();
    if (!['approved', 'declined'].includes(status)) {
      throw new HttpError(400, 'status must be approved or declined.');
    }

    const application = await one('SELECT * FROM programme_applications WHERE id = ?', [
      ctx.params.id,
    ]);
    if (!application) throw new HttpError(404, 'Application not found.');

    const note = asString(ctx.body?.note).trim();
    const at = new Date().toISOString();

    await run(
      `UPDATE programme_applications
          SET status = ?, reviewed_at = ?, reviewer_note = ?
        WHERE id = ?`,
      [status, at, note || null, application.id]
    );
    await run(
      `INSERT INTO programme_application_events (id, application_id, action, note, actor_id, created_at)
       VALUES (?, ?, ?, ?, 'admin', ?)`,
      [newId(), application.id, status, note || null, at]
    );

    const [updated] = await loadApplications('WHERE id = ?', [application.id]);
    return { application: updated };
  });
}
