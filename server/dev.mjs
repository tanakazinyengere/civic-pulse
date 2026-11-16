import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './index.mjs';

/**
 * One-command dev stack: the Turso-backed API starts in this Node process and
 * Vite runs as a child process. Keeping the API out of Vite's config bundle
 * avoids the bundler touching server code and restarting on every edit.
 */
await startServer();

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const viteBin = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');

// Spawn Vite with the same Node binary instead of a shell, so arguments are
// passed through unchanged on every platform.
const vite = spawn(process.execPath, [viteBin, ...process.argv.slice(2)], {
  cwd: root,
  stdio: 'inherit',
});

const shutdown = () => {
  vite.kill();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

vite.on('exit', (code) => process.exit(code ?? 0));
