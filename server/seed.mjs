/**
 * Seeds (or updates) the Godmode admin account and its institutional workspace.
 *
 * The password is read from the ADMIN_PASSWORD environment variable and is
 * hashed with scrypt before it touches the database. The plaintext value is
 * never written to disk, logged, or committed. When ADMIN_PASSWORD is omitted
 * an existing account is reused, which lets the institutional seed run without
 * handling the password again.
 *
 *   $env:ADMIN_PASSWORD = '...'; node server/seed.mjs
 */
import './load-env.mjs';
import { migrate } from './schema.mjs';
import { one, run, newId } from './db.mjs';
import { hashPassword } from './auth.mjs';

const email = (process.env.ADMIN_EMAIL || 'tanakazinyengere2@gmail.com').trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const displayName = (process.env.ADMIN_DISPLAY_NAME || 'Tanaka Zinyengere').trim();
const institutionName = (process.env.ADMIN_INSTITUTION || 'City of Harare').trim();
const departmentNames = (
  process.env.ADMIN_DEPARTMENTS ||
  'Roads and infrastructure|Water and sanitation|Waste management|Public lighting|Public works'
)
  .split('|')
  .map((name) => name.trim())
  .filter(Boolean);

if (password && password.length < 8) {
  console.error('[seed] ADMIN_PASSWORD must be at least 8 characters.');
  process.exit(1);
}

await migrate();

const now = new Date().toISOString();
let row = await one('SELECT * FROM users WHERE email = ? COLLATE NOCASE', [email]);

if (password) {
  const passwordHash = await hashPassword(password);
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
  }
  row = await one('SELECT * FROM users WHERE email = ? COLLATE NOCASE', [email]);
}

if (!row) {
  console.error(
    '[seed] No account exists for that email. Set ADMIN_PASSWORD to create it.'
  );
  process.exit(1);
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
await run('INSERT OR IGNORE INTO user_roles (id, user_id, role) VALUES (?, ?, ?)', [
  newId(),
  row.id,
  'municipality',
]);

// A default institution gives the Godmode account a working officer workspace:
// reports can be assigned to a real department from the first sign-in.
const slugify = (value) =>
  String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'institution';

const institutionHandle = slugify(institutionName);
let institution = await one('SELECT * FROM institutions WHERE handle = ?', [institutionHandle]);
if (!institution) {
  const id = newId();
  await run('INSERT INTO institutions (id, name, handle, city, country) VALUES (?, ?, ?, ?, ?)', [
    id,
    institutionName,
    institutionHandle,
    'Harare',
    'Zimbabwe',
  ]);
  institution = await one('SELECT * FROM institutions WHERE id = ?', [id]);
}

let primaryDepartment = null;
for (const name of departmentNames) {
  let department = await one(
    'SELECT * FROM departments WHERE institution_id = ? AND name = ?',
    [institution.id, name]
  );
  if (!department) {
    const id = newId();
    await run('INSERT INTO departments (id, institution_id, name) VALUES (?, ?, ?)', [
      id,
      institution.id,
      name,
    ]);
    department = await one('SELECT * FROM departments WHERE id = ?', [id]);
  }
  if (!primaryDepartment) primaryDepartment = department;
}

const membership = await one(
  'SELECT id FROM officer_memberships WHERE user_id = ? AND institution_id = ?',
  [row.id, institution.id]
);
if (!membership) {
  await run(
    `INSERT INTO officer_memberships (id, user_id, institution_id, department_id, role, status)
     VALUES (?, ?, ?, ?, 'institutional_admin', 'active')`,
    [newId(), row.id, institution.id, primaryDepartment?.id ?? null]
  );
}

console.log(
  `[seed] Godmode account ready: ${email} (${row.id}) with admin + general roles and institutional access to ${institutionName}.`
);
process.exit(0);
