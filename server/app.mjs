import { applyCors, error, HttpError, json } from './http.mjs';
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

/** One API request, whether it arrives at the local Node server or at Cloudflare. */
export async function handle(req, res, url, readBody) {
  applyCors(res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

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
      req.method === 'GET' || req.method === 'DELETE' ? {} : await readBody();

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
}
