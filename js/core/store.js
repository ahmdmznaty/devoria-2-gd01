/* ==========================================================
   STORE — the app's "database", kept in plain JS variables.
   ⚠️ No localStorage: refreshing the page resets everything
   back to the starting data in data/data.js.

   db.users     [{ id, name, email, password, color, plan, createdAt }]
   db.session   "sara@devoriamail.com"         ← signed in now
   db.accounts  ["sara@…", "omar@…"]           ← signed in on this device
   db.emails    [{ id, from, to[], subject, body, date, replyTo, status, sendAt }]
   db.boxes     { "sara@…": { emailId: { folder, read, starred, labels[], note } } }
   db.labels    { "sara@…": [{ id, name, color }] }
   db.drafts    { "sara@…": [{ id, to[], subject, body, replyTo, updatedAt }] }

   An email is stored ONCE in db.emails. Each person keeps their own
   view of it in db.boxes (folder, read, star, labels, private note).
   ========================================================== */

export const db = {
  users: [],
  session: null,
  accounts: [],
  emails: [],
  boxes: {},
  labels: {},
  drafts: {},
};

export function load(name) {
  return db[name];
}

/**
 * Replace a value. By default the app re-renders afterwards.
 * Pass { silent: true } when you don't want a re-render.
 */
export function save(name, value, { silent = false } = {}) {
  db[name] = value;
  if (!silent) notifyChange();
}

/** Change a value in place (the callback may also return a new value). */
export function update(name, fn, options) {
  const result = fn(db[name]);
  const next = result === undefined ? db[name] : result;
  save(name, next, options);
  return next;
}

/* Many changes in one action → one "dm:change" event → one re-render. */
let pending = false;
export function notifyChange() {
  if (pending) return;
  pending = true;
  queueMicrotask(() => {
    pending = false;
    window.dispatchEvent(new CustomEvent('dm:change'));
  });
}
