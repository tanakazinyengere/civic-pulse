import path from 'node:path';
import { readFileSync } from 'node:fs';
import { db } from './db.mjs';

/** Execute the schema file. Every statement is idempotent. */
export async function migrate() {
  const schema = readFileSync(path.resolve(process.cwd(), 'server', 'schema.sql'), 'utf8');
  const statements = schema
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n')
    .split(';')
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0);
  for (const statement of statements) await db.execute(statement);
}
