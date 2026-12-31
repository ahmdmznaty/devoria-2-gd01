/* ==========================================================
   APP SHELL — shows the right screen and the right page.
   ========================================================== */
import { $, $$ } from '../../js/core/dom.js';

/** 'auth' or 'mail' */
export function showScreen(name) {
  $$('[data-screen]').forEach((el) => { el.hidden = el.dataset.screen !== name; });
}

/** 'list' | 'email' | 'contacts' */
export function showPage(name) {
  $$('[data-page]').forEach((el) => { el.hidden = el.dataset.page !== name; });
  closeNav();
}

export function scrollTop() {
  const page = $('.app__page');
  if (page) page.scrollTop = 0;
}

/* Mobile: the sidebar slides in as a drawer */
export const openNav = () => $('.app')?.classList.add('nav-open');
export const closeNav = () => $('.app')?.classList.remove('nav-open');

export function init() {
  $('.app__backdrop').addEventListener('click', closeNav);
}
