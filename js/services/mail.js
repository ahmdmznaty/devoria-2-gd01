/* ==========================================================
   MAIL SERVICE — send, schedule, list, read, star, label, note, trash
   ========================================================== */
import { load, update } from '../core/store.js';
import { uid, firstName, byteSize } from '../core/utils.js';
import { currentUser, findUser } from './auth.js';
import * as Plans from './plans.js';
import * as Drafts from './drafts.js';
import { parseQuery, matches } from './search.js';

export const SYSTEM = { name: 'DevoriaMail Team', email: 'team@devoriamail.com', color: '#2E6BF0', system: true };
export const PAGE_SIZE = 15;

function me() {
  const user = currentUser();
  if (!user) throw new Error('You are not signed in.');
  return user.email;
}

const blankState = () => ({ folder: 'inbox', read: false, starred: false, labels: [], note: '' });

/* ---------- per-user state (dm_boxes) ---------- */
function stateOf(owner, id) {
  return load('boxes')[owner]?.[id];
}

/** Change the state of one or many of MY emails in one save. */
function patch(ids, fn, options) {
  const owner = me();
  update('boxes', (boxes) => {
    const box = (boxes[owner] ||= {});
    [].concat(ids).forEach((id) => { if (box[id]) fn(box[id], id); });
  }, options);
}

/** Every email the user can see, merged with their own state. Newest first. */
export function mailbox(owner = me()) {
  const box = load('boxes')[owner] || {};
  return load('emails')
    .filter((e) => box[e.id])
    .map((e) => ({ ...e, ...box[e.id] }))
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Who is behind an address: a user, the system, or unknown. */
export function person(address) {
  if (address === SYSTEM.email) return SYSTEM;
  return findUser(address) || { name: address, email: address };
}

export function parseRecipients(value = '') {
  if (Array.isArray(value)) return [...new Set(value.map((s) => String(s).trim().toLowerCase()).filter(Boolean))];
  return [...new Set(String(value).split(/[,;\s]+/).map((s) => s.trim().toLowerCase()).filter(Boolean))];
}

/* ---------- compose validation ---------- */
function normalize({ to = [], subject = '', body = '' }) {
  const t = parseRecipients(to);

  if (!t.length) throw new Error('Add at least one recipient.');
  const unknown = t.filter((a) => !findUser(a));
  if (unknown.length) throw new Error(`No DevoriaMail account for: ${unknown.join(', ')}`);
  if (!subject.trim() && !body.trim()) throw new Error('Write a subject or a message before sending.');

  return { to: t, subject: subject.trim() || '(no subject)', body: body.trim() };
}

function checkQuota(owner, email) {
  const plan = Plans.planOf(owner);
  if (Plans.usage(owner) + byteSize(email) > plan.quota) {
    throw new Error(`Your ${plan.name} storage is full. Empty Trash or upgrade your plan to keep sending.`);
  }
}

/** Put a sent email into the sender's Sent and every recipient's Inbox. */
function deliver(email) {
  const ready = { ...email, status: 'sent' };
  update('emails', (list) => {
    const i = list.findIndex((e) => e.id === ready.id);
    if (i >= 0) list[i] = ready; else list.push(ready);
  });
  update('boxes', (boxes) => {
    const senderBox = (boxes[ready.from] ||= {});
    senderBox[ready.id] = { ...blankState(), ...(senderBox[ready.id] || {}), folder: 'sent', read: true };
    ready.to.forEach((address) => {
      (boxes[address] ||= {})[ready.id] = { ...blankState(), read: address === ready.from };
    });
  });
  return ready;
}

/* ---------- send & schedule ---------- */
export function send(data) {
  const from = me();
  const email = { id: uid('m_'), from, ...normalize(data), date: new Date().toISOString(), replyTo: data.replyTo || null, status: 'sent' };
  checkQuota(from, email);
  deliver(email);
  if (data.draftId) Drafts.remove(data.draftId);
  return email;
}

export function schedule(data, sendAt) {
  const from = me();
  const when = new Date(sendAt);
  if (Number.isNaN(when.getTime()) || when - Date.now() < 30_000) throw new Error('Pick a time at least one minute from now.');

  const plan = Plans.planOf(from);
  if (plan.maxScheduled && list({ type: 'scheduled' }).length >= plan.maxScheduled) {
    throw new Error(`The ${plan.name} plan can schedule up to ${plan.maxScheduled} emails at a time. Upgrade for more.`);
  }

  const email = { id: uid('m_'), from, ...normalize(data), date: when.toISOString(), sendAt: when.toISOString(), replyTo: data.replyTo || null, status: 'scheduled' };
  checkQuota(from, email);
  update('emails', (list_) => { list_.push(email); });
  update('boxes', (boxes) => { (boxes[from] ||= {})[email.id] = { ...blankState(), folder: 'scheduled', read: true }; });
  if (data.draftId) Drafts.remove(data.draftId);
  return email;
}

/** Called every few seconds by app.js — sends scheduled emails that are due. */
export function deliverDue() {
  const now = new Date().toISOString();
  const due = load('emails').filter((e) => e.status === 'scheduled' && e.sendAt <= now);
  return due.map((e) => deliver({ ...e, date: e.sendAt }));
}

export function sendNow(id) {
  const email = load('emails').find((e) => e.id === id && e.status === 'scheduled');
  if (email) deliver({ ...email, date: new Date().toISOString() });
}

/** Cancel a scheduled email: it becomes a draft again. */
export function cancelSchedule(id) {
  const owner = me();
  const email = load('emails').find((e) => e.id === id && e.status === 'scheduled');
  if (!email) return null;
  const draft = Drafts.save({ to: email.to, subject: email.subject, body: email.body, replyTo: email.replyTo });
  update('emails', (list_) => list_.filter((e) => e.id !== id));
  update('boxes', (boxes) => { delete boxes[owner]?.[id]; });
  return draft;
}

/* ---------- reading ---------- */

/**
 * view: { type: 'inbox'|'starred'|'sent'|'scheduled'|'trash'|'label'|'search', id?, q? }
 * tab (inbox only): 'all' | 'unread' | 'starred' | 'notes'
 */
export function list(view, tab = 'all') {
  const all = mailbox();
  let out;
  switch (view.type) {
    case 'inbox':     out = all.filter((e) => e.folder === 'inbox'); break;
    case 'starred':   out = all.filter((e) => e.starred && ['inbox', 'sent'].includes(e.folder)); break;
    case 'sent':      out = all.filter((e) => e.folder === 'sent'); break;
    case 'scheduled': out = all.filter((e) => e.folder === 'scheduled').sort((a, b) => a.sendAt.localeCompare(b.sendAt)); break;
    case 'trash':     out = all.filter((e) => e.folder === 'trash'); break;
    case 'label':     out = all.filter((e) => e.labels?.includes(view.id) && ['inbox', 'sent'].includes(e.folder)); break;
    case 'search': {
      const parsed = parseQuery(view.q);
      out = all.filter((e) => matches(e, parsed));
      break;
    }
    default: out = [];
  }
  if (tab === 'unread') out = out.filter((e) => !e.read);
  if (tab === 'starred') out = out.filter((e) => e.starred);
  if (tab === 'notes') out = out.filter((e) => e.note?.trim());
  return out;
}

export function get(id) {
  return mailbox().find((e) => e.id === id) || null;
}

/** Numbers for the sidebar badges. */
export function counts() {
  const all = mailbox();
  const live = all.filter((e) => ['inbox', 'sent'].includes(e.folder));
  const byLabel = {};
  live.forEach((e) => (e.labels || []).forEach((l) => {
    byLabel[l] = byLabel[l] || { total: 0, unread: 0 };
    byLabel[l].total++;
    if (!e.read) byLabel[l].unread++;
  }));
  return {
    inbox: all.filter((e) => e.folder === 'inbox' && !e.read).length,
    scheduled: all.filter((e) => e.folder === 'scheduled').length,
    trash: all.filter((e) => e.folder === 'trash').length,
    drafts: Drafts.list().length,
    labels: byLabel,
  };
}

/* ---------- actions (accept one id or an array of ids) ---------- */
export function markRead(ids, read = true) {
  const owner = me();
  const needed = [].concat(ids).filter((id) => stateOf(owner, id) && stateOf(owner, id).read !== read);
  if (needed.length) patch(needed, (s) => { s.read = read; });
}

export const setStar = (ids, starred) => patch(ids, (s) => { s.starred = starred; });

export function toggleStar(id) {
  const starred = !stateOf(me(), id)?.starred;
  setStar(id, starred);
  return starred;
}

export const trash = (ids) => patch(ids, (s) => {
  if (s.folder !== 'trash') { s.prevFolder = s.folder; s.folder = 'trash'; }
});

export const restore = (ids) => patch(ids, (s) => {
  s.folder = s.prevFolder || 'inbox';
  delete s.prevFolder;
});

export function deleteForever(ids) {
  const owner = me();
  update('boxes', (boxes) => { [].concat(ids).forEach((id) => delete boxes[owner]?.[id]); });
  // An email nobody has anymore is removed completely (frees storage).
  const used = new Set(Object.values(load('boxes')).flatMap(Object.keys));
  update('emails', (list_) => list_.filter((e) => used.has(e.id)));
}

export const emptyTrash = () => deleteForever(list({ type: 'trash' }).map((e) => e.id));

export const setLabel = (ids, labelId, on, options) => patch(ids, (s) => {
  const labels = new Set(s.labels || []);
  if (on) labels.add(labelId); else labels.delete(labelId);
  s.labels = [...labels];
}, options);

/** Private note — saved silently while typing. */
export const setNote = (id, note) => patch(id, (s) => { s.note = note; }, { silent: true });

export function removeLabelEverywhere(labelId) {
  const owner = me();
  update('boxes', (boxes) => {
    Object.values(boxes[owner] || {}).forEach((s) => { s.labels = (s.labels || []).filter((l) => l !== labelId); });
  });
}

/* ---------- seeding (welcome email, demo data) ---------- */

/**
 * Insert a ready-made email without validation.
 * `states` lets you set e.g. { "sara@…": { read: true, labels: [...] } }
 */
export function importEmail({ from, to = [], subject, body, date, replyTo = null }, states = {}) {
  const email = { id: uid('m_'), from, to, subject, body, date: date || new Date().toISOString(), replyTo, status: 'sent' };
  update('emails', (list_) => { list_.push(email); });
  update('boxes', (boxes) => {
    if (from !== SYSTEM.email) (boxes[from] ||= {})[email.id] = { ...blankState(), folder: 'sent', read: true };
    to.forEach((a) => { (boxes[a] ||= {})[email.id] = { ...blankState(), read: a === from }; });
    Object.entries(states).forEach(([owner, extra]) => {
      if (boxes[owner]?.[email.id]) Object.assign(boxes[owner][email.id], extra);
    });
  });
  return email;
}

export function seedWelcome(user) {
  const name = firstName(user.name);
  return importEmail({
    from: SYSTEM.email,
    to: [user.email],
    subject: `Welcome to DevoriaMail, ${name} 👋`,
    body: `Hi ${name},

Your new address is ready: **${user.email}**

## Things to try
- **Compose** an email to a teammate — find people in *Contacts*.
- Write with **Markdown**: bold, _italic_, lists, quotes and [links](https://devoria-one.vercel.app).
- **Schedule** an email from the arrow next to *Send*.
- Add **labels** to organise your inbox, and private **notes** to any email.
- Add a second account and **switch** between them from your avatar.

> A good email has a clear subject, a short greeting, one main idea, and a polite closing.

Happy emailing,
**The DevoriaMail Team**`,
  });
}
