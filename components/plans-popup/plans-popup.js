/* ==========================================================
   14 · PLANS POPUP                               (dummy for now)
   Keep this export: openPlans()
   ========================================================== */
import { clone } from '../../js/core/dom.js';
import { openModal } from '../modal/modal.js';

export function openPlans() {
  openModal({ title: 'Plans & storage', body: clone('tpl-plans'), wide: true, actions: [{ label: 'Close', kind: 'primary' }] });
}
