import './load-env.mjs';
import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { migrate } from './schema.mjs';
import { readJsonBody } from './http.mjs';
import { handle } from './app.mjs';

let server = null;

export async function startServer() {
  if (server) return server;

  const port = Number(process.env.API_PORT) || 8787;
  const host = process.env.API_HOST || '127.0.0.1';

  await migrate();

  server = http.createServer((req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    return handle(req, res, url, () => readJsonBody(req));
  });

  await new Promise((resolve, reject) => {
    const onError = (cause) => {
      if (cause && cause.code === 'EADDRINUSE') {
        console.warn(`[api] port ${port} is already in use — assuming the API is running.`);
        server = null;
        resolve(undefined);
        return;
      }
      reject(cause);
    };

    server.once('error', onError);
    server.listen(port, host, () => {
      server.off('error', onError);
      resolve(undefined);
    });
  });

  if (server) console.log(`[api] Civic Pulse API listening on http://${host}:${port}`);
  return server;
}

export function stopServer() {
  if (!server) return;
  server.close();
  server = null;
}

const isDirectRun =
  process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url;

if (isDirectRun) {
  startServer().catch((cause) => {
    console.error('[api] failed to start:', cause);
    process.exit(1);
  });
}
