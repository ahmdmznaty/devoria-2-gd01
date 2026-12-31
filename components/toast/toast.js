/* ==========================================================
   TOAST — toast('Sent'), toast('Oops', 'error'),
           toast('Moved to Trash', { action: { label: 'Undo', onClick } })
   ========================================================== */
import { clone, fill, $ } from '../../js/core/dom.js';
import { icon } from '../shared-ui/icons.js';

export function toast(message, options = {}) {
  const opts = typeof options === 'string' ? { type: options } : options;
  const { type = 'success', action, duration = action ? 5500 : 2800 } = opts;
  const host = $('#toasts');
  while (host.children.length >= 2) host.firstElementChild.remove(); // keep it calm

  const el = clone('tpl-toast');
  fill(el, { message });
  if (type === 'error') {
    el.classList.add('toast--error');
    $('.toast__icon', el).outerHTML = icon('alert', 'toast__icon');
  }
  if (action) {
    const btn = $('.toast__action', el);
    btn.hidden = false;
    btn.textContent = action.label;
    btn.addEventListener('click', () => { action.onClick(); hide(); });
  }
  host.append(el);
  requestAnimationFrame(() => el.classList.add('is-in'));

  let timer = setTimeout(hide, duration);
  el.addEventListener('mouseenter', () => clearTimeout(timer));
  el.addEventListener('mouseleave', () => { timer = setTimeout(hide, 1500); });
  function hide() {
    el.classList.remove('is-in');
    setTimeout(() => el.remove(), 250);
  }
}
