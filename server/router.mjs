import { HttpError } from './http.mjs';

/**
 * Tiny segment router. Patterns use `:name` for a captured path segment,
 * e.g. `/api/reports/:id/comments`.
 */
export function createRouter() {
  const routes = [];

  const add = (method, pattern, handler) => {
    routes.push({ method, parts: pattern.split('/').filter(Boolean), handler });
  };

  const match = (method, pathname) => {
    const parts = pathname.split('/').filter(Boolean);
    for (const route of routes) {
      if (route.method !== method) continue;
      if (route.parts.length !== parts.length) continue;

      const params = {};
      let matched = true;
      for (let index = 0; index < parts.length; index += 1) {
        const expected = route.parts[index];
        if (expected.startsWith(':')) {
          params[expected.slice(1)] = decodeURIComponent(parts[index]);
        } else if (expected !== parts[index]) {
          matched = false;
          break;
        }
      }
      if (matched) return { handler: route.handler, params };
    }
    return null;
  };

  return {
    get: (pattern, handler) => add('GET', pattern, handler),
    post: (pattern, handler) => add('POST', pattern, handler),
    put: (pattern, handler) => add('PUT', pattern, handler),
    patch: (pattern, handler) => add('PATCH', pattern, handler),
    delete: (pattern, handler) => add('DELETE', pattern, handler),
    match,
  };
}

export const requireUser = (ctx) => {
  if (!ctx.user) throw new HttpError(401, 'Please sign in to continue.');
  return ctx.user;
};

export const requireAdmin = (ctx) => {
  const user = requireUser(ctx);
  if (!ctx.roles.includes('admin')) throw new HttpError(403, 'Admin access required.');
  return user;
};
