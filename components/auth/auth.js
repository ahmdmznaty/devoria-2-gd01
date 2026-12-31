/* ==========================================================
   01 · AUTH — Sign in & Create account          (dummy for now)
   Keep these exports: init(), render(mode)
   ========================================================== */
import { $, fill } from '../../js/core/dom.js';

export function init() {
  // TODO: handle the two forms (login / register) with js/services/auth.js
}

/** mode: 'login' | 'register' */
export function render(mode) {
  fill($('.auth-dummy'), { mode: mode === 'login' ? 'Now showing: Sign in' : 'Now showing: Create account' });
}
