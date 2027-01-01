/* ==========================================================
   15 · CONTACTS
   Keep these exports: init(), render()
   ========================================================== */
import { $, $$, clone, fill } from '../../js/core/dom.js';
import { allUsers, currentUser, deviceAccounts, switchTo } from '../../js/services/auth.js';
import { mailbox } from '../../js/services/mail.js';
import { openCompose } from '../compose/compose.js';
import { setAvatar, setPlanPill } from '../shared-ui/shared-ui.js';
import { hydrateIcons } from '../shared-ui/icons.js';

let query = '';

export function init() {
  $('[data-act="search"]').addEventListener('input', (event) => {
    query = event.target.value.trim().toLowerCase();
    render();
  });
}

export function render() {
  const people = allUsers();
  const signedIn = currentUser();
  const deviceEmails = new Set(deviceAccounts().map((user) => user.email));
  const shown = people.filter((person) => `${person.name} ${person.email}`.toLowerCase().includes(query));
  const grid = $('[data-part="people"]');

  $('.contacts__count').textContent = `${people.length} people on DevoriaMail`;
  grid.replaceChildren();

  shown.forEach((person) => {
    const card = clone('tpl-contact-person');
    const isCurrent = person.email === signedIn?.email;
    const onDevice = deviceEmails.has(person.email);
    const emailCount = mailbox().filter((email) => email.from === person.email || email.to.includes(person.email)).length;

    fill(card, { name: person.name, email: person.email });
    setAvatar($('.contacts__avatar', card), person);
    setPlanPill($('.contacts__plan', card), person.plan);
    $('[data-part="you"]', card).hidden = !isCurrent;
    $('[data-part="device"]', card).hidden = !onDevice || isCurrent;

    const count = $('[data-part="emails"]', card);
    count.hidden = emailCount === 0;
    count.textContent = `${emailCount} emails`;

    $('[data-act="write"]', card).addEventListener('click', () => openCompose({ to: [person.email] }));
    const switchButton = $('[data-act="switch"]', card);
    switchButton.hidden = !onDevice || isCurrent;
    switchButton.addEventListener('click', () => switchTo(person.email));

    hydrateIcons(card);
    grid.append(card);
  });
}
