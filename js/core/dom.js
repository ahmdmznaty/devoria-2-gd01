/* ==========================================================
   DOM — helpers to work with HTML templates.

   In a component's .html file:
     <template id="tpl-mail-row">
       <article class="row"> <b data-field="from"></b> </article>
     </template>

   In its .js file:
     const row = clone('tpl-mail-row');
     fill(row, { from: 'Sara Adel' });
   ========================================================== */

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

/** Copy the first element inside <template id="…">. */
export function clone(templateId) {
  const t = document.getElementById(templateId);
  if (!t) throw new Error(`Template #${templateId} not found — is its component loaded?`);
  return t.content.firstElementChild.cloneNode(true);
}

/** Put text into every [data-field="key"] inside root. */
export function fill(root, data) {
  Object.entries(data).forEach(([key, value]) => {
    root.querySelectorAll(`[data-field="${key}"]`).forEach((el) => { el.textContent = value ?? ''; });
  });
  return root;
}

/** Show or hide an element. */
export const show = (el, visible = true) => { if (el) el.hidden = !visible; };
