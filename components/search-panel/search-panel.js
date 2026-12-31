/* ==========================================================
   05 · SEARCH PANEL                              (dummy for now)
   Keep these exports: init(), showSuggestions(), toggleFilters(), clearSearch()
   ========================================================== */
import { $ } from '../../js/core/dom.js';

const drop = () => $('.sdrop-dummy');
const filters = () => $('.sfilters-dummy');

function hideAll() { drop().hidden = true; filters().hidden = true; }

export function showSuggestions() { filters().hidden = true; drop().hidden = !drop().hidden; }
export function toggleFilters() { drop().hidden = true; filters().hidden = !filters().hidden; }
export function clearSearch() { hideAll(); }

export function init() {
  document.addEventListener('mousedown', (e) => {
    if (!e.target.closest('.sdrop-dummy, .sfilters-dummy, .dev-triggers')) hideAll();
  });
}
