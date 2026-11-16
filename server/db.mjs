import path from 'node:path';
import { readFileSync } from 'node:fs';
import { createClient } from '@libsql/client';

// Load the ignored .env file so the Turso token never has to be exported by
// hand. `process.loadEnvFile` exists in Node 20.12+.
try {
  process.loadEnvFile(path.resolve(process.cwd(), '.env'));
} catch {
  // .env is optional in CI; environment variables can be supplied directly.
}

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url) {
  throw new Error(
    'TURSO_DATABASE_URL is not set. Add it to the ignored .env file (see .env.example).'
  );
}

export const db = createClient({
  url,
  authToken: authToken || undefined,
});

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

/** Execute the schema file. Every statement is idempotent. */
export async function migrate() {
  const schemaPath = path.resolve(process.cwd(), 'server', 'schema.sql');
  const schema = readFileSync(schemaPath, 'utf8');

  const withoutComments = schema
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n');

  const statements = withoutComments
    .split(';')
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0);

  for (const statement of statements) {
    await db.execute(statement);
  }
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
