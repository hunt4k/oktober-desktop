/**
 * Polls one project (every 2 s, like the hub's `wait`) and emits a full
 * ProjectState snapshot whenever something visible changed.
 *
 * Tolerance rules (src/contract.md → Process and data rules):
 * - A transient read problem (file locked, half-written by OneDrive or an
 *   agent) keeps the last complete state and retries silently.
 * - Any problem that persists longer than `errorAfterMs` sets
 *   `ProjectState.error` (German) until it disappears.
 * No fs.watch: unreliable on OneDrive-synced folders (hub decision).
 */
import { basename } from 'node:path';
import { createStateReader } from './state.mjs';

const DEFAULT_INTERVAL_MS = 2000;
const DEFAULT_ERROR_AFTER_MS = 10_000;

/** Snapshot equality ignores the timestamp of the read itself. */
const fingerprint = (state) => JSON.stringify({ ...state, updatedAt: null });

function describe(problems) {
  const names = [...new Set(problems.map((p) => basename(p.file)))];
  const shown = names.slice(0, 3).join(', ') + (names.length > 3 ? ` und ${names.length - 3} weitere` : '');
  return `${names.length === 1 ? 'Eine Datei kann' : `${names.length} Dateien können`} nicht gelesen werden: ${shown}. Angezeigt wird der letzte lesbare Stand.`;
}

/**
 * @param {string} root project folder
 * @param {object} opts
 * @param {(state: object) => void} opts.onState called with every changed snapshot
 * @param {() => { sessions?: object[], ownerLines?: object[] }} [opts.extras] live data from the main process
 * @param {string} [opts.supported] vendored protocol version label
 * @param {number} [opts.intervalMs]
 * @param {number} [opts.errorAfterMs]
 * @param {() => Date} [opts.now]
 */
export function watchProject(root, { onState, extras = () => ({}), supported, intervalMs = DEFAULT_INTERVAL_MS, errorAfterMs = DEFAULT_ERROR_AFTER_MS, now = () => new Date() } = {}) {
  const reader = createStateReader(root, { supported });
  const firstSeen = new Map(); // problem key -> ms
  let last = null;
  let lastPrint = null;
  let timer = null;
  let stopped = false;

  function tick() {
    const t = now();
    let result;
    try {
      result = reader.read({ ...extras(), now: t });
    } catch (err) {
      result = { state: null, problems: [{ file: root, reason: err.message, transient: true }] };
    }
    const { state, problems } = result;

    const keys = new Set(problems.map((p) => `${p.file}\u0000${p.reason}`));
    for (const k of firstSeen.keys()) if (!keys.has(k)) firstSeen.delete(k);
    for (const k of keys) if (!firstSeen.has(k)) firstSeen.set(k, t.getTime());
    const persistent = problems.filter((p) => t.getTime() - firstSeen.get(`${p.file}\u0000${p.reason}`) >= errorAfterMs);
    const transientNow = problems.some((p) => p.transient);

    // Fresh transient trouble: keep showing the last complete state.
    let next;
    if (state && !(transientNow && last)) next = state;
    else if (last) next = { ...last, sessions: state?.sessions ?? extras().sessions ?? last.sessions };
    else next = state;
    if (!next) return;

    next = { ...next, updatedAt: state?.updatedAt ?? next.updatedAt, error: persistent.length ? describe(persistent) : null };
    const print = fingerprint(next);
    if (print !== lastPrint) {
      lastPrint = print;
      if (state && !transientNow) last = state;
      onState?.(next);
    }
  }

  function loop() {
    if (stopped) return;
    try {
      tick();
    } finally {
      if (!stopped) timer = setTimeout(loop, intervalMs);
    }
  }

  loop();
  return {
    root,
    /** Read now (e.g. right after the app wrote an answer) instead of waiting for the next poll. */
    refresh() {
      if (!stopped) tick();
    },
    stop() {
      stopped = true;
      clearTimeout(timer);
    },
  };
}
