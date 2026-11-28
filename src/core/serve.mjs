/**
 * Path mapping for the oktober:// protocol that serves the renderer.
 * Pure function, no Electron import, so it is unit-testable.
 */
import { join, normalize, sep } from 'node:path';

/** Folders below the app root the renderer may load from. */
export const SERVED_DIRS = ['ui', 'styles', 'assets', join('motion', 'ui'), join('node_modules', '@xterm'), join('src', 'main', 'static')];

/** Map oktober://app/<path> to an absolute file below one of SERVED_DIRS, else null. */
export function resolveServedPath(url, root, dirs = SERVED_DIRS) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.host !== 'app') return null;
  let rel;
  try {
    rel = normalize(decodeURIComponent(parsed.pathname).replace(/^\/+/, ''));
  } catch {
    return null; // malformed percent-encoding
  }
  if (rel === '..' || rel.startsWith(`..${sep}`) || rel.includes(`${sep}..${sep}`) || rel.includes('\0')) return null;
  const ok = dirs.some((dir) => rel.startsWith(dir + sep));
  return ok ? join(root, rel) : null;
}
