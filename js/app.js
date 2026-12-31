/* ==========================================================
   APP — the starting point.
   1. load every component's HTML      (core/loader.js)
   2. fill the database with data.js   (core/seed.js)
   3. start each component             (init)
   4. show the page for the URL        (router + render)
   ========================================================== */
import { loadComponents } from './core/loader.js';
import { seed } from './core/seed.js';
import { route, fallback, startRouter, resolve, navigate } from './core/router.js';
import { isTyping } from './core/utils.js';
import { currentUser } from './services/auth.js';
import { deliverDue } from './services/mail.js';
import { plural } from './core/utils.js';

import * as Shell from '../components/app-shell/app-shell.js';
import * as Auth from '../components/auth/auth.js';
import * as Sidebar from '../components/sidebar/sidebar.js';
import * as Topbar from '../components/topbar/topbar.js';
import * as AccountMenu from '../components/account-menu/account-menu.js';
import * as SearchPanel from '../components/search-panel/search-panel.js';
import * as MailList from '../components/mail-list/mail-list.js';
import * as MailView from '../components/mail-view/mail-view.js';
import * as Compose from '../components/compose/compose.js';
import * as Contacts from '../components/contacts/contacts.js';
import * as DevTriggers from '../components/dev-triggers/dev-triggers.js'; // temporary testing tool
import * as DummyInfo from '../components/dummy-info/dummy-info.js'; // temporary: (i) task details
import { isModalOpen } from '../components/modal/modal.js';
import { toast } from '../components/toast/toast.js';

let page = null; // what is on screen now (used by keyboard shortcuts)

/* ---------- pages ---------- */
function authPage(mode) {
  page = 'auth';
  Shell.showScreen('auth');
  Auth.render(mode);
}

/** Every signed-in page: sidebar + topbar + one page */
function mailPage(name, active, renderPage, q = '') {
  if (!currentUser()) return navigate('#/login');
  page = name;
  Shell.showScreen('mail');
  Sidebar.render(active);
  Topbar.render(q);
  Shell.showPage(name);
  renderPage();
}

const FOLDERS = 'inbox|starred|sent|drafts|scheduled|trash';

route(/^\/login$/, () => authPage('login'));
route(/^\/register$/, () => authPage('register'));

route(new RegExp(`^/mail/(${FOLDERS})$`), ({ params: [folder], query, path }) =>
  mailPage('list', folder, () => MailList.render({ type: folder }, query, path)));

route(/^\/label\/([\w-]+)$/, ({ params: [id], query, path }) =>
  mailPage('list', `label:${id}`, () => MailList.render({ type: 'label', id }, query, path)));

route(/^\/search$/, ({ query, path }) =>
  mailPage('list', 'search', () => MailList.render({ type: 'search', q: query.q || '' }, query, path), query.q || ''));

route(/^\/email\/([\w-]+)$/, ({ params: [id] }) =>
  mailPage('email', '', () => MailView.render(id)));

route(/^\/contacts$/, () => mailPage('contacts', 'contacts', () => Contacts.render()));

fallback(() => navigate(currentUser() ? '#/mail/inbox' : '#/login'));

/* ---------- keyboard shortcuts ---------- */
function onKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;
  if (!currentUser() || page === 'auth' || isModalOpen() || Compose.isComposeOpen()) return;

  if (e.key === 'c' || e.key === 'C') { e.preventDefault(); Compose.openCompose(); return; }
  if (e.key === '/') { e.preventDefault(); document.getElementById('search-input')?.focus(); return; }
  if (e.key === '?') { Topbar.showShortcuts(); return; }
  if (page === 'list') MailList.handleKey(e);
  if (page === 'email') MailView.handleKey(e);
}

/* ---------- start ---------- */
async function start() {
  await loadComponents(document);
  seed();

  [Shell, Auth, Sidebar, Topbar, AccountMenu, SearchPanel, MailList, MailView, Compose, Contacts, DevTriggers, DummyInfo]
    .forEach((component) => component.init());

  // any data change → draw the current page again
  window.addEventListener('dm:change', resolve);
  document.addEventListener('keydown', onKey);

  // close <details> menus when clicking outside them
  document.addEventListener('click', (e) => {
    document.querySelectorAll('details.menu[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  });

  // send scheduled emails when their time comes
  setInterval(() => {
    const sent = deliverDue().filter((m) => m.from === currentUser()?.email);
    if (sent.length) toast(`${plural(sent.length, 'scheduled email')} just sent`);
  }, 5000);

  startRouter();
}

start().catch((err) => {
  console.error(err);
  document.body.innerHTML = `<p style="padding:40px;font:15px system-ui">
    Could not start DevoriaMail: ${err.message}<br><br>
    Open the project with a local server (VS Code → “Go Live”), not by double-clicking index.html.</p>`;
});
