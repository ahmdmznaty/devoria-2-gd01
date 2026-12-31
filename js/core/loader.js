/* ==========================================================
   LOADER — builds the page from component HTML files.

   Any element with data-component="sidebar" gets the content of
   components/sidebar/sidebar.html. Components can contain other
   components, so the loader keeps going until none are left.

   Works with any static server (VS Code Live Server, Vercel…).
   It does NOT work by double-clicking index.html (file://).
   ========================================================== */
import { hydrateIcons } from '../../components/shared-ui/icons.js';

const cache = new Map();

async function fetchHtml(name) {
  if (!cache.has(name)) {
    const res = await fetch(`components/${name}/${name}.html`);
    if (!res.ok) throw new Error(`Could not load components/${name}/${name}.html`);
    cache.set(name, await res.text());
  }
  return cache.get(name);
}

export async function loadComponents(root = document) {
  const slots = [...root.querySelectorAll('[data-component]:not([data-loaded])')];
  if (!slots.length) return;
  await Promise.all(slots.map(async (slot) => {
    slot.innerHTML = await fetchHtml(slot.dataset.component);
    slot.dataset.loaded = 'true';
  }));
  hydrateIcons(root);
  await loadComponents(root); // nested components
}
