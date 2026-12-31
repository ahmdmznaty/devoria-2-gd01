/* ==========================================================
   08 · MAIL VIEW                                 (dummy for now)
   Keep these exports: init(), render(id), handleKey(e), reply(email, all)
   ========================================================== */
import { $, fill } from '../../js/core/dom.js';
import { navigate, getLastList } from '../../js/core/router.js';
import * as Mail from '../../js/services/mail.js';
import { createLabelMenu, labelChip } from '../labels/labels.js';

export function render(id) {
  const email = Mail.get(id);
  fill($('.mview-dummy'), { subject: email ? `Email: “${email.subject}”` : 'Email not found' });

  // where the label menu and label chips (12) go inside this page
  const slots = $('.mview-dummy__slots');
  slots.innerHTML = '';
  slots.append(createLabelMenu(() => [id]), labelChip());
}

export function reply() {
  // TODO: open compose with Re: subject and a quote
}

export function init() {}

export function handleKey(e) {
  if (e.key === 'Escape') navigate(getLastList().hash);
}
