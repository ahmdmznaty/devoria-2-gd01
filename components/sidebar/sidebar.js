/* ==========================================================
   02 · SIDEBAR                                   (dummy for now)
   Keep these exports: init(), render(active)
   ========================================================== */
import { $, fill } from '../../js/core/dom.js';

export function init() {
  // TODO: compose button, label edit/delete, "Get more storage" → openPlans()
}

/** active: 'inbox' | 'sent' | … | 'contacts' | 'label:<id>' */
export function render(active) {
  fill($('.sidebar-dummy'), { active: active ? `Active: ${active}` : '' });
}
