import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { migrate } from './db.mjs';
import { applyCors, error, HttpError, json, readJsonBody } from './http.mjs';
import { bearerToken, getRoles, readSessionUser } from './auth.mjs';
import { createRouter } from './router.mjs';

import { register as registerAccounts } from './routes/accounts.mjs';
import { register as registerReports } from './routes/reports.mjs';
import { register as registerSocial } from './routes/social.mjs';
import { register as registerOrganisations } from './routes/organisations.mjs';
import { register as registerApplications } from './routes/applications.mjs';
import { register as registerCommunity } from './routes/community.mjs';
import { register as registerOfficers } from './routes/officers.mjs';
import { register as registerUploads } from './routes/uploads.mjs';

const router = createRouter();
registerAccounts(router);
registerReports(router);
registerSocial(router);
registerOrganisations(router);
registerApplications(router);
registerCommunity(router);
registerOfficers(router);
registerUploads(router);

let server = null;

export async function startServer() {
  if (server) return server;

  const port = Number(process.env.API_PORT) || 8787;
  const host = process.env.API_HOST || '127.0.0.1';

  await migrate();

  server = http.createServer(async (req, res) => {
    applyCors(res);

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (url.pathname === '/api/health') {
      json(res, 200, { ok: true, service: 'civic-pulse-api' });
      return;
    }

    const matched = router.match(req.method || 'GET', url.pathname);
    if (!matched) {
      error(res, 404, 'Not found.');
      return;
    }

    try {
      const token = bearerToken(req);
      const user = await readSessionUser(token);
      const roles = user ? await getRoles(user.id) : [];
      const body =
        req.method === 'GET' || req.method === 'DELETE' ? {} : await readJsonBody(req);

      const result = await matched.handler({
        req,
        res,
        params: matched.params,
        query: url.searchParams,
        body,
        user,
        roles,
        token,
      });

      // Uploads write the response themselves.
      if (!res.headersSent) json(res, 200, result ?? { ok: true });
    } catch (cause) {
      if (res.headersSent) {
        res.end();
        return;
      }
      if (cause instanceof HttpError) {
        error(res, cause.status, cause.message, cause.details);
        return;
      }
      console.error(`[api] ${req.method} ${url.pathname}`, cause);
      error(res, 500, 'Something went wrong on the server.');
    }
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
