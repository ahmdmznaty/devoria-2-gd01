/* ==========================================================
   DEV TRIGGERS — temporary testing tool (ready part)
   The floating button opens a list of screens and popups,
   so you can see each component before its real buttons exist.
   ========================================================== */
import { $ } from '../../js/core/dom.js';
import { navigate } from '../../js/core/router.js';
import { currentUser } from '../../js/services/auth.js';
import * as Mail from '../../js/services/mail.js';
import { toast } from '../toast/toast.js';
import { confirmModal } from '../modal/modal.js';
import { showShortcuts } from '../topbar/topbar.js';
import { openNav } from '../app-shell/app-shell.js';
import { toggleAccountMenu } from '../account-menu/account-menu.js';
import { showSuggestions, toggleFilters } from '../search-panel/search-panel.js';
import { openCompose } from '../compose/compose.js';
import { openScheduleMenu } from '../schedule-menu/schedule-menu.js';
import { openLabelForm } from '../labels/labels.js';
import { openNote } from '../note-popup/note-popup.js';
import { openPlans } from '../plans-popup/plans-popup.js';

const root = () => $('.dev-triggers');
const panel = () => $('.dev-triggers__panel');
const firstEmailId = () => Mail.list({ type: 'inbox' })[0]?.id;

/** Popups that live inside the mail screen need the user signed in. */
function inMail(fn) {
  return () => {
    if (!currentUser() || location.hash.startsWith('#/login') || location.hash.startsWith('#/register')) {
      navigate('#/mail/inbox');
      setTimeout(fn, 50);
    } else fn();
  };
}

const TRIGGERS = {
  login: () => navigate('#/login'),
  register: () => navigate('#/register'),
  inbox: () => navigate('#/mail/inbox'),
  search: () => navigate('#/search?q=from%3Aomar'),
  email: () => navigate(`#/email/${firstEmailId()}`),
  contacts: () => navigate('#/contacts'),

  drawer: inMail(openNav),
  shortcuts: () => showShortcuts(),
  account: inMail(toggleAccountMenu),
  suggestions: inMail(showSuggestions),
  filters: inMail(toggleFilters),
  compose: () => openCompose(),
  schedule: () => { openCompose(); openScheduleMenu(); },
  'label-form': () => openLabelForm(),
  note: () => openNote(firstEmailId()),
  plans: () => openPlans(),

  toast: () => toast('This is a toast', { action: { label: 'Undo', onClick: () => toast('Undone') } }),
  modal: () => confirmModal({ title: 'This is a modal', text: 'The ready popup that other components use.', confirmText: 'OK' }),
};

function setOpen(open) {
  panel().hidden = !open;
  root().classList.toggle('is-open', open);
}

export function init() {
  root().addEventListener('click', (e) => {
    const btn = e.target.closest('[data-trigger]');
    if (!btn) return;
    const name = btn.dataset.trigger;
    if (name === 'toggle') return setOpen(panel().hidden);
    setOpen(false);
    TRIGGERS[name]?.();
  });
  document.addEventListener('mousedown', (e) => {
    if (!panel().hidden && !root().contains(e.target)) setOpen(false);
  });
}
