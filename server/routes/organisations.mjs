import { all, one, run, newId } from '../db.mjs';
import { asString, HttpError } from '../http.mjs';
import { requireAdmin, requireUser } from '../router.mjs';

const parseJsonArray = (value) => {
  try {
    const parsed = JSON.parse(value || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const slugify = (value) =>
  String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32) || 'organisation';

const mapOrganisation = (row, events = [], followerIds = []) => ({
  id: row.id,
  handle: row.handle,
  name: row.name,
  logoUrl: row.logo_url,
  coverUrl: row.cover_url,
  description: row.description,
  category: row.category,
  country: row.country,
  province: row.province,
  city: row.city,
  operationalLocations: row.operational_locations,
  website: row.website,
  publicEmail: row.public_email,
  contactInfo: row.contact_info,
  areasOfOperation: row.areas_of_operation,
  primaryRepresentative: row.primary_representative,
  mission: row.mission,
  organisationType: row.organisation_type,
  documentation: row.documentation,
  ownerId: row.owner_id,
  createdAt: row.created_at,
  verificationLevel: row.verification_level,
  verificationRequest: row.verification_request,
  verificationHistory: events.map((event) => ({
    id: event.id,
    at: event.created_at,
    action: event.action,
    note: event.note ?? undefined,
    actorId: event.actor_id ?? undefined,
  })),
  followerIds,
  posts: parseJsonArray(row.posts),
  campaigns: parseJsonArray(row.campaigns),
  events: parseJsonArray(row.events),
  initiatives: parseJsonArray(row.initiatives),
});

async function loadOrganisations(where = '', args = []) {
  const rows = await all(`SELECT * FROM organizations ${where}`, args);
  if (rows.length === 0) return [];

  const placeholders = rows.map(() => '?').join(', ');
  const ids = rows.map((row) => row.id);

  const [events, followers] = await Promise.all([
    all(
      `SELECT * FROM organization_verifications
        WHERE organization_id IN (${placeholders})
        ORDER BY created_at DESC`,
      ids
    ),
    all(
      `SELECT organization_id, user_id FROM organization_followers
        WHERE organization_id IN (${placeholders})`,
      ids
    ),
  ]);

  return rows.map((row) =>
    mapOrganisation(
      row,
      events.filter((event) => event.organization_id === row.id),
      followers.filter((entry) => entry.organization_id === row.id).map((entry) => entry.user_id)
    )
  );
}

async function findOrganisation(handle) {
  const rows = await loadOrganisations('WHERE handle = ?', [slugify(handle)]);
  return rows[0] ?? null;
}

async function requireOwnerOrAdmin(ctx, organisation) {
  const user = requireUser(ctx);
  if (organisation.ownerId !== user.id && !ctx.roles.includes('admin')) {
    throw new HttpError(403, 'Only the organisation owner can change this page.');
  }
  return user;
}

export function register(router) {
  router.get('/api/organisations', async () => {
    const organisations = await loadOrganisations('ORDER BY name COLLATE NOCASE');
    return { organisations };
  });

  router.get('/api/organisations/:handle', async (ctx) => {
    const organisation = await findOrganisation(ctx.params.handle);
    if (!organisation) throw new HttpError(404, 'Organisation not found.');
    return { organisation };
  });

  router.post('/api/organisations', async (ctx) => {
    const user = requireUser(ctx);
    const body = ctx.body || {};
    const name = asString(body.name).trim();
    if (!name) throw new HttpError(400, 'An organisation name is required.');

    const handle = slugify(asString(body.handle).trim() || name);
    const existing = await one('SELECT id FROM organizations WHERE handle = ?', [handle]);
    if (existing) throw new HttpError(409, 'That handle is already taken.');

    const id = newId();
    await run(
      `INSERT INTO organizations (
         id, handle, name, logo_url, cover_url, description, category, country, province, city,
         operational_locations, website, public_email, contact_info, areas_of_operation,
         primary_representative, mission, organisation_type, documentation, owner_id
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        handle,
        name.slice(0, 120),
        asString(body.logoUrl),
        asString(body.coverUrl),
        asString(body.description),
        asString(body.category) || 'Other',
        asString(body.country),
        asString(body.province),
        asString(body.city),
        asString(body.operationalLocations),
        asString(body.website),
        asString(body.publicEmail),
        asString(body.contactInfo),
        asString(body.areasOfOperation),
        asString(body.primaryRepresentative),
        asString(body.mission),
        asString(body.organisationType),
        asString(body.documentation),
        user.id,
      ]
    );

    return { organisation: await findOrganisation(handle) };
  });

  router.patch('/api/organisations/:handle', async (ctx) => {
    const organisation = await findOrganisation(ctx.params.handle);
    if (!organisation) throw new HttpError(404, 'Organisation not found.');
    await requireOwnerOrAdmin(ctx, organisation);

    const body = ctx.body || {};
    const columns = {
      name: 'name',
      logoUrl: 'logo_url',
      coverUrl: 'cover_url',
      description: 'description',
      category: 'category',
      country: 'country',
      province: 'province',
      city: 'city',
      operationalLocations: 'operational_locations',
      website: 'website',
      publicEmail: 'public_email',
      contactInfo: 'contact_info',
      areasOfOperation: 'areas_of_operation',
      primaryRepresentative: 'primary_representative',
      mission: 'mission',
      organisationType: 'organisation_type',
      documentation: 'documentation',
    };

    const updates = Object.entries(columns)
      .filter(([key]) => typeof body[key] === 'string')
      .map(([key, column]) => [column, body[key]]);

    if (updates.length === 0) throw new HttpError(400, 'Nothing to update.');

    await run(
      `UPDATE organizations SET ${updates.map(([column]) => `${column} = ?`).join(', ')}, updated_at = ?
        WHERE id = ?`,
      [...updates.map(([, value]) => value), new Date().toISOString(), organisation.id]
    );

    return { organisation: await findOrganisation(organisation.handle) };
  });

  router.post('/api/organisations/:handle/verification', async (ctx) => {
    const organisation = await findOrganisation(ctx.params.handle);
    if (!organisation) throw new HttpError(404, 'Organisation not found.');
    const user = await requireOwnerOrAdmin(ctx, organisation);

    const body = ctx.body || {};
    const documentation = asString(body.documentation).trim();
    if (!documentation) throw new HttpError(400, 'Add at least one document or link.');

    const at = new Date().toISOString();
    await run(
      `INSERT INTO organization_verifications (id, organization_id, action, note, actor_id, created_at)
       VALUES (?, ?, 'submitted', ?, ?, ?)`,
      [newId(), organisation.id, asString(body.note).trim() || null, user.id, at]
    );
    await run(
      `UPDATE organizations SET documentation = ?, verification_request = 'pending', updated_at = ?
        WHERE id = ?`,
      [documentation, at, organisation.id]
    );

    return { organisation: await findOrganisation(organisation.handle) };
  });

  router.post('/api/organisations/:handle/review', async (ctx) => {
    requireAdmin(ctx);
    const organisation = await findOrganisation(ctx.params.handle);
    if (!organisation) throw new HttpError(404, 'Organisation not found.');

    const body = ctx.body || {};
    const action = asString(body.action);
    if (!['approved', 'rejected', 'hold'].includes(action)) {
      throw new HttpError(400, 'action must be approved, rejected or hold.');
    }

    const note = asString(body.note).trim();
    if (action === 'rejected' && !note) {
      throw new HttpError(400, 'A rejection needs a short reason.');
    }

    const level =
      action === 'approved'
        ? body.level === 'institutional'
          ? 'institutional'
          : 'verified'
        : organisation.verificationLevel;

    const at = new Date().toISOString();
    await run(
      `INSERT INTO organization_verifications (id, organization_id, action, note, actor_id, created_at)
       VALUES (?, ?, ?, ?, 'admin', ?)`,
      [newId(), organisation.id, action, note || null, at]
    );
    await run(
      `UPDATE organizations SET verification_level = ?, verification_request = ?, updated_at = ?
        WHERE id = ?`,
      [level, action === 'hold' ? 'hold' : action, at, organisation.id]
    );

    return { organisation: await findOrganisation(organisation.handle) };
  });

  router.post('/api/organisations/:handle/follow', async (ctx) => {
    const user = requireUser(ctx);
    const organisation = await findOrganisation(ctx.params.handle);
    if (!organisation) throw new HttpError(404, 'Organisation not found.');

    await run(
      `INSERT OR IGNORE INTO organization_followers (organization_id, user_id) VALUES (?, ?)`,
      [organisation.id, user.id]
    );
    return { following: true, organisation: await findOrganisation(organisation.handle) };
  });

  router.delete('/api/organisations/:handle/follow', async (ctx) => {
    const user = requireUser(ctx);
    const organisation = await findOrganisation(ctx.params.handle);
    if (!organisation) throw new HttpError(404, 'Organisation not found.');

    await run('DELETE FROM organization_followers WHERE organization_id = ? AND user_id = ?', [
      organisation.id,
      user.id,
    ]);
    return { following: false, organisation: await findOrganisation(organisation.handle) };
  });

  router.get('/api/organisation-categories', async () => {
    const rows = await all('SELECT name FROM organization_categories ORDER BY name COLLATE NOCASE');
    return { categories: rows.map((row) => row.name) };
  });

  router.put('/api/organisation-categories', async (ctx) => {
    requireAdmin(ctx);
    const categories = Array.isArray(ctx.body?.categories) ? ctx.body.categories : null;
    if (!categories) throw new HttpError(400, 'categories must be an array.');

    const clean = Array.from(
      new Set(categories.map((category) => asString(category).trim()).filter(Boolean))
    );

    await run('DELETE FROM organization_categories');
    for (const name of clean) {
      await run('INSERT INTO organization_categories (name) VALUES (?)', [name]);
    }

    return { categories: clean };
  });
}
