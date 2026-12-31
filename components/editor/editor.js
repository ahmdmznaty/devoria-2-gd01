/* ==========================================================
   10 · EDITOR                                    (dummy for now)
   Keep this export: setupEditor(root) → { value, focus() }
   ========================================================== */

export function setupEditor() {
  let text = '';
  return {
    get value() { return text; },
    set value(v) { text = v; },
    focus() {},
  };
}
