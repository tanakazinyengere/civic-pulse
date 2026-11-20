-- Civic Pulse — Turso (libSQL / SQLite) schema.
-- Mirrors the former Supabase tables and adds the tables that used to live in
-- the localStorage adapters (organisations, verification history, programme
-- applications). Safe to run repeatedly.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  bio TEXT NOT NULL DEFAULT '',
  user_type TEXT NOT NULL DEFAULT 'general' CHECK (user_type IN ('general', 'municipality')),
  city TEXT,
  country TEXT,
  website TEXT NOT NULL DEFAULT '',
  linkedin TEXT NOT NULL DEFAULT '',
  twitter TEXT NOT NULL DEFAULT '',
  points INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  is_premium INTEGER NOT NULL DEFAULT 0,
  is_supporter INTEGER NOT NULL DEFAULT 0,
  municipality_verified INTEGER NOT NULL DEFAULT 0,
  lemon_customer_id TEXT,
  lemon_subscription_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique ON users (email COLLATE NOCASE);

CREATE TABLE IF NOT EXISTS user_roles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'municipality', 'general')),
  UNIQUE (user_id, role)
);

CREATE INDEX IF NOT EXISTS user_roles_user_idx ON user_roles (user_id);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions (user_id);

CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'other',
  status TEXT NOT NULL DEFAULT 'open',
  location TEXT,
  lat REAL,
  lng REAL,
  city TEXT,
  country TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS reports_city_idx ON reports (city, created_at DESC);
CREATE INDEX IF NOT EXISTS reports_user_idx ON reports (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS report_comments (
  id TEXT PRIMARY KEY,
  report_id TEXT NOT NULL REFERENCES reports (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS report_comments_report_idx ON report_comments (report_id, created_at);

CREATE TABLE IF NOT EXISTS follows (
  id TEXT PRIMARY KEY,
  follower_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  following_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (follower_id, following_id)
);

CREATE TABLE IF NOT EXISTS sponsors (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  logo_url TEXT,
  personal_note TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'live', 'rejected')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS sponsors_status_idx ON sponsors (status, created_at DESC);

-- Uploaded avatars / logos / report photos. There is no S3-style bucket in
-- Turso, so small compressed images live here and are served by the API.
CREATE TABLE IF NOT EXISTS uploads (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  byte_size INTEGER NOT NULL,
  data BLOB NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS uploads_user_idx ON uploads (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS organizations (
  id TEXT PRIMARY KEY,
  handle TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  logo_url TEXT NOT NULL DEFAULT '',
  cover_url TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  province TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  operational_locations TEXT NOT NULL DEFAULT '',
  website TEXT NOT NULL DEFAULT '',
  public_email TEXT NOT NULL DEFAULT '',
  contact_info TEXT NOT NULL DEFAULT '',
  areas_of_operation TEXT NOT NULL DEFAULT '',
  primary_representative TEXT NOT NULL DEFAULT '',
  mission TEXT NOT NULL DEFAULT '',
  organisation_type TEXT NOT NULL DEFAULT '',
  documentation TEXT NOT NULL DEFAULT '',
  owner_id TEXT NOT NULL,
  verification_level TEXT NOT NULL DEFAULT 'registered'
    CHECK (verification_level IN ('registered', 'verified', 'institutional')),
  verification_request TEXT NOT NULL DEFAULT 'none'
    CHECK (verification_request IN ('none', 'pending', 'approved', 'rejected', 'hold')),
  posts TEXT NOT NULL DEFAULT '[]',
  campaigns TEXT NOT NULL DEFAULT '[]',
  events TEXT NOT NULL DEFAULT '[]',
  initiatives TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS organizations_owner_idx ON organizations (owner_id);

CREATE TABLE IF NOT EXISTS organization_verifications (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('submitted', 'approved', 'rejected', 'hold')),
  note TEXT,
  actor_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS organization_verifications_org_idx
  ON organization_verifications (organization_id, created_at DESC);

CREATE TABLE IF NOT EXISTS organization_followers (
  organization_id TEXT NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (organization_id, user_id)
);

CREATE TABLE IF NOT EXISTS organization_categories (
  name TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS programme_applications (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('partner', 'ambassador')),
  user_id TEXT NOT NULL,
  applicant_name TEXT NOT NULL DEFAULT '',
  applicant_email TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'approved', 'declined')),
  reviewed_at TEXT,
  reviewer_note TEXT,
  submitted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  -- Partner-only fields
  organisation TEXT NOT NULL DEFAULT '',
  contact_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  website TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  package_id TEXT NOT NULL DEFAULT '',
  -- Ambassador-only fields
  age TEXT NOT NULL DEFAULT '',
  handle TEXT NOT NULL DEFAULT '',
  why TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS programme_applications_user_idx
  ON programme_applications (user_id, submitted_at DESC);
CREATE INDEX IF NOT EXISTS programme_applications_status_idx
  ON programme_applications (status, submitted_at DESC);

CREATE TABLE IF NOT EXISTS programme_application_events (
  id TEXT PRIMARY KEY,
  application_id TEXT NOT NULL REFERENCES programme_applications (id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('submitted', 'approved', 'declined')),
  note TEXT,
  actor_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS programme_application_events_app_idx
  ON programme_application_events (application_id, created_at DESC);

-- Campaigns and events turn community intelligence into organised action.
-- A campaign is long-running; an event is a single dated activity that may
-- belong to a campaign. Both are owned by an organisation and created by an
-- authorised member of that organisation.
CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'cleanup',
  cover_url TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  lat REAL,
  lng REAL,
  starts_at TEXT,
  ends_at TEXT,
  objectives TEXT NOT NULL DEFAULT '',
  volunteer_needs TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'published'
    CHECK (status IN ('draft', 'published', 'active', 'completed', 'cancelled')),
  visibility TEXT NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'unlisted')),
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (organization_id, slug)
);

CREATE INDEX IF NOT EXISTS campaigns_org_idx ON campaigns (organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS campaigns_status_idx ON campaigns (status, starts_at);

CREATE TABLE IF NOT EXISTS campaign_registrations (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'registered'
    CHECK (status IN ('registered', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (campaign_id, user_id)
);

CREATE INDEX IF NOT EXISTS campaign_registrations_campaign_idx
  ON campaign_registrations (campaign_id, status);

-- A campaign route is an ordered list of stops (meeting points, cleanup zones,
-- briefing points). Each stop can carry its own time, place and team so
-- volunteers know where to be and organisers can plan the day.
CREATE TABLE IF NOT EXISTS campaign_stops (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns (id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  lat REAL,
  lng REAL,
  starts_at TEXT,
  duration_minutes INTEGER,
  team TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS campaign_stops_campaign_idx
  ON campaign_stops (campaign_id, position);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  organization_id TEXT NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
  campaign_id TEXT REFERENCES campaigns (id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'cleanup',
  cover_url TEXT NOT NULL DEFAULT '',
  venue TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  lat REAL,
  lng REAL,
  starts_at TEXT NOT NULL,
  ends_at TEXT,
  capacity INTEGER,
  registration_deadline TEXT,
  is_online INTEGER NOT NULL DEFAULT 0,
  online_url TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('draft', 'scheduled', 'cancelled', 'completed')),
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS events_org_idx ON events (organization_id, starts_at);
CREATE INDEX IF NOT EXISTS events_campaign_idx ON events (campaign_id, starts_at);
CREATE INDEX IF NOT EXISTS events_start_idx ON events (starts_at);

CREATE TABLE IF NOT EXISTS event_registrations (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL REFERENCES events (id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'registered'
    CHECK (status IN ('registered', 'cancelled', 'attended')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (event_id, user_id)
);

CREATE INDEX IF NOT EXISTS event_registrations_event_idx
  ON event_registrations (event_id, status);

-- Institutional access: a government department or public authority can receive
-- reports, coordinate departments and record resolution work. A user applies for
-- access; a platform administrator approves it and creates a membership.
CREATE TABLE IF NOT EXISTS institutions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  handle TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  institution_id TEXT NOT NULL REFERENCES institutions (id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (institution_id, name)
);

CREATE INDEX IF NOT EXISTS departments_institution_idx
  ON departments (institution_id, name);

CREATE TABLE IF NOT EXISTS officer_applications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  institution_name TEXT NOT NULL DEFAULT '',
  department TEXT NOT NULL DEFAULT '',
  position TEXT NOT NULL DEFAULT '',
  jurisdiction TEXT NOT NULL DEFAULT '',
  institutional_email TEXT NOT NULL DEFAULT '',
  authorization TEXT NOT NULL DEFAULT '',
  contact TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'declined')),
  reviewer_note TEXT,
  reviewed_at TEXT,
  submitted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS officer_applications_user_idx
  ON officer_applications (user_id, submitted_at DESC);
CREATE INDEX IF NOT EXISTS officer_applications_status_idx
  ON officer_applications (status, submitted_at DESC);

CREATE TABLE IF NOT EXISTS officer_memberships (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  institution_id TEXT NOT NULL REFERENCES institutions (id) ON DELETE CASCADE,
  department_id TEXT REFERENCES departments (id) ON DELETE SET NULL,
  role TEXT NOT NULL DEFAULT 'officer'
    CHECK (role IN ('institutional_admin', 'supervisor', 'officer', 'field_officer', 'analyst')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS officer_memberships_user_idx
  ON officer_memberships (user_id, status);
CREATE INDEX IF NOT EXISTS officer_memberships_institution_idx
  ON officer_memberships (institution_id, department_id);

-- Internal operational state lives beside the report rather than replacing the
-- familiar public status. The API maps internal states onto open / in progress /
-- resolved so the citizen experience never has to learn department jargon.
CREATE TABLE IF NOT EXISTS report_operations (
  report_id TEXT PRIMARY KEY REFERENCES reports (id) ON DELETE CASCADE,
  internal_status TEXT NOT NULL DEFAULT 'submitted'
    CHECK (internal_status IN (
      'submitted', 'awaiting_review', 'verified', 'assigned', 'scheduled',
      'in_progress', 'awaiting_inspection', 'resolved_pending_confirmation',
      'confirmed_resolved', 'rejected', 'duplicate', 'disputed', 'archived'
    )),
  institution_id TEXT REFERENCES institutions (id) ON DELETE SET NULL,
  department_id TEXT REFERENCES departments (id) ON DELETE SET NULL,
  officer_id TEXT REFERENCES users (id) ON DELETE SET NULL,
  scheduled_for TEXT,
  note TEXT NOT NULL DEFAULT '',
  updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS report_operations_department_idx
  ON report_operations (department_id, internal_status);
CREATE INDEX IF NOT EXISTS report_operations_institution_idx
  ON report_operations (institution_id, internal_status);

-- Append-only history. A status change is never a silent overwrite.
CREATE TABLE IF NOT EXISTS report_events (
  id TEXT PRIMARY KEY,
  report_id TEXT NOT NULL REFERENCES reports (id) ON DELETE CASCADE,
  actor_id TEXT,
  action TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT,
  note TEXT,
  evidence_url TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS report_events_report_idx
  ON report_events (report_id, created_at DESC);
