/* ==========================================================
   LABELS SERVICE — colored labels that filter the inbox
   ========================================================== */
import { load, update } from '../core/store.js';
import { uid } from '../core/utils.js';
import { currentUser } from './auth.js';
import { planOf } from './plans.js';
import { removeLabelEverywhere } from './mail.js';

export const LABEL_COLORS = ['#2E6BF0', '#6B3DF2', '#14C9D6', '#12A877', '#F5A524', '#E5484D', '#EC4899', '#64748B'];

const owner = () => currentUser()?.email;

export const slug = (name = '') => name.trim().toLowerCase().replace(/\s+/g, '-');
export const list = () => load('labels')[owner()] || [];
export const find = (id) => list().find((l) => l.id === id);
export const findBySlug = (s) => list().find((l) => slug(l.name) === slug(s));

function validate(name, ignoreId = null) {
  const clean = String(name || '').trim().replace(/\s+/g, ' ');
  if (!clean) throw new Error('Label name cannot be empty.');
  if (clean.length > 20) throw new Error('Keep label names under 20 characters.');
  if (list().some((l) => l.id !== ignoreId && slug(l.name) === slug(clean))) throw new Error('You already have a label with this name.');
  return clean;
}

export function create(name, color = LABEL_COLORS[0]) {
  const plan = planOf();
  if (plan.maxLabels && list().length >= plan.maxLabels) {
    throw new Error(`The ${plan.name} plan allows ${plan.maxLabels} labels. Upgrade your plan for more.`);
  }
  const label = { id: uid('l_'), name: validate(name), color };
  update('labels', (all) => { (all[owner()] ||= []).push(label); });
  return label;
}

export function edit(id, { name, color }) {
  const clean = validate(name, id);
  update('labels', (all) => {
    const label = (all[owner()] || []).find((l) => l.id === id);
    if (label) Object.assign(label, { name: clean, color });
  });
}

/** Deleting a label removes it from every email (the emails stay). */
export function remove(id) {
  removeLabelEverywhere(id);
  update('labels', (all) => { all[owner()] = (all[owner()] || []).filter((l) => l.id !== id); });
}
