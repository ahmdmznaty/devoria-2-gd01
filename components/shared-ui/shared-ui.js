/* ==========================================================
   SHARED UI — tiny helpers every component can use.
   ========================================================== */
import { initials } from '../../js/core/utils.js';

/** Fill an existing <span class="avatar"> with a person's initials and color. */
export function setAvatar(el, person = {}) {
  el.textContent = initials(person.name || person.email || '?');
  el.style.setProperty('--c', person.color || '#2E6BF0');
  el.classList.toggle('avatar--brand', !!person.system);
  el.title = person.name || '';
}

/** Set a .plan-pill to "free", "plus" or "pro". */
export function setPlanPill(el, planId = 'free') {
  el.textContent = planId;
  el.className = `plan-pill plan-pill--${planId}`;
}

/** Set a .meter fill to a percent (0–100) and color it when almost full. */
export function setMeter(el, percent) {
  const p = Math.min(100, Math.max(0, percent));
  el.querySelector('.meter__fill').style.width = `${Math.max(p, 1.5)}%`;
  el.classList.toggle('is-warn', p >= 75 && p < 95);
  el.classList.toggle('is-full', p >= 95);
}
