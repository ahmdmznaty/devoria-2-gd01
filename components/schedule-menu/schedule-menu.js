/* ==========================================================
   11 · SCHEDULE MENU                             (dummy for now)
   Keep these exports: setupScheduleMenu(root, onPick), openScheduleMenu()
   ========================================================== */
import { $ } from '../../js/core/dom.js';

const panel = () => $('.schedule-dummy__panel');

export function openScheduleMenu() { panel().hidden = false; }

export function setupScheduleMenu(root, onPick) {
  void onPick; // TODO: call onPick(isoDate) with the chosen time
  $('[data-act="schedule"]', root).addEventListener('click', () => { panel().hidden = !panel().hidden; });
}
