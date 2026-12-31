/* ==========================================================
   12 · LABELS                                    (dummy for now)
   Keep these exports: labelChip(label, onRemove), createLabelMenu(getIds),
   openLabelForm(label, onCreated), deleteLabel(label)
   ========================================================== */
import { clone } from '../../js/core/dom.js';
import { openModal, confirmModal } from '../modal/modal.js';

export function labelChip() { return clone('tpl-label-chip'); }

export function createLabelMenu() { return clone('tpl-label-menu'); }

export function openLabelForm(label = null) {
  openModal({
    title: label ? 'Edit label' : 'New label',
    body: clone('tpl-label-form'),
    actions: [{ label: 'Close', kind: 'primary' }],
  });
}

export function deleteLabel(label) {
  confirmModal({ title: `Delete “${label?.name || 'label'}”?`, text: 'TODO: remove the label with js/services/labels.js', confirmText: 'OK' });
}
