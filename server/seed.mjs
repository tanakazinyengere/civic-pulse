/**
 * Seeds (or updates) the Godmode admin account.
 *
 * The password is read from the ADMIN_PASSWORD environment variable and is
 * hashed with scrypt before it touches the database. The plaintext value is
 * never written to disk, logged, or committed.
 *
 *   $env:ADMIN_PASSWORD = '...'; node server/seed.mjs
 */
import { migrate, one, run, newId } from './db.mjs';
import { hashPassword } from './auth.mjs';

const email = (process.env.ADMIN_EMAIL || 'tanakazinyengere2@gmail.com').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const displayName = (process.env.ADMIN_DISPLAY_NAME || 'Tanaka Zinyengere').trim();

if (!password) {
  console.error('[seed] ADMIN_PASSWORD is not set. Nothing was written.');
  process.exit(1);
}

if (password.length < 8) {
  console.error('[seed] ADMIN_PASSWORD must be at least 8 characters.');
  process.exit(1);
}

await migrate();

const passwordHash = await hashPassword(password);
const now = new Date().toISOString();

let row = await one('SELECT * FROM users WHERE email = ? COLLATE NOCASE', [email]);

if (row) {
  await run(
    `UPDATE users
        SET password_hash = ?, display_name = COALESCE(NULLIF(display_name, ''), ?),
            is_premium = 1, is_supporter = 1, municipality_verified = 1, updated_at = ?
      WHERE id = ?`,
    [passwordHash, displayName, now, row.id]
  );
} else {
  const id = newId();
  await run(
    `INSERT INTO users (
       id, email, password_hash, display_name, user_type,
       is_premium, is_supporter, municipality_verified
     ) VALUES (?, ?, ?, ?, 'general', 1, 1, 1)`,
    [id, email, passwordHash, displayName]
  );
  row = await one('SELECT * FROM users WHERE id = ?', [id]);
}

await run('INSERT OR IGNORE INTO user_roles (id, user_id, role) VALUES (?, ?, ?)', [
  newId(),
  row.id,
  'admin',
]);
await run('INSERT OR IGNORE INTO user_roles (id, user_id, role) VALUES (?, ?, ?)', [
  newId(),
  row.id,
  'general',
]);

console.log(`[seed] Godmode account ready: ${email} (${row.id}) with roles admin + general.`);
process.exit(0);
