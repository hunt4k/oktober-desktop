/**
 * Small escaping Markdown renderer (T-015): text in, DocumentFragment out.
 *
 * Everything is built with createElement / textContent. Raw HTML in the source
 * stays literal, visible text and nothing is ever parsed as markup.
 *
 * Safe subset: headings (#..####), paragraphs, bullet / numbered / task lists
 * (nested), fenced code, inline code, bold / italic, GFM pipe tables,
 * blockquotes, rules. Links: only https: targets become clickable, and only
 * through the `openExternal(url)` callback (no navigation); every other link
 * keeps its target visible as text. Style the result with `.okt-md`
 * (styles/views.css).
 *
 * renderMarkdown(text, { openExternal, breaks, headingLevel })
 *   openExternal  (url) => void | Promise   called for https: links; handle errors inside
 *   breaks        true: a single newline inside a paragraph is a line break (agent messages);
 *                 false (default): it is a space (hard-wrapped files)
 *   headingLevel  tag level of "#" (default 3 -> h3); deeper levels count up, capped at h6
 */
import { el } from './dom.mjs';

const MAX_CHARS = 600_000;   // longer input is cut with a note (files.read allows 1 MB)
const MAX_DEPTH = 8;         // nesting of lists, quotes and emphasis
const MAX_LABEL = 600;       // longest link text scanned
const MAX_URL = 2_000;

const HR_RE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/;
const QUOTE_RE = /^ {0,3}>[ ]?(.*)$/;
const LIST_RE = /^( *)([-*+]|\d{1,9}[.)])([ \t]+|$)(.*)$/;
const COMMENT_OPEN_RE = /^ {0,3}<!--/;
const DELIM_RE = /^[ \t]*\|?(?:[ \t]*:?-+:?[ \t]*\|)*[ \t]*:?-+:?[ \t]*\|?[ \t]*$/;
const ASCII_PUNCT = /[!-/:-@\[-`{-~]/;
const URL_RE = /https:\/\/[^\s<>]+/y;
const AUTOLINK_RE = /<(https:\/\/[^\s<>]+)>/y;
const SPECIALS_RE = /[\\`*_\[<]|https:\/\//g;

const isWordChar = (c) => c !== undefined && /[\p{L}\p{N}]/u.test(c);
const isSpace = (c) => c === undefined || /\s/.test(c);
const indentOf = (line) => line.length - line.trimStart().length;
const runLength = (s, i, ch) => { let n = 0; while (s[i + n] === ch) n++; return n; };
const put = (parent, children) => { for (const child of children) parent.append(child); return parent; };

/* ---------- inline ---------- */

/** Index of the backtick run of exactly `len` that closes a code span, or -1. */
function findCodeClose(s, from, len) {
  let i = from;
  while (i < s.length) {
    const j = s.indexOf('`', i);
    if (j < 0) return -1;
    const n = runLength(s, j, '`');
    if (n === len) return j;
    i = j + n;
  }
  return -1;
}

/** Start index of the closing delimiter run for emphasis opened with `run` x `ch`, or -1. */
function findEmphasisClose(s, from, ch, run) {
  let j = from;
  while (j < s.length) {
    const c = s[j];
    if (c === '\\') { j += 2; continue; }
    if (c === '`') {
      const n = runLength(s, j, '`');
      const close = findCodeClose(s, j + n, n);
      j = close >= 0 ? close + n : j + n;
      continue;
    }
    if (c === ch) {
      const n = runLength(s, j, ch);
      const closes = !isSpace(s[j - 1]) && !(ch === '_' && isWordChar(s[j + n])) && n >= run;
      if (closes) return j + n - run;
      j += n;
      continue;
    }
    j++;
  }
  return -1;
}

/** `https:` target without credentials as a normalised string, else null. */
function httpsTarget(raw) {
  try {
    const url = new URL(String(raw).trim());
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

/** Drop trailing punctuation that belongs to the sentence, not the URL. */
function trimUrl(url) {
  let u = url;
  const count = (c) => u.split(c).length - 1;
  while (u.length) {
    const last = u[u.length - 1];
    if (/[.,;:!?'"*_~]/.test(last)) u = u.slice(0, -1);
    else if (last === ')' && count('(') < count(')')) u = u.slice(0, -1);
    else if (last === ']' && count('[') < count(']')) u = u.slice(0, -1);
    else break;
  }
  return u;
}

/** `[label](destination "title")` at s[i] === '[' -> { label, url, end } or null. */
function parseLinkAt(s, i) {
  const limit = Math.min(s.length, i + MAX_LABEL);
  let depth = 1;
  let j = i + 1;
  while (j < limit) {
    const c = s[j];
    if (c === '\\') { j += 2; continue; }
    if (c === '`') {
      const n = runLength(s, j, '`');
      const close = findCodeClose(s, j + n, n);
      j = close >= 0 && close < limit ? close + n : j + n;
      continue;
    }
    if (c === '[') depth++;
    else if (c === ']' && --depth === 0) break;
    j++;
  }
  if (j >= limit || s[j] !== ']' || s[j + 1] !== '(') return null;
  const skipSpace = (p) => { while (s[p] === ' ' || s[p] === '\t' || s[p] === '\n') p++; return p; };
  let p = skipSpace(j + 2);
  let url;
  if (s[p] === '<') {
    const end = s.indexOf('>', p + 1);
    if (end < 0 || end - p > MAX_URL || s.slice(p, end).includes('\n')) return null;
    url = s.slice(p + 1, end);
    p = end + 1;
  } else {
    const start = p;
    let parens = 0;
    while (p < s.length && p - start < MAX_URL) {
      const c = s[p];
      if (c === '\\') { p += 2; continue; }
      if (c === '(') parens++;
      else if (c === ')') { if (parens === 0) break; parens--; }
      else if (/\s/.test(c)) break;
      p++;
    }
    url = s.slice(start, p);
  }
  p = skipSpace(p);
  if (s[p] === '"' || s[p] === "'" || s[p] === '(') {
    const end = s.indexOf(s[p] === '(' ? ')' : s[p], p + 1);
    if (end < 0 || end - p > 400) return null;
    p = skipSpace(end + 1);
  }
  if (s[p] !== ')') return null;
  return { label: s.slice(i + 1, j), url: url.replace(/\\([!-/:-@\[-`{-~])/g, '$1'), end: p + 1 };
}

/** Plain text with soft / hard line breaks. */
function pushText(out, text, ctx) {
  if (!text.includes('\n')) { out.push(text); return; }
  const parts = text.split('\n');
  parts.forEach((part, index) => {
    let segment = index ? part.replace(/^[ \t]+/, '') : part;
    if (index === parts.length - 1) { if (segment) out.push(segment); return; }
    const hard = ctx.breaks || / {2,}$/.test(segment);
    segment = segment.replace(/[ \t]+$/, '');
    if (segment) out.push(segment);
    out.push(hard ? el('br') : ' ');
  });
}

function linkNode(target, children, ctx) {
  const open = (event) => {
    event.preventDefault();
    try {
      const result = ctx.openExternal(target);
      if (result && typeof result.catch === 'function') result.catch(() => {});
    } catch { /* the caller reports errors itself */ }
  };
  return put(el('a', { class: 'md-link', href: target, title: target, rel: 'noopener noreferrer', onclick: open, onauxclick: open }), children);
}

function parseInline(s, ctx, depth = 0) {
  const out = [];
  const failed = new Set();   // emphasis kinds with no closer left in this string
  let buf = '';
  const flush = () => { if (buf) { pushText(out, buf, ctx); buf = ''; } };
  let i = 0;
  while (i < s.length) {
    SPECIALS_RE.lastIndex = i;
    const hit = SPECIALS_RE.exec(s);
    if (!hit) { buf += s.slice(i); break; }
    buf += s.slice(i, hit.index);
    i = hit.index;
    const ch = s[i];

    if (ch === '\\') {
      const next = s[i + 1];
      if (next === '\n') { flush(); out.push(el('br')); i += 2; }
      else if (next !== undefined && ASCII_PUNCT.test(next)) { buf += next; i += 2; }
      else { buf += ch; i++; }
      continue;
    }

    if (ch === '`') {
      const n = runLength(s, i, '`');
      const close = findCodeClose(s, i + n, n);
      if (close < 0) { buf += '`'.repeat(n); i += n; continue; }
      flush();
      let code = s.slice(i + n, close).replace(/\n/g, ' ');
      if (code.length > 2 && code.startsWith(' ') && code.endsWith(' ') && code.trim()) code = code.slice(1, -1);
      out.push(el('code', { class: 'md-code', text: code }));
      i = close + n;
      continue;
    }

    if (ch === '*' || ch === '_') {
      const run = runLength(s, i, ch);
      const kind = ch + run;
      const canOpen = run <= 3 && depth < MAX_DEPTH && !isSpace(s[i + run]) && !(ch === '_' && isWordChar(s[i - 1]));
      if (canOpen && !failed.has(kind)) {
        const close = findEmphasisClose(s, i + run, ch, run);
        if (close > i + run) {
          flush();
          const inner = parseInline(s.slice(i + run, close), ctx, depth + 1);
          if (run === 1) out.push(put(el('em'), inner));
          else if (run === 2) out.push(put(el('strong'), inner));
          else out.push(el('em', {}, put(el('strong'), inner)));
          i = close + run;
          continue;
        }
        failed.add(kind);
      }
      buf += s.slice(i, i + run);
      i += run;
      continue;
    }

    if (ch === '[') {
      const link = s[i - 1] !== '!' && !ctx.inLink ? parseLinkAt(s, i) : null;
      if (!link) { buf += ch; i++; continue; }
      flush();
      const inner = parseInline(link.label, { ...ctx, inLink: true }, depth + 1);
      const target = httpsTarget(link.url);
      if (target && ctx.openExternal) out.push(linkNode(target, inner, ctx));
      else {
        out.push(...inner);
        if (link.url && link.url !== link.label) out.push(` (${link.url})`);
      }
      i = link.end;
      continue;
    }

    if (ch === '<') {
      AUTOLINK_RE.lastIndex = i;
      const auto = AUTOLINK_RE.exec(s);
      const target = auto && ctx.openExternal && !ctx.inLink ? httpsTarget(auto[1]) : null;
      if (!target) { buf += ch; i++; continue; }
      flush();
      out.push(linkNode(target, [auto[1]], ctx));
      i += auto[0].length;
      continue;
    }

    // "h" of a bare https:// URL
    if (!isWordChar(s[i - 1]) && !ctx.inLink && ctx.openExternal) {
      URL_RE.lastIndex = i;
      const raw = URL_RE.exec(s);
      const url = raw ? trimUrl(raw[0]) : '';
      const target = url ? httpsTarget(url) : null;
      if (target) {
        flush();
        out.push(linkNode(target, [url], ctx));
        i += url.length;
        continue;
      }
    }
    buf += ch;
    i++;
  }
  flush();
  return out;
}

/* ---------- blocks ---------- */

/** "```js" / "~~~" opener -> { char, len, lang } or null. */
function parseFence(line) {
  const m = /^ {0,3}(`{3,}|~{3,})/.exec(line);
  if (!m) return null;
  const info = line.slice(m[0].length).trim();
  if (m[1][0] === '`' && info.includes('`')) return null;
  return { char: m[1][0], len: m[1].length, lang: (info.split(/\s+/)[0] || '').replace(/[^\w+#.-]/g, '').slice(0, 24) };
}

/** "## Title ##" -> { level, text } or null. */
function parseHeading(line) {
  const m = /^ {0,3}(#{1,6})(?=[ \t]|$)/.exec(line);
  if (!m) return null;
  let text = line.slice(m[0].length).trim();
  let end = text.length;
  while (end > 0 && text[end - 1] === '#') end--;
  if (end < text.length && (end === 0 || text[end - 1] === ' ' || text[end - 1] === '\t')) text = text.slice(0, end).trimEnd();
  return { level: m[1].length, text };
}

/** Cells of a table row; `\|` and pipes inside code spans do not split. */
function splitRow(line) {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells = [];
  let cur = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === '\\' && s[i + 1] === '|') { cur += '|'; i += 2; continue; }
    if (c === '`') {
      const n = runLength(s, i, '`');
      const close = findCodeClose(s, i + n, n);
      const end = close >= 0 ? close + n : i + n;
      cur += s.slice(i, end).replace(/\\\|/g, '|');
      i = end;
      continue;
    }
    if (c === '|') { cells.push(cur.trim()); cur = ''; i++; continue; }
    cur += c;
    i++;
  }
  cells.push(cur.trim());
  return cells;
}

function isTableStart(lines, i) {
  const head = lines[i];
  const delim = lines[i + 1];
  if (!head.includes('|') || delim === undefined || !delim.includes('-') || !DELIM_RE.test(delim)) return false;
  return splitRow(head).length === splitRow(delim).length;
}

function startsBlock(lines, i) {
  const line = lines[i];
  if (parseFence(line) || parseHeading(line) || HR_RE.test(line) || QUOTE_RE.test(line) || COMMENT_OPEN_RE.test(line)) return true;
  const item = LIST_RE.exec(line);
  if (item && item[4].trim() && (!/\d/.test(item[2]) || parseInt(item[2], 10) === 1)) return true;
  return isTableStart(lines, i);
}

function paragraph(lines, ctx) {
  const text = lines.map((line, index) => (index === lines.length - 1 ? line.trim() : line.trimStart())).join('\n');
  return put(el('p', { class: 'md-p' }), parseInline(text, ctx));
}

function table(lines, start, ctx) {
  const head = splitRow(lines[start]);
  const align = splitRow(lines[start + 1]).map((cell) => (cell.startsWith(':') && cell.endsWith(':') ? 'center' : cell.endsWith(':') ? 'right' : ''));
  const cell = (tag, text, index) => put(el(tag, { class: align[index] ? `md-align-${align[index]}` : null }), parseInline(text, ctx));
  const thead = el('thead', {}, put(el('tr'), head.map((text, index) => cell('th', text, index))));
  const tbody = el('tbody');
  let i = start + 2;
  while (i < lines.length && lines[i].trim() && !startsBlock(lines, i)) {
    const cells = splitRow(lines[i]);
    tbody.append(put(el('tr'), head.map((_, index) => cell('td', cells[index] ?? '', index))));
    i++;
  }
  return { node: el('div', { class: 'md-table-wrap' }, el('table', { class: 'md-table' }, thead, tbody)), next: i };
}

function checkbox(checked) {
  return el('input', { type: 'checkbox', class: 'md-checkbox', checked, disabled: true, 'aria-label': checked ? 'Erledigt' : 'Offen' });
}

function parseList(lines, start, ctx, depth) {
  const first = LIST_RE.exec(lines[start]);
  const baseIndent = first[1].length;
  const ordered = /\d/.test(first[2]);
  const list = el(ordered ? 'ol' : 'ul', { class: 'md-list' });
  if (ordered && parseInt(first[2], 10) !== 1) list.start = parseInt(first[2], 10);
  let i = start;
  while (i < lines.length) {
    let k = i;
    while (k < lines.length && !lines[k].trim()) k++;   // blank lines between items
    const item = k < lines.length ? LIST_RE.exec(lines[k]) : null;
    if (!item || item[1].length > baseIndent || /\d/.test(item[2]) !== ordered) break;
    const indent = item[1].length;
    const gap = item[3].length >= 1 && item[3].length <= 4 ? item[3].length : 1;
    const contentIndent = indent + item[2].length + gap;
    const body = [item[4]];
    i = k + 1;
    let afterBlank = false;
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) {
        let next = i + 1;
        while (next < lines.length && !lines[next].trim()) next++;
        if (next < lines.length && indentOf(lines[next]) > indent) {
          for (; i < next; i++) body.push('');
          afterBlank = true;
          continue;
        }
        break;
      }
      const lineIndent = indentOf(line);
      if (lineIndent > indent) { body.push(line.slice(Math.min(contentIndent, lineIndent))); afterBlank = false; i++; continue; }
      if (!afterBlank && !LIST_RE.test(line) && !startsBlock(lines, i)) { body.push(line.trimStart()); i++; continue; }
      break;
    }
    const li = el('li', { class: 'md-li' });
    const task = /^\[([ xX])\](?:[ \t]+|$)/.exec(body[0]);
    if (task) {
      body[0] = body[0].slice(task[0].length);
      li.classList.add('md-task');
      li.append(checkbox(task[1] !== ' '));
    }
    const blocks = parseBlocks(body, ctx, depth + 1);
    if (blocks[0]?.classList?.contains('md-p')) put(li, [...blocks.shift().childNodes]);
    put(li, blocks);
    list.append(li);
  }
  return { node: list, next: i };
}

function parseBlocks(lines, ctx, depth) {
  const out = [];
  if (depth > MAX_DEPTH) {
    const text = lines.join('\n').trim();
    if (text) out.push(el('p', { class: 'md-p', text }));
    return out;
  }
  let lastClose;   // index of the last line holding "-->", computed on first need
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    const fence = parseFence(line);
    if (fence) {
      const indent = indentOf(line);
      const body = [];
      i++;
      while (i < lines.length) {
        const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(lines[i]);
        if (close && close[1][0] === fence.char && close[1].length >= fence.len) { i++; break; }
        let n = 0;
        while (n < indent && lines[i][n] === ' ') n++;
        body.push(lines[i].slice(n));
        i++;
      }
      out.push(el('pre', { class: 'md-pre', 'data-lang': fence.lang || null }, el('code', { text: body.join('\n') })));
      continue;
    }

    const heading = parseHeading(line);
    if (heading) {
      const tag = `h${Math.min(6, ctx.headingLevel + heading.level - 1)}`;
      out.push(put(el(tag, { class: `md-h md-h${Math.min(heading.level, 4)}` }), parseInline(heading.text, ctx)));
      i++;
      continue;
    }

    if (HR_RE.test(line)) { out.push(el('hr', { class: 'md-hr' })); i++; continue; }

    if (COMMENT_OPEN_RE.test(line)) {
      lastClose ??= lines.findLastIndex((l) => l.includes('-->'));
      if (lastClose >= i) {
        // HTML comments stay visible (what the owner sees is what the agent reads), but unformatted and muted.
        const body = [];
        while (i < lines.length) {
          body.push(lines[i]);
          const done = lines[i].includes('-->');
          i++;
          if (done) break;
        }
        out.push(el('p', { class: 'md-comment', text: body.join('\n').trim() }));
        continue;
      }
    }

    if (QUOTE_RE.test(line)) {
      const inner = [];
      while (i < lines.length) {
        const quote = QUOTE_RE.exec(lines[i]);
        if (quote) { inner.push(quote[1]); i++; continue; }
        if (lines[i].trim() && inner.length && inner[inner.length - 1].trim() && !startsBlock(lines, i)) { inner.push(lines[i]); i++; continue; }
        break;
      }
      out.push(put(el('blockquote', { class: 'md-quote' }), parseBlocks(inner, ctx, depth + 1)));
      continue;
    }

    if (isTableStart(lines, i)) {
      const result = table(lines, i, ctx);
      out.push(result.node);
      i = result.next;
      continue;
    }

    if (LIST_RE.test(line)) {
      const result = parseList(lines, i, ctx, depth);
      out.push(result.node);
      i = result.next;
      continue;
    }

    const begin = i;
    i++;
    while (i < lines.length && lines[i].trim() && !startsBlock(lines, i)) i++;
    out.push(paragraph(lines.slice(begin, i), ctx));
  }
  return out;
}

export function renderMarkdown(text, { openExternal, breaks = false, headingLevel = 3 } = {}) {
  let source = String(text ?? '').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  let cut = 0;
  if (source.length > MAX_CHARS) {
    const end = source.lastIndexOf('\n', MAX_CHARS);
    const keep = end > MAX_CHARS / 2 ? end : MAX_CHARS;
    cut = source.length - keep;
    source = source.slice(0, keep);
  }
  const lines = source.split('\n').map((line) => line.replace(/^\t+/, (tabs) => '    '.repeat(tabs.length)));
  const ctx = {
    openExternal: typeof openExternal === 'function' ? openExternal : null,
    breaks: Boolean(breaks),
    headingLevel: Math.min(5, Math.max(1, (headingLevel | 0) || 3)),
    inLink: false,
  };
  const blocks = parseBlocks(lines, ctx, 0);
  if (cut) blocks.push(el('p', { class: 'md-note', text: `Der Rest ist zu lang für die Vorschau (${cut.toLocaleString('de-DE')} Zeichen nicht angezeigt).` }));
  const fragment = document.createDocumentFragment();
  for (const block of blocks) fragment.appendChild(block);
  return fragment;
}
