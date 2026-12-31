/* ==========================================================
   DUMMY INFO — temporary ready part
   Any <button data-info="mail-row"> opens a full-screen panel
   with components/mail-row/README.md and its screenshots.
   ========================================================== */
import { $ } from '../../js/core/dom.js';
import { renderMarkdown } from '../../js/core/markdown.js';
import { escapeHtml } from '../../js/core/utils.js';

const overlay = () => $('.dinfo');

/** README.md → HTML: images and tables here, the rest with renderMarkdown(). */
function readmeToHtml(md, name) {
  const lines = md.split('\n');
  let html = '';
  let buffer = [];
  const flush = () => { if (buffer.length) html += renderMarkdown(buffer.join('\n')); buffer = []; };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const img = line.match(/^!\[([^\]]*)\]\(([^)]+)\)\s*$/);
    if (img) {
      flush();
      const src = `components/${name}/${img[2]}`;
      html += `<a href="${escapeHtml(src)}" target="_blank" rel="noopener"><img class="dinfo__shot" src="${escapeHtml(src)}" alt="${escapeHtml(img[1])}"></a>`;
      continue;
    }
    if (line.trim().startsWith('|')) {
      flush();
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(lines[i++]);
      i--;
      const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => renderMarkdown(c.trim()).replace(/^<p>|<\/p>$/g, ''));
      const [head, , ...body] = rows;
      html += `<table class="dinfo__table"><thead><tr>${cells(head).map((c) => `<th>${c}</th>`).join('')}</tr></thead>`
        + `<tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      continue;
    }
    if (/^- \[ \] /.test(line)) {
      flush();
      const items = [];
      while (i < lines.length && /^- \[ \] /.test(lines[i])) items.push(lines[i++].slice(6));
      i--;
      html += `<ul class="dinfo__check">${items.map((t) => `<li>${renderMarkdown(t).replace(/^<p>|<\/p>$/g, '')}</li>`).join('')}</ul>`;
      continue;
    }
    buffer.push(line);
  }
  flush();
  return html;
}

export async function openInfo(name) {
  const body = $('.dinfo__body');
  body.innerHTML = '<p class="muted">Loading…</p>';
  overlay().hidden = false;
  try {
    const res = await fetch(`components/${name}/README.md`);
    body.innerHTML = readmeToHtml(await res.text(), name);
  } catch {
    body.innerHTML = '<p>Could not load README.md</p>';
  }
  $('.dinfo__panel').scrollTop = 0;
}

export function closeInfo() { overlay().hidden = true; }

export function init() {
  // capture phase: the (i) button never triggers the box's own click
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-info]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    openInfo(btn.dataset.info);
  }, true);

  overlay().addEventListener('click', (e) => {
    if (e.target === overlay() || e.target.closest('[data-dinfo-close]')) closeInfo();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay().hidden) { e.stopPropagation(); closeInfo(); }
  }, true);
}
