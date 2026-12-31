/* ==========================================================
   MARKDOWN — a small, safe Markdown → HTML renderer for email bodies.
   Supported: **bold**  _italic_  ~~strike~~  `code`  ```blocks```
              # headings   - lists   1. lists   > quotes   [links](url)   ---
   Safety: the text is escaped FIRST, and links only allow http(s)/mailto.
   ========================================================== */

const escape = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SAFE_URL = /^(https?:\/\/|mailto:)/i;
const BLOCK_START = /^(```|#{1,3}\s|&gt;|\s*[-*+]\s+|\s*\d+[.)]\s+|-{3,}\s*$)/;

function inline(text) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return `\u0000${codes.length - 1}\u0000`; });

  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, url) => {
    const real = url.replace(/&amp;/g, '&');
    return SAFE_URL.test(real) ? `<a href="${escape(real)}" target="_blank" rel="noopener noreferrer">${label}</a>` : label;
  });
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<]+)/g, (m, before, url) => `${before}<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`);
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>');
  s = s.replace(/(^|[^\w])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>');
  s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[i]}</code>`);
}

function renderLines(lines) {
  let html = '';
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    let m;

    if (/^```/.test(line)) {
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      html += `<pre><code>${buf.join('\n')}</code></pre>`;
      continue;
    }
    if ((m = line.match(/^(#{1,3})\s+(.*)$/))) {
      const level = m[1].length + 1; // # → h2 (the subject is the h1)
      html += `<h${level}>${inline(m[2])}</h${level}>`;
      i++;
      continue;
    }
    if (/^-{3,}\s*$/.test(line)) { html += '<hr>'; i++; continue; }

    if (/^&gt;\s?/.test(line)) {
      const buf = [];
      while (i < lines.length && /^&gt;\s?/.test(lines[i])) buf.push(lines[i++].replace(/^&gt;\s?/, ''));
      html += `<blockquote>${renderLines(buf)}</blockquote>`;
      continue;
    }
    if (/^\s*[-*+]\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) buf.push(lines[i++].replace(/^\s*[-*+]\s+/, ''));
      html += `<ul>${buf.map((b) => `<li>${inline(b)}</li>`).join('')}</ul>`;
      continue;
    }
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) buf.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ''));
      html += `<ol>${buf.map((b) => `<li>${inline(b)}</li>`).join('')}</ol>`;
      continue;
    }
    if (!line.trim()) { i++; continue; }

    const buf = [lines[i++]];
    while (i < lines.length && lines[i].trim() && !BLOCK_START.test(lines[i])) buf.push(lines[i++]);
    html += `<p>${buf.map(inline).join('<br>')}</p>`;
  }
  return html;
}

export function renderMarkdown(source = '') {
  return renderLines(escape(source).replace(/\r/g, '').split('\n'));
}

/** Plain text version (for previews in the list). */
export function stripMarkdown(source = '') {
  return String(source)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '• ')
    .replace(/^-{3,}\s*$/gm, '')
    .replace(/\*\*|~~|\*/g, '');
}
