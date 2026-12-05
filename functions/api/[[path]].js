// The Civic Pulse API on Cloudflare Pages: the same routes as the local server (server/), talking to Turso.
// Needs the project variables TURSO_DATABASE_URL and TURSO_AUTH_TOKEN and the nodejs_compat flag.
import { configure } from '../../server/db.mjs';
import { handle } from '../../server/app.mjs';
import { HttpError } from '../../server/http.mjs';

const MAX_BODY_CHARS = 8 * 1024 * 1024;

export async function onRequest({ request, env }) {
  if (!env.TURSO_DATABASE_URL || !env.TURSO_AUTH_TOKEN) {
    return Response.json({ error: 'The database is not connected yet.' }, { status: 503 });
  }
  configure({ url: env.TURSO_DATABASE_URL, authToken: env.TURSO_AUTH_TOKEN });

  const url = new URL(request.url);
  const headers = Object.fromEntries(request.headers);
  const req = { method: request.method, url: url.pathname + url.search, headers, socket: { remoteAddress: headers['cf-connecting-ip'] } };

  const out = { status: 200, headers: new Headers(), body: null };
  const res = {
    headersSent: false,
    setHeader(name, value) { out.headers.set(name, String(value)); },
    writeHead(status, extra = {}) {
      out.status = status;
      for (const [name, value] of Object.entries(extra)) out.headers.set(name, String(value));
      this.headersSent = true;
    },
    end(body) { out.body = body ?? null; },
  };
  const readBody = async () => {
    const text = await request.text();
    if (text.length > MAX_BODY_CHARS) throw new HttpError(413, 'That file is too large.');
    if (!text) return {};
    try { return JSON.parse(text); } catch { throw new HttpError(400, 'Invalid JSON body.'); }
  };

  await handle(req, res, url, readBody);
  out.headers.delete('content-length');
  return new Response(out.status === 204 ? null : out.body, { status: out.status, headers: out.headers });
}
