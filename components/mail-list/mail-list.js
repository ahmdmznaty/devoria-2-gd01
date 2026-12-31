/* ==========================================================
   06 · MAIL LIST                                 (dummy for now)
   Keep these exports: init(), render(view, query, path), handleKey(e)
   ========================================================== */
import { $, fill } from '../../js/core/dom.js';
import { navigate, buildHash, setLastList } from '../../js/core/router.js';
import * as Mail from '../../js/services/mail.js';
import { createRow } from '../mail-row/mail-row.js';

const TITLES = { inbox: 'Inbox', starred: 'Starred', sent: 'Sent', drafts: 'Drafts', scheduled: 'Scheduled', trash: 'Trash', label: 'Label', search: 'Search results' };

export function render(view, query, path) {
  const items = view.type === 'drafts' ? [] : Mail.list(view, query.tab || 'all');
  const title = TITLES[view.type];
  setLastList(buildHash(path, query), title, items.map((e) => e.id)); // used by the email page

  fill($('.mlist-dummy'), { view: `Now showing: ${title}${view.q ? ` “${view.q}”` : ''} · ${items.length} emails` });

  // a few rows, so you can see where mail-row goes
  const rows = $('.mlist-dummy__rows');
  rows.innerHTML = '';
  items.slice(0, 4).forEach((email) => rows.append(createRow(email)));
}

export function init() {
  // clicking a dummy row opens the email page
  $('.mlist-dummy').addEventListener('click', (e) => {
    const row = e.target.closest('[data-id]');
    if (row) navigate(`#/email/${row.dataset.id}`);
  });
}

export function handleKey() {
  // TODO: J opens the first email, # trashes selected, Esc clears selection
}
