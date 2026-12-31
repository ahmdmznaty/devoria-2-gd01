/* ==========================================================
   DRAFTS SERVICE — messages you started but didn't send
   ========================================================== */
import { load, update } from '../core/store.js';
import { uid } from '../core/utils.js';
import { currentUser } from './auth.js';

const owner = () => currentUser()?.email;

export const list = (email = owner()) =>
  (load('drafts')[email] || []).slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

export const get = (id) => list().find((d) => d.id === id) || null;

export const isEmpty = (d = {}) =>
  !(d.to?.length || d.subject?.trim() || d.body?.trim());

/** Create or update a draft. Returns the saved draft. */
export function save(data, email = owner()) {
  const draft = {
    id: data.id || uid('d_'),
    to: data.to || [],
    subject: data.subject || '',
    body: data.body || '',
    replyTo: data.replyTo || null,
    updatedAt: new Date().toISOString(),
  };
  update('drafts', (all) => {
    const mine = (all[email] ||= []);
    const i = mine.findIndex((d) => d.id === draft.id);
    if (i >= 0) mine[i] = draft; else mine.push(draft);
  });
  return draft;
}

export function remove(ids) {
  const list_ = [].concat(ids);
  update('drafts', (all) => { all[owner()] = (all[owner()] || []).filter((d) => !list_.includes(d.id)); });
}
