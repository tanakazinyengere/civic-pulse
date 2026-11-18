import { all, one, run, newId } from '../db.mjs';
import { asString, HttpError, requireFields } from '../http.mjs';
import { requireAdmin, requireUser } from '../router.mjs';

const INTERNAL_STATUSES = [
  'submitted',
  'awaiting_review',
  'verified',
  'assigned',
  'scheduled',
  'in_progress',
  'awaiting_inspection',
  'resolved_pending_confirmation',
  'confirmed_resolved',
  'rejected',
  'duplicate',
  'disputed',
  'archived',
];

const MEMBERSHIP_ROLES = [
  'institutional_admin',
  'supervisor',
  'officer',
  'field_officer',
  'analyst',
];

// Internal states never replace the three public states citizens already know.
const PUBLIC_STATUS = {
  submitted: 'open',
  awaiting_review: 'open',
  verified: 'open',
  assigned: 'open',
  scheduled: 'in-progress',
  in_progress: 'in-progress',
  awaiting_inspection: 'in-progress',
  resolved_pending_confirmation: 'in-progress',
  confirmed_resolved: 'resolved',
  rejected: 'open',
  duplicate: 'open',
  disputed: 'open',
  archived: 'open',
};

const ACTIVE_QUEUE = ['submitted', 'awaiting_review'];
const WORK_QUEUE = [
  'scheduled',
  'in_progress',
  'awaiting_inspection',
  'resolved_pending_confirmation',
];
const CLOSED_QUEUE = ['confirmed_resolved', 'rejected', 'duplicate', 'archived'];

const slugify = (value) =>
  String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'institution';

const isoOrNull = (value) => {
  const text = asString(value).trim();
  if (!text) return null;
  const time = Date.parse(text);
  if (Number.isNaN(time)) throw new HttpError(400, 'That date could not be read.');
  return new Date(time).toISOString();
};

const mapApplication = (row) => ({
  id: row.id,
  userId: row.user_id,
  applicantName: row.applicant_name ?? '',
  applicantEmail: row.applicant_email ?? '',
  institutionName: row.institution_name,
  department: row.department,
  position: row.position,
  jurisdiction: row.jurisdiction,
  institutionalEmail: row.institutional_email,
  authorization: row.authorization,
  contact: row.contact,
  status: row.status,
  reviewerNote: row.reviewer_note ?? undefined,
  reviewedAt: row.reviewed_at ?? undefined,
  submittedAt: row.submitted_at,
});

const mapMembership = (row) => ({
  id: row.id,
  userId: row.user_id,
  institutionId: row.institution_id,
  institutionName: row.institution_name ?? '',
  institutionCity: row.institution_city ?? '',
  departmentId: row.department_id,
  departmentName: row.department_name ?? '',
  role: row.role,
  status: row.status,
});

const mapReport = (row) => {
  const internalStatus = row.internal_status ?? 'submitted';
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    status: row.status,
    publicStatus: row.status,
    internalStatus,
    location: row.location,
    lat: row.lat,
    lng: row.lng,
    city: row.city,
    country: row.country,
    authorName: row.author_display_name || 'Community member',
    authorId: row.user_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    institutionId: row.institution_id ?? null,
    institutionName: row.institution_name ?? null,
    departmentId: row.department_id ?? null,
    departmentName: row.department_name ?? null,
    officerId: row.officer_id ?? null,
    officerName: row.officer_name ?? null,
    scheduledFor: row.scheduled_for ?? null,
    operationNote: row.operation_note ?? '',
    operationUpdatedAt: row.operation_updated_at ?? null,
  };
};

const mapEvent = (row) => ({
  id: row.id,
  action: row.action,
  fromStatus: row.from_status ?? null,
  toStatus: row.to_status ?? null,
  note: row.note ?? '',
  evidenceUrl: row.evidence_url ?? null,
  actorId: row.actor_id ?? null,
  actorName: row.actor_name ?? null,
  createdAt: row.created_at,
});

async function ensureInstitution(name) {
  const clean = asString(name).trim().slice(0, 120);
  if (!clean) throw new HttpError(400, 'Institution name is required.');

  const base = slugify(clean);
  let handle = base;
  for (let attempt = 2; attempt < 40; attempt += 1) {
    const existing = await one('SELECT * FROM institutions WHERE handle = ?', [handle]);
    if (existing) {
      if (existing.name.toLowerCase() === clean.toLowerCase()) return existing;
      handle = `${base}-${attempt}`;
      continue;
    }
    break;
  }

  const id = newId();
  await run('INSERT INTO institutions (id, name, handle) VALUES (?, ?, ?)', [id, clean, handle]);
  return one('SELECT * FROM institutions WHERE id = ?', [id]);
}

async function ensureDepartment(institutionId, name) {
  const clean = asString(name).trim().slice(0, 120);
  if (!clean) return null;

  const existing = await one(
    'SELECT * FROM departments WHERE institution_id = ? AND name = ?',
    [institutionId, clean]
  );
  if (existing) return existing;

  const id = newId();
  await run('INSERT INTO departments (id, institution_id, name) VALUES (?, ?, ?)', [
    id,
    institutionId,
    clean,
  ]);
  return one('SELECT * FROM departments WHERE id = ?', [id]);
}

async function loadMemberships(userId) {
  return all(
    `SELECT m.*, i.name AS institution_name, i.city AS institution_city,
            d.name AS department_name
       FROM officer_memberships m
       JOIN institutions i ON i.id = m.institution_id
       LEFT JOIN departments d ON d.id = m.department_id
      WHERE m.user_id = ? AND m.status = 'active'
      ORDER BY m.created_at DESC`,
    [userId]
  );
}

async function officerContext(ctx, institutionId = '') {
  const user = requireUser(ctx);
  const admin = ctx.roles.includes('admin');
  const memberships = await loadMemberships(user.id);

  if (!admin && memberships.length === 0) {
    throw new HttpError(403, 'Institutional access is required for this workspace.');
  }

  if (institutionId) {
    if (admin) {
      const institution = await one('SELECT * FROM institutions WHERE id = ?', [institutionId]);
      if (!institution) throw new HttpError(404, 'Institution not found.');
      return { user, admin, memberships, institution };
    }
    const membership = memberships.find((row) => row.institution_id === institutionId);
    if (!membership) throw new HttpError(403, 'You do not have access to that institution.');
    return { user, admin, memberships, institution: membership };
  }

  return {
    user,
    admin,
    memberships,
    institution: memberships[0] ?? null,
  };
}

function scopeClause(ctx, memberships) {
  if (ctx.roles.includes('admin')) return { sql: '1 = 1', args: [] };

  const institutionIds = [...new Set(memberships.map((row) => row.institution_id))];
  const cities = [
    ...new Set(memberships.map((row) => row.institution_city).filter((city) => !!city)),
  ];

  const parts = [];
  const args = [];
  if (institutionIds.length > 0) {
    parts.push(`o.institution_id IN (${institutionIds.map(() => '?').join(', ')})`);
    args.push(...institutionIds);
  }
  if (cities.length > 0) {
    parts.push(
      `(o.report_id IS NULL AND r.city IN (${cities.map(() => '?').join(', ')}))`
    );
    args.push(...cities);
  }

  return { sql: parts.length > 0 ? `(${parts.join(' OR ')})` : '1 = 0', args };
}

async function loadScopedReports(ctx, memberships, limit = 300) {
  const scope = scopeClause(ctx, memberships);
  const rows = await all(
    `SELECT r.*, u.display_name AS author_display_name,
            o.internal_status, o.institution_id, o.department_id, o.officer_id,
            o.scheduled_for, o.note AS operation_note, o.updated_at AS operation_updated_at,
            i.name AS institution_name, d.name AS department_name,
            officer.display_name AS officer_name
       FROM reports r
       LEFT JOIN users u ON u.id = r.user_id
       LEFT JOIN report_operations o ON o.report_id = r.id
       LEFT JOIN institutions i ON i.id = o.institution_id
       LEFT JOIN departments d ON d.id = o.department_id
       LEFT JOIN users officer ON officer.id = o.officer_id
      WHERE ${scope.sql}
      ORDER BY r.created_at DESC
      LIMIT ?`,
    [...scope.args, limit]
  );
  return rows.map(mapReport);
}

async function loadReportDetail(ctx, memberships, reportId) {
  const scope = scopeClause(ctx, memberships);
  const row = await one(
    `SELECT r.*, u.display_name AS author_display_name,
            o.internal_status, o.institution_id, o.department_id, o.officer_id,
            o.scheduled_for, o.note AS operation_note, o.updated_at AS operation_updated_at,
            i.name AS institution_name, d.name AS department_name,
            officer.display_name AS officer_name
       FROM reports r
       LEFT JOIN users u ON u.id = r.user_id
       LEFT JOIN report_operations o ON o.report_id = r.id
       LEFT JOIN institutions i ON i.id = o.institution_id
       LEFT JOIN departments d ON d.id = o.department_id
       LEFT JOIN users officer ON officer.id = o.officer_id
      WHERE r.id = ? AND ${scope.sql}`,
    [reportId, ...scope.args]
  );
  if (!row) throw new HttpError(404, 'Report not found in your workspace.');

  const events = await all(
    `SELECT e.*, u.display_name AS actor_name
       FROM report_events e
       LEFT JOIN users u ON u.id = e.actor_id
      WHERE e.report_id = ?
      ORDER BY e.created_at DESC`,
    [reportId]
  );

  return { report: mapReport(row), events: events.map(mapEvent) };
}

async function syncPublicStatus(reportId, internalStatus) {
  const publicStatus = PUBLIC_STATUS[internalStatus] ?? 'open';
  await run(
    `UPDATE reports SET status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
      WHERE id = ?`,
    [publicStatus, reportId]
  );
}

async function writeEvent({ reportId, actorId, action, fromStatus, toStatus, note, evidenceUrl }) {
  await run(
    `INSERT INTO report_events (id, report_id, actor_id, action, from_status, to_status, note, evidence_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      newId(),
      reportId,
      actorId ?? null,
      action,
      fromStatus ?? null,
      toStatus ?? null,
      note || null,
      evidenceUrl || null,
    ]
  );
}

async function upsertOperation(reportId, fields) {
  await run(
    `INSERT INTO report_operations (
       report_id, internal_status, institution_id, department_id, officer_id,
       scheduled_for, note, updated_by
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (report_id) DO UPDATE SET
       internal_status = excluded.internal_status,
       institution_id = COALESCE(excluded.institution_id, report_operations.institution_id),
       department_id = COALESCE(excluded.department_id, report_operations.department_id),
       officer_id = COALESCE(excluded.officer_id, report_operations.officer_id),
       scheduled_for = COALESCE(excluded.scheduled_for, report_operations.scheduled_for),
       note = CASE WHEN excluded.note <> '' THEN excluded.note ELSE report_operations.note END,
       updated_by = excluded.updated_by,
       updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`,
    [
      reportId,
      fields.internalStatus,
      fields.institutionId ?? null,
      fields.departmentId ?? null,
      fields.officerId ?? null,
      fields.scheduledFor ?? null,
      fields.note ?? '',
      fields.updatedBy ?? null,
    ]
  );
}

async function currentOperation(reportId) {
  return one('SELECT * FROM report_operations WHERE report_id = ?', [reportId]);
}

export function register(router) {
  router.post('/api/officer-applications', async (ctx) => {
    const user = requireUser(ctx);
    const body = ctx.body || {};
    requireFields(body, ['institutionName', 'department', 'position']);

    const existing = await one(
      `SELECT id FROM officer_applications
        WHERE user_id = ? AND status IN ('pending', 'approved')`,
      [user.id]
    );
    if (existing) {
      throw new HttpError(409, 'You already have an institutional application in progress.');
    }

    const id = newId();
    await run(
      `INSERT INTO officer_applications (
         id, user_id, institution_name, department, position, jurisdiction,
         institutional_email, authorization, contact
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        user.id,
        asString(body.institutionName).trim().slice(0, 120),
        asString(body.department).trim().slice(0, 120),
        asString(body.position).trim().slice(0, 120),
        asString(body.jurisdiction).trim().slice(0, 160),
        asString(body.institutionalEmail).trim().slice(0, 160),
        asString(body.authorization).trim().slice(0, 1000),
        asString(body.contact).trim().slice(0, 160),
      ]
    );

    const row = await one(
      `SELECT a.*, u.display_name AS applicant_name, u.email AS applicant_email
         FROM officer_applications a
         LEFT JOIN users u ON u.id = a.user_id
        WHERE a.id = ?`,
      [id]
    );
    return { application: mapApplication(row) };
  });

  router.get('/api/officer-applications', async (ctx) => {
    const user = requireUser(ctx);
    const admin = ctx.roles.includes('admin');
    const rows = admin
      ? await all(
          `SELECT a.*, u.display_name AS applicant_name, u.email AS applicant_email
             FROM officer_applications a
             LEFT JOIN users u ON u.id = a.user_id
            ORDER BY a.submitted_at DESC`
        )
      : await all(
          `SELECT a.*, u.display_name AS applicant_name, u.email AS applicant_email
             FROM officer_applications a
             LEFT JOIN users u ON u.id = a.user_id
            WHERE a.user_id = ?
            ORDER BY a.submitted_at DESC`,
          [user.id]
        );
    return { applications: rows.map(mapApplication) };
  });

  router.patch('/api/officer-applications/:id', async (ctx) => {
    const admin = requireAdmin(ctx);
    const status = asString(ctx.body?.status).trim();
    if (!['approved', 'declined'].includes(status)) {
      throw new HttpError(400, 'status must be approved or declined.');
    }

    const application = await one('SELECT * FROM officer_applications WHERE id = ?', [
      ctx.params.id,
    ]);
    if (!application) throw new HttpError(404, 'Application not found.');

    const role = MEMBERSHIP_ROLES.includes(asString(ctx.body?.role))
      ? asString(ctx.body?.role)
      : 'officer';
    const note = asString(ctx.body?.note).trim();
    const at = new Date().toISOString();

    await run(
      `UPDATE officer_applications
          SET status = ?, reviewed_at = ?, reviewer_note = ?
        WHERE id = ?`,
      [status, at, note || null, application.id]
    );

    if (status === 'approved') {
      const institution = await ensureInstitution(application.institution_name);
      const department = await ensureDepartment(institution.id, application.department);

      const membership = await one(
        'SELECT id FROM officer_memberships WHERE user_id = ? AND institution_id = ?',
        [application.user_id, institution.id]
      );
      if (!membership) {
        await run(
          `INSERT INTO officer_memberships (id, user_id, institution_id, department_id, role, status)
           VALUES (?, ?, ?, ?, ?, 'active')`,
          [newId(), application.user_id, institution.id, department?.id ?? null, role]
        );
      } else {
        await run(
          `UPDATE officer_memberships
              SET department_id = COALESCE(?, department_id), role = ?, status = 'active'
            WHERE id = ?`,
          [department?.id ?? null, role, membership.id]
        );
      }

      await run(
        `INSERT OR IGNORE INTO user_roles (id, user_id, role) VALUES (?, ?, 'municipality')`,
        [newId(), application.user_id]
      );
    }

    const row = await one(
      `SELECT a.*, u.display_name AS applicant_name, u.email AS applicant_email
         FROM officer_applications a
         LEFT JOIN users u ON u.id = a.user_id
        WHERE a.id = ?`,
      [application.id]
    );
    void admin;
    return { application: mapApplication(row) };
  });

  router.get('/api/officer/workspace', async (ctx) => {
    const { user, admin, memberships } = await officerContext(ctx);
    const reports = await loadScopedReports(ctx, memberships);
    const counts = {
      awaitingReview: 0,
      assigned: 0,
      inProgress: 0,
      awaitingInspection: 0,
      completed: 0,
      overdue: 0,
    };
    const now = Date.now();

    for (const report of reports) {
      if (ACTIVE_QUEUE.includes(report.internalStatus)) counts.awaitingReview += 1;
      if (report.internalStatus === 'assigned') counts.assigned += 1;
      if (WORK_QUEUE.includes(report.internalStatus)) counts.inProgress += 1;
      if (report.internalStatus === 'awaiting_inspection') counts.awaitingInspection += 1;
      if (report.internalStatus === 'confirmed_resolved') counts.completed += 1;
      if (
        report.scheduledFor &&
        Date.parse(report.scheduledFor) < now &&
        !CLOSED_QUEUE.includes(report.internalStatus)
      ) {
        counts.overdue += 1;
      }
    }

    const institutionIds = [...new Set(memberships.map((row) => row.institution_id))];
    const departments = admin
      ? await all(
          `SELECT d.*, i.name AS institution_name
             FROM departments d
             JOIN institutions i ON i.id = d.institution_id
            ORDER BY i.name, d.name`
        )
      : institutionIds.length === 0
        ? []
        : await all(
            `SELECT d.*, i.name AS institution_name
               FROM departments d
               JOIN institutions i ON i.id = d.institution_id
              WHERE d.institution_id IN (${institutionIds.map(() => '?').join(', ')})
              ORDER BY i.name, d.name`,
            institutionIds
          );

    return {
      userId: user.id,
      isAdmin: admin,
      memberships: memberships.map(mapMembership),
      departments: departments.map((row) => ({
        id: row.id,
        institutionId: row.institution_id,
        institutionName: row.institution_name,
        name: row.name,
      })),
      counts,
      reports: reports.slice(0, 60),
    };
  });

  router.get('/api/officer/insights', async (ctx) => {
    const { memberships } = await officerContext(ctx);
    const reports = await loadScopedReports(ctx, memberships, 500);
    const ids = reports.map((report) => report.id);
    const events =
      ids.length === 0
        ? []
        : await all(
            `SELECT report_id, to_status, created_at
               FROM report_events
              WHERE report_id IN (${ids.map(() => '?').join(', ')})
                AND to_status IS NOT NULL`,
            ids
          );

    const eventsByReport = new Map();
    for (const event of events) {
      const list = eventsByReport.get(event.report_id) ?? [];
      list.push(event);
      eventsByReport.set(event.report_id, list);
    }

    const now = Date.now();
    const closed = (status) => CLOSED_QUEUE.includes(status);
    const median = (values) => {
      if (values.length === 0) return null;
      const sorted = [...values].sort((a, b) => a - b);
      const middle = Math.floor(sorted.length / 2);
      return sorted.length % 2 === 0
        ? (sorted[middle - 1] + sorted[middle]) / 2
        : sorted[middle];
    };
    const hoursBetween = (from, to) => {
      const start = Date.parse(from);
      const end = Date.parse(to);
      if (Number.isNaN(start) || Number.isNaN(end) || end < start) return null;
      return (end - start) / 3600000;
    };

    const categories = new Map();
    const hotspots = new Map();
    const departments = new Map();
    const resolutionHours = [];
    const responseHours = [];
    let open = 0;
    let inProgress = 0;
    let resolved = 0;
    let overdue = 0;
    let unassigned = 0;

    for (const report of reports) {
      const isClosed = closed(report.internalStatus);
      if (report.internalStatus === 'confirmed_resolved') resolved += 1;
      else if (WORK_QUEUE.includes(report.internalStatus)) inProgress += 1;
      else if (!isClosed) open += 1;
      if (
        report.scheduledFor &&
        Date.parse(report.scheduledFor) < now &&
        !isClosed
      ) {
        overdue += 1;
      }
      if (!report.departmentId && !isClosed) unassigned += 1;

      const categoryKey = report.category || 'other';
      const category = categories.get(categoryKey) ?? {
        category: categoryKey,
        total: 0,
        open: 0,
        resolved: 0,
      };
      category.total += 1;
      if (report.internalStatus === 'confirmed_resolved') category.resolved += 1;
      else if (!isClosed) category.open += 1;
      categories.set(categoryKey, category);

      const place = (report.location || report.city || 'Unknown area').trim();
      const city = (report.city || 'Unknown city').trim();
      const hotspotKey = `${city}|||${place}`;
      const hotspot = hotspots.get(hotspotKey) ?? {
        city,
        location: place,
        total: 0,
        open: 0,
        resolved: 0,
        lastReportedAt: report.createdAt,
      };
      hotspot.total += 1;
      if (report.internalStatus === 'confirmed_resolved') hotspot.resolved += 1;
      else if (!isClosed) hotspot.open += 1;
      if (Date.parse(report.createdAt) > Date.parse(hotspot.lastReportedAt)) {
        hotspot.lastReportedAt = report.createdAt;
      }
      hotspots.set(hotspotKey, hotspot);

      const departmentKey = report.departmentName || 'Unassigned';
      const department = departments.get(departmentKey) ?? {
        department: departmentKey,
        total: 0,
        open: 0,
        overdue: 0,
      };
      department.total += 1;
      if (!isClosed) department.open += 1;
      if (report.scheduledFor && Date.parse(report.scheduledFor) < now && !isClosed) {
        department.overdue += 1;
      }
      departments.set(departmentKey, department);

      for (const event of eventsByReport.get(report.id) ?? []) {
        if (event.to_status === 'assigned') {
          const hours = hoursBetween(report.createdAt, event.created_at);
          if (hours !== null) responseHours.push(hours);
          break;
        }
      }
      for (const event of eventsByReport.get(report.id) ?? []) {
        if (event.to_status === 'confirmed_resolved') {
          const hours = hoursBetween(report.createdAt, event.created_at);
          if (hours !== null) resolutionHours.push(hours);
          break;
        }
      }
    }

    // Eight complete weeks ending with the current one, so the trend reads
    // left-to-right without a half-empty final column.
    const weekStart = (value) => {
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return null;
      const day = (date.getUTCDay() + 6) % 7;
      date.setUTCDate(date.getUTCDate() - day);
      date.setUTCHours(0, 0, 0, 0);
      return date;
    };
    const trend = [];
    const currentWeek = weekStart(new Date().toISOString());
    for (let index = 7; index >= 0; index -= 1) {
      const start = new Date(currentWeek);
      start.setUTCDate(start.getUTCDate() - index * 7);
      trend.push({
        week: start.toISOString().slice(0, 10),
        created: 0,
        resolved: 0,
      });
    }
    const trendIndex = new Map(trend.map((point, index) => [point.week, index]));
    for (const report of reports) {
      const start = weekStart(report.createdAt);
      if (start && trendIndex.has(start.toISOString().slice(0, 10))) {
        trend[trendIndex.get(start.toISOString().slice(0, 10))].created += 1;
      }
    }
    for (const event of events) {
      if (event.to_status !== 'confirmed_resolved') continue;
      const start = weekStart(event.created_at);
      if (start && trendIndex.has(start.toISOString().slice(0, 10))) {
        trend[trendIndex.get(start.toISOString().slice(0, 10))].resolved += 1;
      }
    }

    return {
      totals: {
        total: reports.length,
        open,
        inProgress,
        resolved,
        overdue,
        unassigned,
      },
      resolution: {
        medianHours: median(resolutionHours),
        medianFirstResponseHours: median(responseHours),
        resolvedCount: resolutionHours.length,
      },
      categories: [...categories.values()].sort((a, b) => b.total - a.total),
      hotspots: [...hotspots.values()].sort((a, b) => b.total - a.total).slice(0, 8),
      departments: [...departments.values()].sort((a, b) => b.open - a.open),
      trend,
    };
  });

  router.get('/api/officer/reports', async (ctx) => {
    const { memberships } = await officerContext(ctx);
    const queue = asString(ctx.query.get('queue')).trim();
    const reports = await loadScopedReports(ctx, memberships);
    const now = Date.now();

    const filtered = reports.filter((report) => {
      if (!queue || queue === 'all') return true;
      if (queue === 'awaiting') return ACTIVE_QUEUE.includes(report.internalStatus);
      if (queue === 'assigned') return report.internalStatus === 'assigned';
      if (queue === 'in_progress') return WORK_QUEUE.includes(report.internalStatus);
      if (queue === 'inspection') return report.internalStatus === 'awaiting_inspection';
      if (queue === 'completed') return report.internalStatus === 'confirmed_resolved';
      if (queue === 'overdue') {
        return (
          !!report.scheduledFor &&
          Date.parse(report.scheduledFor) < now &&
          !CLOSED_QUEUE.includes(report.internalStatus)
        );
      }
      return true;
    });

    return { reports: filtered };
  });

  router.get('/api/officer/reports/:id', async (ctx) => {
    const { memberships } = await officerContext(ctx);
    return loadReportDetail(ctx, memberships, ctx.params.id);
  });

  router.post('/api/officer/reports/:id/assign', async (ctx) => {
    const { user, admin, memberships } = await officerContext(ctx);
    const body = ctx.body || {};
    const departmentId = asString(body.departmentId).trim();
    if (!departmentId) throw new HttpError(400, 'Choose a department to assign this report to.');

    const department = await one('SELECT * FROM departments WHERE id = ?', [departmentId]);
    if (!department) throw new HttpError(404, 'Department not found.');

    if (!admin && !memberships.some((row) => row.institution_id === department.institution_id)) {
      throw new HttpError(403, 'That department belongs to another institution.');
    }

    const officerId = asString(body.officerId).trim() || null;
    if (officerId) {
      const officer = await one(
        `SELECT id FROM officer_memberships
          WHERE user_id = ? AND institution_id = ? AND status = 'active'`,
        [officerId, department.institution_id]
      );
      if (!officer) throw new HttpError(400, 'That officer is not active in this institution.');
    }

    const report = await one('SELECT * FROM reports WHERE id = ?', [ctx.params.id]);
    if (!report) throw new HttpError(404, 'Report not found.');

    const before = await currentOperation(report.id);
    const note = asString(body.note).trim();

    await upsertOperation(report.id, {
      internalStatus: 'assigned',
      institutionId: department.institution_id,
      departmentId: department.id,
      officerId,
      note,
      updatedBy: user.id,
    });
    await syncPublicStatus(report.id, 'assigned');
    await writeEvent({
      reportId: report.id,
      actorId: user.id,
      action: 'assigned',
      fromStatus: before?.internal_status ?? 'submitted',
      toStatus: 'assigned',
      note,
    });

    return loadReportDetail(ctx, memberships, report.id);
  });

  router.post('/api/officer/reports/:id/status', async (ctx) => {
    const { user, admin, memberships } = await officerContext(ctx);
    const body = ctx.body || {};
    const status = asString(body.status).trim();
    if (!INTERNAL_STATUSES.includes(status)) {
      throw new HttpError(400, 'Choose a valid operational status.');
    }

    const report = await one('SELECT * FROM reports WHERE id = ?', [ctx.params.id]);
    if (!report) throw new HttpError(404, 'Report not found.');

    const before = await currentOperation(report.id);
    if (!admin) {
      const allowed =
        before &&
        memberships.some((row) => row.institution_id === before.institution_id);
      if (!allowed) {
        throw new HttpError(
          403,
          'Assign this report to your institution before changing its status.'
        );
      }
    }

    const note = asString(body.note).trim();
    const evidenceUrl = asString(body.evidenceUrl).trim();
    const scheduledFor = isoOrNull(body.scheduledFor);

    await upsertOperation(report.id, {
      internalStatus: status,
      institutionId: before?.institution_id ?? null,
      departmentId: before?.department_id ?? null,
      officerId: before?.officer_id ?? user.id,
      scheduledFor,
      note,
      updatedBy: user.id,
    });
    await syncPublicStatus(report.id, status);
    await writeEvent({
      reportId: report.id,
      actorId: user.id,
      action: 'status_changed',
      fromStatus: before?.internal_status ?? 'submitted',
      toStatus: status,
      note,
      evidenceUrl,
    });

    return loadReportDetail(ctx, memberships, report.id);
  });

  router.get('/api/officer/departments', async (ctx) => {
    const { admin, memberships } = await officerContext(ctx);
    const institutionIds = [...new Set(memberships.map((row) => row.institution_id))];

    const rows = admin
      ? await all(
          `SELECT d.*, i.name AS institution_name FROM departments d
             JOIN institutions i ON i.id = d.institution_id
            ORDER BY i.name, d.name`
        )
      : institutionIds.length === 0
        ? []
        : await all(
            `SELECT d.*, i.name AS institution_name FROM departments d
               JOIN institutions i ON i.id = d.institution_id
              WHERE d.institution_id IN (${institutionIds.map(() => '?').join(', ')})
              ORDER BY i.name, d.name`,
            institutionIds
          );

    return {
      departments: rows.map((row) => ({
        id: row.id,
        institutionId: row.institution_id,
        institutionName: row.institution_name,
        name: row.name,
      })),
    };
  });

  router.get('/api/officer/team', async (ctx) => {
    const { admin, memberships } = await officerContext(ctx);
    const institutionId = asString(ctx.query.get('institution')).trim();
    const institutionIds = [...new Set(memberships.map((row) => row.institution_id))];

    const rows = admin
      ? await all(
          `SELECT m.*, u.display_name, u.email, d.name AS department_name
             FROM officer_memberships m
             JOIN users u ON u.id = m.user_id
             LEFT JOIN departments d ON d.id = m.department_id
            WHERE m.status = 'active'
              ${institutionId ? 'AND m.institution_id = ?' : ''}
            ORDER BY u.display_name`,
          institutionId ? [institutionId] : []
        )
      : institutionIds.length === 0
        ? []
        : await all(
            `SELECT m.*, u.display_name, u.email, d.name AS department_name
               FROM officer_memberships m
               JOIN users u ON u.id = m.user_id
               LEFT JOIN departments d ON d.id = m.department_id
              WHERE m.status = 'active'
                AND m.institution_id IN (${institutionIds.map(() => '?').join(', ')})
                ${institutionId ? 'AND m.institution_id = ?' : ''}
              ORDER BY u.display_name`,
            institutionId ? [...institutionIds, institutionId] : institutionIds
          );

    return {
      team: rows.map((row) => ({
        userId: row.user_id,
        name: row.display_name,
        email: row.email,
        role: row.role,
        departmentId: row.department_id,
        departmentName: row.department_name ?? '',
        institutionId: row.institution_id,
      })),
    };
  });
}
