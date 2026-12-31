/* ==========================================================
   03 · TOPBAR                                    (dummy for now)
   Keep these exports: init(), render(q), showShortcuts()
   ========================================================== */
import { openModal } from '../modal/modal.js';

export function init() {
  // TODO: menu button → openNav(), account button → toggleAccountMenu(), search input…
}

/** q: the current search text */
export function render(q = '') {
  void q; // TODO: show the signed-in user and the search text
}

export function showShortcuts() {
  const body = document.createElement('div');
  body.className = 'dummy';
  body.innerHTML = '<span class="dummy__num">03</span><b class="dummy__title">topbar · shortcuts</b><small class="dummy__text">List of keyboard shortcuts: C, /, J, K, S, R, U, #, Esc…</small>';
  openModal({ title: 'Keyboard shortcuts', body, actions: [{ label: 'Close', kind: 'primary' }] });
}
