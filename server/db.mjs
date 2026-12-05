import { createClient } from '@libsql/client/web';

// The connection is made on first use. Locally the values come from .env (see load-env.mjs); on Cloudflare they are the
// project's variables, handed in by functions/api.
let client = null;
let settings = null;

export function configure(next) {
  if (settings && settings.url === next.url && settings.authToken === next.authToken) return;
  settings = next;
  client = null;
}

function connection() {
  if (!client) {
    const url = settings?.url ?? process.env.TURSO_DATABASE_URL;
    const authToken = settings?.authToken ?? process.env.TURSO_AUTH_TOKEN;
    if (!url) throw new Error('TURSO_DATABASE_URL is not set. Add it to the ignored .env file (see .env.example).');
    client = createClient({ url, authToken: authToken || undefined });
  }
  return client;
}

export const db = { execute: (statement) => connection().execute(statement) };

/** Run a statement and return every row. */
export async function all(sql, args = []) {
  const result = await db.execute({ sql, args });
  return result.rows;
}

/** Run a statement and return the first row (or null). */
export async function one(sql, args = []) {
  const result = await db.execute({ sql, args });
  return result.rows[0] ?? null;
}

/** Run a statement and return the libSQL result metadata. */
export async function run(sql, args = []) {
  return db.execute({ sql, args });
}

/** Convert a snake_case database row into the camelCase the UI expects. */
export function camel(row) {
  if (!row) return row;
  const out = {};
  for (const [key, value] of Object.entries(row)) {
    const camelKey = key.replace(/_([a-z0-9])/g, (_, char) => char.toUpperCase());
    out[camelKey] = value;
  }
  return out;
}

/** libSQL returns integers for SQLite booleans; normalise them. */
export const bool = (value) => value === true || value === 1 || value === '1';

export const nowIso = () => new Date().toISOString();

export const newId = () => crypto.randomUUID();
