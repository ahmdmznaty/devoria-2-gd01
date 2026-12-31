/* ==========================================================
   13 · NOTE POPUP                                (dummy for now)
   Keep this export: openNote(emailId)
   ========================================================== */
import { clone } from '../../js/core/dom.js';
import { openModal } from '../modal/modal.js';

export function openNote() {
  openModal({ title: 'Private note', body: clone('tpl-note'), actions: [{ label: 'Close', kind: 'primary' }] });
}
