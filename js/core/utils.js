/* ==========================================================
   UTILS — small helpers used everywhere
   ========================================================== */
import { stripMarkdown } from './markdown.js';

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const uid = (prefix = '') =>
  prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** Always escape user text before putting it in HTML (prevents XSS). */
export function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

/** Escape, then wrap every search word in <mark>. */
export function highlight(text, words = []) {
  let safe = escapeHtml(text);
  const list = [].concat(words).filter((w) => w && w.length > 1);
  if (!list.length) return safe;
  const pattern = list.map((w) => escapeHtml(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  return safe.replace(new RegExp(`(${pattern})(?![^<]*>)`, 'gi'), '<mark>$1</mark>');
}

/** short: "14:05" today · "12 Dec" · "12/12/2025"   long: "Tue, 12 Dec 2026, 14:05" */
export function formatDate(iso, style = 'short') {
  const d = new Date(iso);
  const now = new Date();
  if (style === 'long') {
    return d.toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  if (style === 'time') return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  if (d.getFullYear() === now.getFullYear()) return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
  return d.toLocaleDateString();
}

/** "3 hours ago", "in 2 days" */
export function relativeTime(iso) {
  const diff = (new Date(iso) - Date.now()) / 1000;
  const abs = Math.abs(diff);
  const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const [unit, secs] of units) if (abs >= secs) return rtf.format(Math.round(diff / secs), unit);
  return diff > 0 ? 'in a moment' : 'just now';
}

/** Size in bytes of a string or object (UTF-8). */
export const byteSize = (value) => new TextEncoder().encode(typeof value === 'string' ? value : JSON.stringify(value)).length;

export function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1).replace(/\.0$/, '')} KB`;
  return `${(n / 1048576).toFixed(2).replace(/\.?0+$/, '')} MB`;
}

export function debounce(fn, ms = 200) {
  let timer;
  return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms); };
}

export const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

export function initials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || '').join('') || '?';
}

const PALETTE = ['#2E6BF0', '#6B3DF2', '#14C9D6', '#0EA5A4', '#F59E0B', '#EF4444', '#EC4899', '#10B981'];
export function colorFor(key = '') {
  let hash = 0;
  for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}

export function snippet(text = '', max = 140) {
  const flat = stripMarkdown(text).replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max)}…` : flat;
}

export const firstName = (name = '') => name.trim().split(/\s+/)[0] || name;
export const plural = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;
export const isTyping = (el) => !!el && ((el.tagName === 'INPUT' && !['checkbox', 'radio', 'button'].includes(el.type)) || ['TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable);
