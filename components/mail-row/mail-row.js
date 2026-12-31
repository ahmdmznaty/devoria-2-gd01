/* ==========================================================
   07 · MAIL ROW                                  (dummy for now)
   Keep this export: createRow(email, options) → element
   ========================================================== */
import { clone, fill } from '../../js/core/dom.js';
import { person } from '../../js/services/mail.js';

export function createRow(email) {
  const row = clone('tpl-mail-row');
  row.dataset.id = email.id;
  fill(row, { sample: `e.g. ${person(email.from).name} — ${email.subject}` });
  return row;
}
