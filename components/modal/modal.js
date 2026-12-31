/* ==========================================================
   MODAL — openModal(), confirmModal(), choiceModal()
   ========================================================== */
import { clone, fill, $ } from '../../js/core/dom.js';

/**
 * openModal({
 *   title, text, body (an element), wide,
 *   actions: [{ label, kind: 'primary'|'ghost'|'danger', left, onClick }],
 *   onClose,
 * })
 * An action's onClick may return false to keep the modal open.
 */
export function openModal({ title = '', text = '', body = null, wide = false, actions = [], onClose } = {}) {
  const backdrop = clone('tpl-modal');
  const modal = $('.modal', backdrop);
  fill(backdrop, { title, text });
  modal.classList.toggle('modal--wide', wide);
  if (body) $('.modal__body', backdrop).append(body);

  const close = () => {
    backdrop.remove();
    document.removeEventListener('keydown', onKey, true);
    onClose?.();
  };

  actions.forEach((action) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn btn--${action.kind || 'ghost'}${action.left ? ' is-left' : ''}`;
    btn.textContent = action.label;
    btn.addEventListener('click', () => {
      if (action.onClick?.() !== false) close();
    });
    $('.modal__actions', backdrop).append(btn);
  });

  backdrop.addEventListener('mousedown', (e) => { if (e.target === backdrop) close(); });
  $('[data-modal-close]', backdrop).addEventListener('click', close);
  const onKey = (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
  };
  document.addEventListener('keydown', onKey, true);

  document.body.append(backdrop);
  (backdrop.querySelector('input, textarea, select') || backdrop.querySelector('.btn--primary, .btn--danger-solid'))?.focus();
  return { el: backdrop, close };
}

/** Yes / Cancel question. */
export function confirmModal({ title, text, confirmText = 'Confirm', danger = false, onConfirm }) {
  return openModal({
    title, text,
    actions: [
      { label: 'Cancel' },
      { label: confirmText, kind: danger ? 'danger-solid' : 'primary', onClick: onConfirm },
    ],
  });
}

/** Several choices, e.g. Discard / Keep editing / Save draft. */
export const choiceModal = ({ title, text, choices }) => openModal({ title, text, actions: choices });

export const isModalOpen = () => !!document.querySelector('.modal-backdrop');
