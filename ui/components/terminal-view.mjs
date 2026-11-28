/**
 * Terminal tab for one agent (T-008): xterm.js bound to the agent's PTY via
 * window.oktober.sessions (src/contract.md).
 *
 * - Eager: xterm is created on attach(), not when the tab first shows. The
 *   agent CLIs query the terminal at start-up (device attributes, version)
 *   and wait for the answers; only a live xterm gives them.
 * - Exact restore: subscribe first, then `sessions.snapshot()`; live chunks
 *   are appended only past the snapshot cursor (no gap, no doubling).
 *   Replies xterm produces while replaying old output are not sent to the
 *   agent - they answer questions the agent asked long ago.
 * - Screen identity = project path + session start + PID; a new project or a
 *   restarted session replaces the screen.
 * - Typing only while the project is compatible and the session runs;
 *   otherwise a short German hint appears. Automatic terminal replies are
 *   always forwarded (see REPLY).
 * - Pure grey palette (D-005), including the 16 ANSI colours, on a transparent
 *   background (the glass well of .terminal-host shows through).
 * Agent output is rendered by xterm only, never as HTML.
 *
 * Usage (ui/app.mjs):
 *   const term = createTerminalView(agent, api);
 *   term.attach(panel.terminal);
 *   panel.root.addEventListener('terminalvisibility', (e) => term.setVisible(e.detail.visible));
 *   term.update(state);   // on every ProjectState
 *   term.dispose();       // on teardown
 */
import { Terminal } from '../../node_modules/@xterm/xterm/lib/xterm.mjs';
import { FitAddon } from '../../node_modules/@xterm/addon-fit/lib/addon-fit.mjs';

const MIN_COLS = 10;
// Terminal replies xterm sends on its own (device attributes, cursor report,
// version, colour and mode queries). They always reach a running agent: the
// CLIs wait for them at start-up. xterm's disableStdin would drop them too.
const REPLY = /^\x1b(?:\[[?>]?[\d;]*[cRnu]|\[\?[\d;]+\$y|P[\s\S]*\x1b\\|\][\s\S]*(?:\x07|\x1b\\)|\[[IO])$/;
const MIN_ROWS = 5;
const HINT_MS = 2500;
const css = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

/**
 * ANSI colours mapped onto greys: distinct by brightness, no hue (D-005).
 * Glass: the background is fully transparent, so the recessed well of the
 * .terminal-host frame shows through. Its rgb channels (~ the well over dark
 * glass) are what xterm blends the opaque selection colour against.
 * xterm only parses #hex and comma rgb()/rgba() (anything else must be opaque),
 * so CSS Color 4 values like `rgb(255 255 255 / 10%)` are converted first.
 */
function theme() {
  const color = (name, fallback) => {
    const value = css(name, fallback);
    const m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[,/]\s*([\d.]+)(%?)\s*)?\)$/i.exec(value);
    if (!m) return /^#[\da-f]{3,8}$/i.test(value) ? value : fallback;
    const alpha = m[4] === undefined ? 1 : Math.min(1, Number(m[4]) / (m[5] ? 100 : 1));
    return `rgba(${[m[1], m[2], m[3]].map((c) => Math.round(Number(c))).join(', ')}, ${Number(alpha.toFixed(3))})`;
  };
  const fg = color('--okt-color-text', '#f5f5f5');
  return {
    background: 'rgba(16, 16, 16, 0)',
    foreground: fg,
    cursor: '#ffffff',
    cursorAccent: '#0a0a0a',
    selectionBackground: 'rgba(255, 255, 255, 0.24)',
    selectionInactiveBackground: color('--okt-color-surface-active', 'rgba(255, 255, 255, 0.14)'),
    scrollbarSliderBackground: 'rgba(255, 255, 255, 0.14)',
    scrollbarSliderHoverBackground: 'rgba(255, 255, 255, 0.24)',
    scrollbarSliderActiveBackground: 'rgba(255, 255, 255, 0.32)',
    // black stays a faint tile on the well; brightBlack (hints, dim UI text) keeps >= 4.5:1.
    black: '#2a2a2a', brightBlack: '#858585',
    red: '#bdbdbd', brightRed: '#e3e3e3',
    green: '#a8a8a8', brightGreen: '#d6d6d6',
    yellow: '#c9c9c9', brightYellow: '#ededed',
    blue: '#999999', brightBlue: '#c4c4c4',
    magenta: '#b0b0b0', brightMagenta: '#dadada',
    cyan: '#a1a1a1', brightCyan: '#cfcfcf',
    white: '#d4d4d4', brightWhite: '#ffffff',
  };
}

export function createTerminalView(agent, api) {
  let host = null;
  let term = null;
  let fit = null;
  let observer = null;
  let hint = null;
  let hintTimer = null;
  let visible = false;
  let identity = null; // `${projectPath}|${startedAt}|${pid}`
  let canType = false;
  let disposed = false;
  let restoring = null; // token of the running restore
  let base = 0; // session cursor at the end of what the screen shows
  const queued = []; // [chunk, cursor] that arrive during a restore

  const name = agent === 'claude' ? 'Claude' : 'Codex';

  function showHint(text) {
    if (!hint) return;
    hint.textContent = text;
    hint.hidden = false;
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => {
      if (hint) hint.hidden = true;
    }, HINT_MS);
  }

  function fitNow() {
    if (!term || !visible || !host?.isConnected || host.clientWidth < 40 || host.clientHeight < 40) return;
    try {
      fit.fit();
    } catch {
      return; // not laid out yet
    }
    if (term.cols < MIN_COLS || term.rows < MIN_ROWS) return; // contract minimum; keep the PTY at its last size
    api.sessions.resize(agent, term.cols, term.rows).catch(() => {});
  }

  /** Append live output, skipping what the screen already shows. */
  function append(chunk, cursor) {
    if (typeof cursor !== 'number') {
      term.write(chunk); // older main process without cursors
      return;
    }
    if (cursor <= base) return;
    const fresh = cursor - base >= chunk.length ? chunk : chunk.slice(chunk.length - (cursor - base));
    base = cursor;
    term.write(fresh);
  }

  async function restore() {
    if (!term) return;
    const token = (restoring = Symbol('restore'));
    queued.length = 0;
    let snap = { data: '', cursor: 0 };
    try {
      snap = typeof api.sessions.snapshot === 'function'
        ? await api.sessions.snapshot(agent)
        : { data: await api.sessions.buffer(agent), cursor: null };
    } catch {
      // no session yet: start from an empty screen
    }
    if (token !== restoring || !term) return;
    term.reset();
    base = typeof snap.cursor === 'number' ? snap.cursor : 0;
    // Replies to queries inside old output must not reach the agent: keep
    // `restoring` set until xterm has parsed the replay.
    term.write(snap.data || '', () => {
      if (token !== restoring || !term) return;
      for (const [chunk, cursor] of queued.splice(0)) append(chunk, cursor);
      restoring = null;
    });
  }

  function create() {
    if (term || !host || disposed) return;
    hint = Object.assign(document.createElement('div'), { className: 'terminal-hint', hidden: true });
    hint.setAttribute('role', 'status');
    const screen = Object.assign(document.createElement('div'), { className: 'terminal-screen' });
    host.replaceChildren(screen, hint);
    term = new Terminal({
      fontFamily: css('--okt-font-mono', 'Cascadia Mono, Consolas, monospace'),
      fontSize: 13,
      lineHeight: 1.2,
      cursorBlink: false,
      scrollback: 5000,
      allowTransparency: true, // glass: the host's well shows through the transparent theme background
      theme: theme(),
    });
    fit = new FitAddon();
    term.loadAddon(fit);
    term.open(screen);
    term.onData((data) => {
      if (restoring) return; // answers to replayed queries
      if (REPLY.test(data)) {
        api.sessions.write(agent, data).catch(() => {});
        return;
      }
      if (!canType) {
        showHint(`${name} nimmt gerade keine Eingaben an.`);
        return;
      }
      api.sessions.write(agent, data).catch((err) => showHint(err?.message || 'Eingabe nicht gesendet.'));
    });
    // Ctrl+C copies a selection, otherwise it interrupts the agent. Ctrl+V pastes through the browser paste event.
    term.attachCustomKeyEventHandler((event) => {
      if (event.type !== 'keydown' || !event.ctrlKey) return true;
      if (event.key === 'c' && term.hasSelection()) {
        navigator.clipboard?.writeText(term.getSelection()).catch(() => {});
        return false;
      }
      return event.key !== 'v';
    });
    observer = new ResizeObserver(() => fitNow());
    observer.observe(host);
    restore();
  }

  const offData = api.sessions.onData((who, chunk, cursor) => {
    if (who !== agent || !term) return;
    if (restoring) queued.push([chunk, cursor]);
    else append(chunk, cursor);
  });

  return {
    attach(element) {
      if (disposed) return;
      host = element;
      create();
    },
    setVisible(isVisible) {
      visible = Boolean(isVisible);
      if (!visible || !term) return;
      requestAnimationFrame(() => {
        fitNow();
        term?.focus();
      });
    },
    update(state) {
      if (!term) return;
      const session = state?.sessions?.find((s) => s.agent === agent);
      const next = `${state?.project?.path ?? ''}|${session?.startedAt ?? ''}|${session?.pid ?? ''}`;
      canType = state?.protocol?.compatible !== false && ['starting', 'running'].includes(session?.state);
      if (next !== identity) {
        identity = next;
        restore();
      }
    },
    focus() {
      term?.focus();
    },
    dispose() {
      disposed = true;
      offData();
      clearTimeout(hintTimer);
      observer?.disconnect();
      term?.dispose();
      term = null;
      hint = null;
    },
  };
}
