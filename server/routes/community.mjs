import { all, one, run, newId } from '../db.mjs';
import { asNumber, asString, HttpError } from '../http.mjs';
import { requireUser } from '../router.mjs';

const CAMPAIGN_STATUSES = ['draft', 'published', 'active', 'completed', 'cancelled'];
const EVENT_STATUSES = ['draft', 'scheduled', 'cancelled', 'completed'];

const slugify = (value) =>
  String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'campaign';

const isoOrNull = (value) => {
  const text = asString(value).trim();
  if (!text) return null;
  const time = Date.parse(text);
  if (Number.isNaN(time)) throw new HttpError(400, 'That date could not be read.');
  return new Date(time).toISOString();
};

const pickStatus = (value, allowed, fallback) => {
  const text = asString(value).trim();
  return allowed.includes(text) ? text : fallback;
};

// `Number(null)` is 0, which would silently move a stop to the equator. Treat a
// missing coordinate as missing instead of as a real position.
const nullableNumber = (value) => {
  if (value === null || value === undefined || value === '') return null;
  return asNumber(value);
};

const mapCampaign = (row, organisation, counts = {}, viewer = {}) => ({
  id: row.id,
  organisationId: row.organization_id,
  organisationHandle: organisation?.handle ?? null,
  organisationName: organisation?.name ?? null,
  organisationLogoUrl: organisation?.logo_url ?? null,
  organisationVerificationLevel: organisation?.verification_level ?? null,
  title: row.title,
  slug: row.slug,
  description: row.description,
  category: row.category,
  coverUrl: row.cover_url,
  city: row.city,
  country: row.country,
  lat: row.lat,
  lng: row.lng,
  startsAt: row.starts_at,
  endsAt: row.ends_at,
  objectives: row.objectives,
  volunteerNeeds: row.volunteer_needs,
  status: row.status,
  visibility: row.visibility,
  createdBy: row.created_by,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  volunteerCount: Number(counts.volunteers ?? 0),
  eventCount: Number(counts.events ?? 0),
  registered: !!viewer.registered,
});

const mapStop = (row) => ({
  id: row.id,
  campaignId: row.campaign_id,
  title: row.title,
  description: row.description,
  location: row.location,
  lat: row.lat,
  lng: row.lng,
  startsAt: row.starts_at,
  durationMinutes: row.duration_minutes,
  team: row.team,
  position: Number(row.position ?? 0),
});

const mapEvent = (row, organisation, counts = {}, viewer = {}) => ({
  id: row.id,
  organisationId: row.organization_id,
  organisationHandle: organisation?.handle ?? null,
  organisationName: organisation?.name ?? null,
  organisationLogoUrl: organisation?.logo_url ?? null,
  organisationVerificationLevel: organisation?.verification_level ?? null,
  campaignId: row.campaign_id,
  title: row.title,
  description: row.description,
  category: row.category,
  coverUrl: row.cover_url,
  venue: row.venue,
  city: row.city,
  country: row.country,
  lat: row.lat,
  lng: row.lng,
  startsAt: row.starts_at,
  endsAt: row.ends_at,
  capacity: row.capacity === null ? null : Number(row.capacity),
  registrationDeadline: row.registration_deadline,
  isOnline: !!row.is_online,
  onlineUrl: row.online_url,
  status: row.status,
  createdBy: row.created_by,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  attendeeCount: Number(counts.attendees ?? 0),
  registered: !!viewer.registered,
});

async function organisationsByIds(ids) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return new Map();
  const placeholders = unique.map(() => '?').join(', ');
  const rows = await all(`SELECT * FROM organizations WHERE id IN (${placeholders})`, unique);
  return new Map(rows.map((row) => [row.id, row]));
}

async function loadCampaigns(where = '', args = [], viewerId = null) {
  const rows = await all(`SELECT * FROM campaigns ${where}`, args);
  if (rows.length === 0) return [];

  const ids = rows.map((row) => row.id);
  const placeholders = ids.map(() => '?').join(', ');
  const [organisations, volunteers, events, mine] = await Promise.all([
    organisationsByIds(rows.map((row) => row.organization_id)),
    all(
      `SELECT campaign_id, COUNT(*) AS total FROM campaign_registrations
        WHERE campaign_id IN (${placeholders}) AND status = 'registered'
        GROUP BY campaign_id`,
      ids
    ),
    all(
      `SELECT campaign_id, COUNT(*) AS total FROM events
        WHERE campaign_id IN (${placeholders}) AND status IN ('scheduled', 'completed')
        GROUP BY campaign_id`,
      ids
    ),
    viewerId
      ? all(
          `SELECT campaign_id FROM campaign_registrations
            WHERE campaign_id IN (${placeholders}) AND user_id = ? AND status = 'registered'`,
          [...ids, viewerId]
        )
      : Promise.resolve([]),
  ]);

  const volunteerCounts = new Map(volunteers.map((row) => [row.campaign_id, row.total]));
  const eventCounts = new Map(events.map((row) => [row.campaign_id, row.total]));
  const registeredIds = new Set(mine.map((row) => row.campaign_id));

  return rows.map((row) =>
    mapCampaign(
      row,
      organisations.get(row.organization_id),
      {
        volunteers: volunteerCounts.get(row.id) ?? 0,
        events: eventCounts.get(row.id) ?? 0,
      },
      { registered: registeredIds.has(row.id) }
    )
  );
}

async function loadEvents(where = '', args = [], viewerId = null) {
  const rows = await all(`SELECT * FROM events ${where}`, args);
  if (rows.length === 0) return [];

  const ids = rows.map((row) => row.id);
  const placeholders = ids.map(() => '?').join(', ');
  const [organisations, attendees, mine] = await Promise.all([
    organisationsByIds(rows.map((row) => row.organization_id)),
    all(
      `SELECT event_id, COUNT(*) AS total FROM event_registrations
        WHERE event_id IN (${placeholders}) AND status IN ('registered', 'attended')
        GROUP BY event_id`,
      ids
    ),
    viewerId
      ? all(
          `SELECT event_id FROM event_registrations
            WHERE event_id IN (${placeholders}) AND user_id = ? AND status IN ('registered', 'attended')`,
          [...ids, viewerId]
        )
      : Promise.resolve([]),
  ]);

  const attendeeCounts = new Map(attendees.map((row) => [row.event_id, row.total]));
  const registeredIds = new Set(mine.map((row) => row.event_id));

  return rows.map((row) =>
    mapEvent(
      row,
      organisations.get(row.organization_id),
      { attendees: attendeeCounts.get(row.id) ?? 0 },
      { registered: registeredIds.has(row.id) }
    )
  );
}

async function findCampaign(id) {
  const row = await one('SELECT * FROM campaigns WHERE id = ?', [id]);
  if (!row) return null;
  const [campaign] = await loadCampaigns('WHERE id = ?', [id], null);
  return campaign ? { row, campaign } : null;
}

async function findEvent(id) {
  const row = await one('SELECT * FROM events WHERE id = ?', [id]);
  if (!row) return null;
  const [event] = await loadEvents('WHERE id = ?', [id], null);
  return event ? { row, event } : null;
}

async function requireOrganisationAccess(ctx, organisationId) {
  const user = requireUser(ctx);
  const organisation = await one('SELECT * FROM organizations WHERE id = ?', [organisationId]);
  if (!organisation) throw new HttpError(404, 'Organisation not found.');
  if (organisation.owner_id !== user.id && !ctx.roles.includes('admin')) {
    throw new HttpError(403, 'Only the organisation owner can manage its campaigns and events.');
  }
  return { user, organisation };
}

async function uniqueCampaignSlug(organisationId, title) {
  const base = slugify(title);
  let slug = base;
  for (let attempt = 2; attempt < 40; attempt += 1) {
    const clash = await one(
      'SELECT id FROM campaigns WHERE organization_id = ? AND slug = ?',
      [organisationId, slug]
    );
    if (!clash) return slug;
    slug = `${base}-${attempt}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

const campaignFields = (body, organisation) => ({
  title: asString(body.title).trim().slice(0, 160),
  description: asString(body.description).trim(),
  category: (asString(body.category).trim() || 'cleanup').slice(0, 40),
  cover_url: asString(body.coverUrl).trim(),
  city: asString(body.city).trim() || organisation.city || '',
  country: asString(body.country).trim() || organisation.country || '',
  lat: asNumber(body.lat),
  lng: asNumber(body.lng),
  starts_at: isoOrNull(body.startsAt),
  ends_at: isoOrNull(body.endsAt),
  objectives: asString(body.objectives).trim(),
  volunteer_needs: asString(body.volunteerNeeds).trim(),
  status: pickStatus(body.status, CAMPAIGN_STATUSES, 'published'),
  visibility: body.visibility === 'unlisted' ? 'unlisted' : 'public',
});

const eventFields = (body, organisation) => ({
  campaign_id: asString(body.campaignId).trim() || null,
  title: asString(body.title).trim().slice(0, 160),
  description: asString(body.description).trim(),
  category: (asString(body.category).trim() || 'cleanup').slice(0, 40),
  cover_url: asString(body.coverUrl).trim(),
  venue: asString(body.venue).trim(),
  city: asString(body.city).trim() || organisation.city || '',
  country: asString(body.country).trim() || organisation.country || '',
  lat: asNumber(body.lat),
  lng: asNumber(body.lng),
  starts_at: isoOrNull(body.startsAt),
  ends_at: isoOrNull(body.endsAt),
  capacity: body.capacity === '' || body.capacity === null || body.capacity === undefined
    ? null
    : Math.max(1, Math.floor(asNumber(body.capacity) || 0)),
  registration_deadline: isoOrNull(body.registrationDeadline),
  is_online: body.isOnline ? 1 : 0,
  online_url: asString(body.onlineUrl).trim(),
  status: pickStatus(body.status, EVENT_STATUSES, 'scheduled'),
});

export function register(router) {
  router.get('/api/campaigns', async (ctx) => {
    const organisationHandle = asString(ctx.query.get('organisation')).trim();
    const city = asString(ctx.query.get('city')).trim();
    const status = asString(ctx.query.get('status')).trim();
    const limit = Math.min(Math.max(asNumber(ctx.query.get('limit')) || 100, 1), 200);

    const clauses = [];
    const args = [];

    if (organisationHandle) {
      const organisation = await one('SELECT * FROM organizations WHERE handle = ?', [
        organisationHandle,
      ]);
      if (!organisation) return { campaigns: [] };
      clauses.push('organization_id = ?');
      args.push(organisation.id);
    }
    if (city) {
      clauses.push('city = ?');
      args.push(city);
    }
    if (status && CAMPAIGN_STATUSES.includes(status)) {
      clauses.push('status = ?');
      args.push(status);
    } else {
      clauses.push("status != 'draft'");
    }

    const campaigns = await loadCampaigns(
      `WHERE ${clauses.join(' AND ')} ORDER BY COALESCE(starts_at, created_at) DESC LIMIT ?`,
      [...args, limit],
      ctx.user?.id ?? null
    );
    return { campaigns };
  });

  router.get('/api/campaigns/:id', async (ctx) => {
    const found = await findCampaign(ctx.params.id);
    if (!found) throw new HttpError(404, 'Campaign not found.');

    const events = await loadEvents(
      "WHERE campaign_id = ? AND status IN ('scheduled', 'completed') ORDER BY starts_at ASC",
      [ctx.params.id],
      ctx.user?.id ?? null
    );

    const [withViewer] = await loadCampaigns('WHERE id = ?', [ctx.params.id], ctx.user?.id ?? null);
    return { campaign: { ...withViewer, events } };
  });

  router.post('/api/campaigns', async (ctx) => {
    const body = ctx.body || {};
    const organisationId = asString(body.organisationId).trim();
    if (!organisationId) throw new HttpError(400, 'Choose an organisation first.');
    const { user, organisation } = await requireOrganisationAccess(ctx, organisationId);

    const fields = campaignFields(body, organisation);
    if (!fields.title) throw new HttpError(400, 'A campaign title is required.');

    const id = newId();
    const slug = await uniqueCampaignSlug(organisation.id, fields.title);

    await run(
      `INSERT INTO campaigns (
         id, organization_id, title, slug, description, category, cover_url, city, country,
         lat, lng, starts_at, ends_at, objectives, volunteer_needs, status, visibility, created_by
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        organisation.id,
        fields.title,
        slug,
        fields.description,
        fields.category,
        fields.cover_url,
        fields.city,
        fields.country,
        fields.lat,
        fields.lng,
        fields.starts_at,
        fields.ends_at,
        fields.objectives,
        fields.volunteer_needs,
        fields.status,
        fields.visibility,
        user.id,
      ]
    );

    const [campaign] = await loadCampaigns('WHERE id = ?', [id], user.id);
    return { campaign };
  });

  router.patch('/api/campaigns/:id', async (ctx) => {
    const found = await findCampaign(ctx.params.id);
    if (!found) throw new HttpError(404, 'Campaign not found.');
    const { user, organisation } = await requireOrganisationAccess(ctx, found.row.organization_id);
    const fields = campaignFields({ ...found.campaign, ...(ctx.body || {}) }, organisation);
    if (!fields.title) throw new HttpError(400, 'A campaign title is required.');

    await run(
      `UPDATE campaigns SET
         title = ?, description = ?, category = ?, cover_url = ?, city = ?, country = ?,
         lat = ?, lng = ?, starts_at = ?, ends_at = ?, objectives = ?, volunteer_needs = ?,
         status = ?, visibility = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
       WHERE id = ?`,
      [
        fields.title,
        fields.description,
        fields.category,
        fields.cover_url,
        fields.city,
        fields.country,
        fields.lat,
        fields.lng,
        fields.starts_at,
        fields.ends_at,
        fields.objectives,
        fields.volunteer_needs,
        fields.status,
        fields.visibility,
        ctx.params.id,
      ]
    );

    const [campaign] = await loadCampaigns('WHERE id = ?', [ctx.params.id], user.id);
    return { campaign };
  });

  router.post('/api/campaigns/:id/register', async (ctx) => {
    const user = requireUser(ctx);
    const found = await findCampaign(ctx.params.id);
    if (!found) throw new HttpError(404, 'Campaign not found.');
    if (found.row.status === 'draft' || found.row.status === 'cancelled') {
      throw new HttpError(400, 'This campaign is not accepting volunteers.');
    }

    const note = asString(ctx.body?.note).trim().slice(0, 400);
    await run(
      `INSERT INTO campaign_registrations (id, campaign_id, user_id, note, status)
       VALUES (?, ?, ?, ?, 'registered')
       ON CONFLICT (campaign_id, user_id)
       DO UPDATE SET status = 'registered', note = excluded.note`,
      [newId(), ctx.params.id, user.id, note]
    );

    const [campaign] = await loadCampaigns('WHERE id = ?', [ctx.params.id], user.id);
    return { campaign };
  });

  router.delete('/api/campaigns/:id/register', async (ctx) => {
    const user = requireUser(ctx);
    await run(
      `UPDATE campaign_registrations SET status = 'cancelled'
        WHERE campaign_id = ? AND user_id = ?`,
      [ctx.params.id, user.id]
    );
    const [campaign] = await loadCampaigns('WHERE id = ?', [ctx.params.id], user.id);
    return { campaign };
  });

  router.get('/api/campaigns/:id/stops', async (ctx) => {
    const campaign = await one('SELECT id FROM campaigns WHERE id = ?', [ctx.params.id]);
    if (!campaign) throw new HttpError(404, 'Campaign not found.');
    const stops = await all(
      `SELECT * FROM campaign_stops WHERE campaign_id = ?
        ORDER BY position ASC, COALESCE(starts_at, created_at) ASC`,
      [ctx.params.id]
    );
    return { stops: stops.map(mapStop) };
  });

  router.post('/api/campaigns/:id/stops', async (ctx) => {
    const campaign = await one('SELECT * FROM campaigns WHERE id = ?', [ctx.params.id]);
    if (!campaign) throw new HttpError(404, 'Campaign not found.');
    await requireOrganisationAccess(ctx, campaign.organization_id);

    const body = ctx.body || {};
    const title = asString(body.title).trim().slice(0, 120);
    if (!title) throw new HttpError(400, 'A stop needs a title.');

    const count = await one(
      'SELECT COUNT(*) AS total FROM campaign_stops WHERE campaign_id = ?',
      [ctx.params.id]
    );
    const id = newId();

    await run(
      `INSERT INTO campaign_stops (
         id, campaign_id, title, description, location, lat, lng, starts_at,
         duration_minutes, team, position
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        ctx.params.id,
        title,
        asString(body.description).trim(),
        asString(body.location).trim(),
        nullableNumber(body.lat),
        nullableNumber(body.lng),
        isoOrNull(body.startsAt),
        body.durationMinutes === '' || body.durationMinutes === null || body.durationMinutes === undefined
          ? null
          : Math.max(1, Math.floor(asNumber(body.durationMinutes) || 0)),
        asString(body.team).trim().slice(0, 60),
        Number(count?.total ?? 0),
      ]
    );

    return { stop: mapStop(await one('SELECT * FROM campaign_stops WHERE id = ?', [id])) };
  });

  router.patch('/api/campaign-stops/:id', async (ctx) => {
    const stop = await one('SELECT * FROM campaign_stops WHERE id = ?', [ctx.params.id]);
    if (!stop) throw new HttpError(404, 'Stop not found.');
    const campaign = await one('SELECT * FROM campaigns WHERE id = ?', [stop.campaign_id]);
    if (!campaign) throw new HttpError(404, 'Campaign not found.');
    await requireOrganisationAccess(ctx, campaign.organization_id);

    const body = { ...stop, ...(ctx.body || {}) };
    const title = asString(body.title).trim().slice(0, 120);
    if (!title) throw new HttpError(400, 'A stop needs a title.');

    // The stored row is snake_case, so rebuild the camelCase shape before
    // merging a partial patch. Otherwise editing one field would blank the rest.
    const current = {
      title: stop.title,
      description: stop.description,
      location: stop.location,
      lat: stop.lat,
      lng: stop.lng,
      startsAt: stop.starts_at,
      durationMinutes: stop.duration_minutes,
      team: stop.team,
      position: stop.position,
    };
    const merged = { ...current, ...(ctx.body || {}) };

    await run(
      `UPDATE campaign_stops SET
         title = ?, description = ?, location = ?, lat = ?, lng = ?, starts_at = ?,
         duration_minutes = ?, team = ?, position = ?
       WHERE id = ?`,
      [
        title,
        asString(merged.description).trim(),
        asString(merged.location).trim(),
        nullableNumber(merged.lat),
        nullableNumber(merged.lng),
        isoOrNull(merged.startsAt),
        merged.durationMinutes === '' ||
        merged.durationMinutes === null ||
        merged.durationMinutes === undefined
          ? null
          : Math.max(1, Math.floor(asNumber(merged.durationMinutes) || 0)),
        asString(merged.team).trim().slice(0, 60),
        Math.max(0, Math.floor(asNumber(merged.position) || 0)),
        ctx.params.id,
      ]
    );

    return { stop: mapStop(await one('SELECT * FROM campaign_stops WHERE id = ?', [ctx.params.id])) };
  });

  router.delete('/api/campaign-stops/:id', async (ctx) => {
    const stop = await one('SELECT * FROM campaign_stops WHERE id = ?', [ctx.params.id]);
    if (!stop) throw new HttpError(404, 'Stop not found.');
    const campaign = await one('SELECT * FROM campaigns WHERE id = ?', [stop.campaign_id]);
    if (!campaign) throw new HttpError(404, 'Campaign not found.');
    await requireOrganisationAccess(ctx, campaign.organization_id);

    await run('DELETE FROM campaign_stops WHERE id = ?', [ctx.params.id]);
    return { deleted: true };
  });

  router.get('/api/events', async (ctx) => {
    const organisationHandle = asString(ctx.query.get('organisation')).trim();
    const campaignId = asString(ctx.query.get('campaign')).trim();
    const city = asString(ctx.query.get('city')).trim();
    const upcoming = ctx.query.get('upcoming') === '1';
    const limit = Math.min(Math.max(asNumber(ctx.query.get('limit')) || 100, 1), 200);

    const clauses = ["status != 'draft'"];
    const args = [];

    if (organisationHandle) {
      const organisation = await one('SELECT * FROM organizations WHERE handle = ?', [
        organisationHandle,
      ]);
      if (!organisation) return { events: [] };
      clauses.push('organization_id = ?');
      args.push(organisation.id);
    }
    if (campaignId) {
      clauses.push('campaign_id = ?');
      args.push(campaignId);
    }
    if (city) {
      clauses.push('city = ?');
      args.push(city);
    }
    if (upcoming) {
      clauses.push('starts_at >= ?');
      args.push(new Date().toISOString());
    }

    const events = await loadEvents(
      `WHERE ${clauses.join(' AND ')} ORDER BY starts_at ASC LIMIT ?`,
      [...args, limit],
      ctx.user?.id ?? null
    );
    return { events };
  });

  router.get('/api/events/:id', async (ctx) => {
    const found = await findEvent(ctx.params.id);
    if (!found) throw new HttpError(404, 'Event not found.');
    const [event] = await loadEvents('WHERE id = ?', [ctx.params.id], ctx.user?.id ?? null);
    return { event };
  });

  router.post('/api/events', async (ctx) => {
    const body = ctx.body || {};
    const organisationId = asString(body.organisationId).trim();
    if (!organisationId) throw new HttpError(400, 'Choose an organisation first.');
    const { user, organisation } = await requireOrganisationAccess(ctx, organisationId);

    const fields = eventFields(body, organisation);
    if (!fields.title) throw new HttpError(400, 'An event title is required.');
    if (!fields.starts_at) throw new HttpError(400, 'Choose a date and time for the event.');

    if (fields.campaign_id) {
      const campaign = await one('SELECT organization_id FROM campaigns WHERE id = ?', [
        fields.campaign_id,
      ]);
      if (!campaign || campaign.organization_id !== organisation.id) {
        throw new HttpError(400, 'That campaign belongs to another organisation.');
      }
    }

    const id = newId();
    await run(
      `INSERT INTO events (
         id, organization_id, campaign_id, title, description, category, cover_url, venue,
         city, country, lat, lng, starts_at, ends_at, capacity, registration_deadline,
         is_online, online_url, status, created_by
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        organisation.id,
        fields.campaign_id,
        fields.title,
        fields.description,
        fields.category,
        fields.cover_url,
        fields.venue,
        fields.city,
        fields.country,
        fields.lat,
        fields.lng,
        fields.starts_at,
        fields.ends_at,
        fields.capacity,
        fields.registration_deadline,
        fields.is_online,
        fields.online_url,
        fields.status,
        user.id,
      ]
    );

    const [event] = await loadEvents('WHERE id = ?', [id], user.id);
    return { event };
  });

  router.patch('/api/events/:id', async (ctx) => {
    const found = await findEvent(ctx.params.id);
    if (!found) throw new HttpError(404, 'Event not found.');
    const { user, organisation } = await requireOrganisationAccess(ctx, found.row.organization_id);
    const fields = eventFields({ ...found.event, ...(ctx.body || {}) }, organisation);
    if (!fields.title) throw new HttpError(400, 'An event title is required.');
    if (!fields.starts_at) throw new HttpError(400, 'Choose a date and time for the event.');

    await run(
      `UPDATE events SET
         campaign_id = ?, title = ?, description = ?, category = ?, cover_url = ?, venue = ?,
         city = ?, country = ?, lat = ?, lng = ?, starts_at = ?, ends_at = ?, capacity = ?,
         registration_deadline = ?, is_online = ?, online_url = ?, status = ?,
         updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
       WHERE id = ?`,
      [
        fields.campaign_id,
        fields.title,
        fields.description,
        fields.category,
        fields.cover_url,
        fields.venue,
        fields.city,
        fields.country,
        fields.lat,
        fields.lng,
        fields.starts_at,
        fields.ends_at,
        fields.capacity,
        fields.registration_deadline,
        fields.is_online,
        fields.online_url,
        fields.status,
        ctx.params.id,
      ]
    );

    const [event] = await loadEvents('WHERE id = ?', [ctx.params.id], user.id);
    return { event };
  });

  router.post('/api/events/:id/register', async (ctx) => {
    const user = requireUser(ctx);
    const found = await findEvent(ctx.params.id);
    if (!found) throw new HttpError(404, 'Event not found.');
    if (found.row.status === 'draft' || found.row.status === 'cancelled') {
      throw new HttpError(400, 'This event is not accepting registrations.');
    }
    if (found.row.registration_deadline && Date.parse(found.row.registration_deadline) < Date.now()) {
      throw new HttpError(400, 'Registration for this event has closed.');
    }

    if (found.row.capacity !== null) {
      const count = await one(
        `SELECT COUNT(*) AS total FROM event_registrations
          WHERE event_id = ? AND status IN ('registered', 'attended')`,
        [ctx.params.id]
      );
      if (Number(count?.total ?? 0) >= Number(found.row.capacity)) {
        throw new HttpError(409, 'This event is full.');
      }
    }

    await run(
      `INSERT INTO event_registrations (id, event_id, user_id, status)
       VALUES (?, ?, ?, 'registered')
       ON CONFLICT (event_id, user_id)
       DO UPDATE SET status = 'registered'`,
      [newId(), ctx.params.id, user.id]
    );

    const [event] = await loadEvents('WHERE id = ?', [ctx.params.id], user.id);
    return { event };
  });

  router.delete('/api/events/:id/register', async (ctx) => {
    const user = requireUser(ctx);
    await run(
      `UPDATE event_registrations SET status = 'cancelled'
        WHERE event_id = ? AND user_id = ?`,
      [ctx.params.id, user.id]
    );
    const [event] = await loadEvents('WHERE id = ?', [ctx.params.id], user.id);
    return { event };
  });
}
