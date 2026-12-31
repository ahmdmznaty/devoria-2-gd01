/* ==========================================================
   ROUTER — hash router with query strings
   #/mail/inbox?page=2&tab=unread   ·   #/email/m_abc
   Hash routes work on any static host (Vercel) with zero config.
   ========================================================== */

const routes = [];
let notFound = () => {};

export function route(pattern, handler) {
  routes.push({ pattern, handler });
}

export function fallback(handler) {
  notFound = handler;
}

export function parseHash(hash = location.hash) {
  const raw = hash.replace(/^#/, '') || '/mail/inbox';
  const [path, qs = ''] = raw.split('?');
  return { path, query: Object.fromEntries(new URLSearchParams(qs)) };
}

/** buildHash('/mail/inbox', { page: 2, open: '' }) → "#/mail/inbox?page=2" */
export function buildHash(path, query = {}) {
  const clean = Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== false);
  const qs = new URLSearchParams(clean).toString();
  return `#${path}${qs ? `?${qs}` : ''}`;
}

export const currentPath = () => parseHash().path;
export const currentQuery = () => parseHash().query;

/** navigate('#/explore') or navigate('/mail/inbox', { page: 2 }) */
export function navigate(target, query) {
  const hash = query ? buildHash(target, query) : (target.startsWith('#') ? target : `#${target}`);
  if (location.hash === hash) resolve();
  else location.hash = hash;
}

/** Change only some query values of the current route. */
export function patchQuery(patch) {
  const { path, query } = parseHash();
  navigate(path, { ...query, ...patch });
}

export function resolve() {
  const { path, query } = parseHash();
  for (const { pattern, handler } of routes) {
    const match = path.match(pattern);
    if (match) return handler({ params: match.slice(1).map(decodeURIComponent), query, path });
  }
  return notFound(path);
}

export function startRouter() {
  window.addEventListener('hashchange', resolve);
  resolve();
}

/* Remember the last list page: the email page uses it for "Back",
   "3 of 22" and the previous / next arrows. */
let lastList = { hash: '#/mail/inbox', title: 'Inbox', ids: [] };
export const getLastList = () => lastList;
export const setLastList = (hash, title, ids = []) => { lastList = { hash, title, ids }; };
