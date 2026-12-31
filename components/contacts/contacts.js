/* ==========================================================
   15 · CONTACTS                                  (dummy for now)
   Keep these exports: init(), render()
   ========================================================== */
import { $, fill } from '../../js/core/dom.js';
import { allUsers } from '../../js/services/auth.js';

export function init() {}

export function render() {
  fill($('.contacts-dummy'), { count: `${allUsers().length} people on DevoriaMail` });
}
