/* ==========================================================
   SEARCH SERVICE — search operators, like real email services
   from:omar  to:sara  label:design  is:unread  is:starred
   has:note   in:inbox|sent|trash|all  newer:1d|7d|30d   "exact words"
   ========================================================== */
import * as Labels from './labels.js';
import { person } from './mail.js';

const KEYS = ['from', 'to', 'label', 'in', 'newer'];
const DAYS = { '1d': 1, '7d': 7, '30d': 30 };
const IN_NAMES = { inbox: 'Inbox', sent: 'Sent', trash: 'Trash', all: 'All mail' };
const NEWER_NAMES = { '1d': 'Last 24 hours', '7d': 'Last 7 days', '30d': 'Last 30 days' };
const IS_NAMES = { unread: 'Unread', read: 'Read', starred: 'Starred' };

export function emptyQuery() {
  return { words: [], from: '', to: '', label: '', in: '', newer: '', is: [], has: [] };
}

export function parseQuery(q = '') {
  const p = emptyQuery();
  for (const m of String(q).matchAll(/(\w+):("[^"]*"|\S+)|"([^"]*)"|(\S+)/g)) {
    if (m[1]) {
      const key = m[1].toLowerCase();
      const value = m[2].replace(/^"|"$/g, '').toLowerCase();
      if (KEYS.includes(key)) p[key] = value;
      else if (key === 'is') p.is.push(value);
      else if (key === 'has') p.has.push(value);
      else p.words.push(m[0].toLowerCase());
    } else {
      p.words.push((m[3] ?? m[4]).toLowerCase());
    }
  }
  return p;
}

export function buildQuery(p) {
  const wrap = (v) => (/\s/.test(v) ? `"${v}"` : v);
  const parts = [];
  KEYS.forEach((k) => { if (p[k]) parts.push(`${k}:${wrap(p[k])}`); });
  p.is.forEach((v) => parts.push(`is:${v}`));
  p.has.forEach((v) => parts.push(`has:${v}`));
  if (p.words.length) parts.push(p.words.join(' '));
  return parts.join(' ').trim();
}

export function matches(email, p) {
  const where = p.in;
  if (where === 'inbox' && email.folder !== 'inbox') return false;
  if (where === 'sent' && email.folder !== 'sent') return false;
  if (where === 'trash' && email.folder !== 'trash') return false;
  if (!where && (email.folder === 'trash' || email.folder === 'scheduled')) return false;

  const name = (a) => person(a).name.toLowerCase();
  const recipients = email.to;

  if (p.from && !(email.from.includes(p.from) || name(email.from).includes(p.from))) return false;
  if (p.to && !recipients.some((a) => a.includes(p.to) || name(a).includes(p.to))) return false;
  if (p.label) {
    const label = Labels.findBySlug(p.label);
    if (!label || !email.labels?.includes(label.id)) return false;
  }
  if (p.newer && DAYS[p.newer] && new Date(email.date) < Date.now() - DAYS[p.newer] * 864e5) return false;
  if (p.is.includes('unread') && email.read) return false;
  if (p.is.includes('read') && !email.read) return false;
  if (p.is.includes('starred') && !email.starred) return false;
  if (p.has.includes('note') && !email.note?.trim()) return false;

  if (p.words.length) {
    const hay = [email.subject, email.body, email.note, email.from, name(email.from), ...recipients, ...recipients.map(name)]
      .join(' ').toLowerCase();
    if (!p.words.every((w) => hay.includes(w))) return false;
  }
  return true;
}

/** Human-readable chips for the results header; each chip knows the query without it. */
export function describe(p) {
  const chips = [];
  const without = (change) => { const copy = structuredClone(p); change(copy); return buildQuery(copy); };

  if (p.words.length) chips.push({ label: `“${p.words.join(' ')}”`, query: without((c) => { c.words = []; }) });
  if (p.from) chips.push({ label: `From: ${p.from}`, query: without((c) => { c.from = ''; }) });
  if (p.to) chips.push({ label: `To: ${p.to}`, query: without((c) => { c.to = ''; }) });
  if (p.label) {
    const label = Labels.findBySlug(p.label);
    chips.push({ label: `Label: ${label?.name || p.label}`, color: label?.color, query: without((c) => { c.label = ''; }) });
  }
  if (p.in) chips.push({ label: `In: ${IN_NAMES[p.in] || p.in}`, query: without((c) => { c.in = ''; }) });
  if (p.newer) chips.push({ label: NEWER_NAMES[p.newer] || p.newer, query: without((c) => { c.newer = ''; }) });
  p.is.forEach((v) => chips.push({ label: IS_NAMES[v] || `is:${v}`, query: without((c) => { c.is = c.is.filter((x) => x !== v); }) }));
  p.has.forEach((v) => chips.push({ label: v === 'note' ? 'Has a note' : `has:${v}`, query: without((c) => { c.has = c.has.filter((x) => x !== v); }) }));
  return chips;
}
