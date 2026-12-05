import path from 'node:path';

// Loads the ignored .env file for the local server and scripts (Node 20.12+).
try {
  process.loadEnvFile(path.resolve(process.cwd(), '.env'));
} catch {
  // .env is optional in CI; environment variables can be supplied directly.
}
