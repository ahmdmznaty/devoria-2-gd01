/* ==========================================================
   04 · ACCOUNT MENU                              (dummy for now)
   Keep these exports: init(), toggleAccountMenu(), closeAccountMenu()
   ========================================================== */
import { $ } from '../../js/core/dom.js';

const menu = () => $('.account-dummy');

export function closeAccountMenu() { menu().hidden = true; }
export function toggleAccountMenu() { menu().hidden = !menu().hidden; }

export function init() {
  document.addEventListener('mousedown', (e) => {
    if (!menu().hidden && !e.target.closest('.account-dummy, .dev-triggers')) closeAccountMenu();
  });
}
