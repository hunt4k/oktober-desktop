/**
 * Minimal front matter for Oktober messages and tasks (no YAML library).
 *
 * Supports exactly what OKTOBER.md §5 and §6 use: `key: value` lines,
 * inline lists `[a, b]`, trailing ` # comments`, BOM and CRLF.
 * Used by bus.mjs and board.mjs so both read files the same way.
 */

/** Parse `---\n...\n---\n body`. Returns { data, body }; data is {} without front matter. */
export function parseFrontMatter(text) {
  const src = String(text).replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const m = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(src);
  if (!m) return { data: {}, body: src };
  const data = {};
  for (const line of m[1].split('\n')) {
    const kv = /^([A-Za-z_][\w-]*)\s*:\s*(.*)$/.exec(line);
    if (!kv) continue;
    data[kv[1]] = parseValue(kv[2]);
  }
  return { data, body: src.slice(m[0].length) };
}

function parseValue(raw) {
  let v = raw.replace(/\s+#.*$/, '').trim();
  if (v.startsWith('[') && v.endsWith(']')) {
    const inner = v.slice(1, -1).trim();
    return inner ? inner.split(',').map((s) => unquote(s.trim())).filter(Boolean) : [];
  }
  return unquote(v);
}

function unquote(v) {
  if (v.length >= 2 && ((v[0] === '"' && v.at(-1) === '"') || (v[0] === "'" && v.at(-1) === "'"))) return v.slice(1, -1);
  return v;
}

/** Serialize { key: value | list } in the given key order; skips undefined/null/''. */
export function serializeFrontMatter(data) {
  const lines = ['---'];
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined || v === null || v === '') continue;
    lines.push(`${k}: ${Array.isArray(v) ? `[${v.join(', ')}]` : String(v).replace(/[\r\n]+/g, ' ')}`);
  }
  lines.push('---');
  return lines.join('\n') + '\n';
}
