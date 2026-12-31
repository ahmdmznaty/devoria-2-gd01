/* ==========================================================
   PLANS SERVICE — storage plans and usage (simulated, no payment)
   ========================================================== */
import { load } from '../core/store.js';
import { byteSize, formatBytes } from '../core/utils.js';
import { currentUser, findUser, updateMe } from './auth.js';

const KB = 1024;

export const PLANS = [
  {
    id: 'free', name: 'Free', price: 0, quota: 64 * KB, maxLabels: 5, maxScheduled: 3, icon: 'mail',
    tagline: 'Everything you need to get started.',
    features: ['64 KB mailbox storage', 'Up to 5 labels', 'Schedule up to 3 emails', 'Private notes & Markdown'],
  },
  {
    id: 'plus', name: 'Plus', price: 3, quota: 256 * KB, maxLabels: 20, maxScheduled: 20, icon: 'zap', popular: true,
    tagline: 'For busy engineers and team leads.',
    features: ['256 KB mailbox storage', 'Up to 20 labels', 'Schedule up to 20 emails', 'Everything in Free'],
  },
  {
    id: 'pro', name: 'Pro', price: 8, quota: 1024 * KB, maxLabels: 0, maxScheduled: 0, icon: 'crown',
    tagline: 'No limits. Maximum space.',
    features: ['1 MB mailbox storage', 'Unlimited labels', 'Unlimited scheduled emails', 'Everything in Plus'],
  },
];

export const getPlan = (id) => PLANS.find((p) => p.id === id) || PLANS[0];
export const planOf = (email = currentUser()?.email) => getPlan(findUser(email)?.plan);

/** Storage used: every email in the mailbox (Trash too) + drafts. */
export function usageBreakdown(email = currentUser()?.email) {
  const box = load('boxes')[email] || {};
  const emails = load('emails').filter((e) => box[e.id]);
  const drafts = load('drafts')[email] || [];
  const mail = emails.reduce((sum, e) => sum + byteSize(e) + byteSize(box[e.id]), 0);
  const draftBytes = drafts.reduce((sum, d) => sum + byteSize(d), 0);
  return { mail, drafts: draftBytes, total: mail + draftBytes };
}

export const usage = (email) => usageBreakdown(email).total;

export function choose(planId) {
  const plan = getPlan(planId);
  const used = usage();
  if (used > plan.quota) {
    throw new Error(`You are using ${formatBytes(used)} — more than ${plan.name} allows (${formatBytes(plan.quota)}). Empty Trash or delete emails first.`);
  }
  const labelCount = (load('labels')[currentUser().email] || []).length;
  if (plan.maxLabels && labelCount > plan.maxLabels) {
    throw new Error(`${plan.name} allows ${plan.maxLabels} labels and you have ${labelCount}. Delete some labels first.`);
  }
  updateMe({ plan: plan.id });
  return plan;
}
