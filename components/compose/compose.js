/* ==========================================================
   09 · COMPOSE                                   (dummy for now)
   Keep these exports: init(), openCompose(options), closeCompose(),
   requestClose(), isComposeOpen(), personCard(user)
   ========================================================== */
import { $, clone } from '../../js/core/dom.js';
import { setupEditor } from '../editor/editor.js';
import { setupScheduleMenu } from '../schedule-menu/schedule-menu.js';

const layer = () => $('.compose-layer');

export const isComposeOpen = () => !layer().hidden;

/** openCompose({ to, subject, body, replyTo, title }) or openCompose({ draft }) */
export function openCompose() { layer().hidden = false; }
export function closeCompose() { layer().hidden = true; }
export function requestClose() { closeCompose(); } // TODO: ask Discard / Keep editing / Save draft

/** The person card: avatar, name, email, plan & join date. */
export function personCard() { return clone('tpl-contact-card'); }

export function init() {
  // show where the person card goes (under the "To" field)
  $('.compose-dummy .dummy__inner', layer()).prepend(personCard());
  setupEditor($('.compose-layer'));
  setupScheduleMenu($('.compose-layer'), () => {});
  $('[data-act="close"]', layer()).addEventListener('click', requestClose);
  layer().addEventListener('keydown', (e) => { if (e.key === 'Escape') requestClose(); });
}
