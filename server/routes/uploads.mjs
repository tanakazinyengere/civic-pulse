import { one, run, newId } from '../db.mjs';
import { HttpError } from '../http.mjs';
import { requireUser } from '../router.mjs';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_BYTES = 4 * 1024 * 1024;

const parseDataUrl = (dataUrl) => {
  const match = /^data:([^;,]+);base64,(.+)$/s.exec(String(dataUrl || ''));
  if (!match) throw new HttpError(400, 'Upload must be a base64 data URL.');
  return { mimeType: match[1].toLowerCase(), buffer: Buffer.from(match[2], 'base64') };
};

export function register(router) {
  router.post('/api/uploads', async (ctx) => {
    const user = requireUser(ctx);
    const { mimeType, buffer } = parseDataUrl(ctx.body?.dataUrl);

    if (!ALLOWED_MIME.has(mimeType)) {
      throw new HttpError(415, 'Only JPEG, PNG, WebP or GIF images can be uploaded.');
    }
    if (buffer.length === 0) throw new HttpError(400, 'That image is empty.');
    if (buffer.length > MAX_BYTES) throw new HttpError(413, 'Images must be smaller than 4 MB.');

    const id = newId();
    const filename = String(ctx.body?.filename || 'upload').slice(0, 160);

    await run(
      `INSERT INTO uploads (id, user_id, filename, mime_type, byte_size, data)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, user.id, filename, mimeType, buffer.length, buffer]
    );

    return { id, url: `/api/uploads/${id}` };
  });

  router.get('/api/uploads/:id', async (ctx) => {
    const row = await one('SELECT mime_type, data FROM uploads WHERE id = ?', [ctx.params.id]);
    if (!row) throw new HttpError(404, 'Image not found.');

    const buffer = Buffer.from(row.data);
    ctx.res.writeHead(200, {
      'Content-Type': row.mime_type,
      'Content-Length': buffer.length,
      'Cache-Control': 'public, max-age=31536000, immutable',
    });
    ctx.res.end(buffer);
    return undefined;
  });
}
