/**
 * Terminal tab for one agent (T-008): xterm.js bound to the agent's PTY via
 * window.oktober.sessions (src/contract.md).
 *
 * - Lazy: xterm is created the first time the tab becomes visible.
 * - No lost output: on open (and after every restart) the main process ring
 *   buffer is replayed, then live `sessions.onData` chunks are appended.
 * - Keys go to `sessions.write`; size follows the host via FitAddon +
 *   ResizeObserver and is reported with `sessions.resize`.
 * Agent output is rendered by xterm only (canvas/DOM text), never as HTML.
 *
 * Usage (ui/app.mjs):
 *   const term = createTerminalView(agent, api);
 *   term.attach(panel.terminal);                       // the panel's terminal-host
 *   panel.root.addEventListener('terminalvisibility', (e) => term.setVisible(e.detail.visible));
 *   term.update(state);                                // on every ProjectState
 *   term.dispose();                                    // on teardown
 */
import { Terminal } from '../../node_modules/@xterm/xterm/lib/xterm.mjs';
import { FitAddon } from '../../node_modules/@xterm/addon-fit/lib/addon-fit.mjs';

const css = (name, fallback) => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

function theme() {
  return {
    background: css('--okt-color-canvas', '#0d0d0d'),
    foreground: css('--okt-color-text', '#f2f2f2'),
    cursor: css('--okt-color-text', '#f2f2f2'),
    cursorAccent: css('--okt-color-canvas', '#0d0d0d'),
    selectionBackground: css('--okt-color-surface-hover', '#292929'),
    selectionInactiveBackground: css('--okt-color-surface-elevated', '#202020'),
  };
}

export function createTerminalView(agent, api) {
  let host = null;
  let term = null;
  let fit = null;
  let observer = null;
  let visible = false;
  let startedAt = null; // identifies the PTY session the screen belongs to
  let loading = null;
  const pending = []; // live chunks that arrive while the buffer is replayed
  const offs = [];

  const fitNow = () => {
    if (!term || !visible || !host?.isConnected || host.clientWidth < 20) return;
    try {
      fit.fit();
    } catch {
      return; // host not laid out yet
    }
    api.sessions.resize(agent, term.cols, term.rows).catch(() => {});
  };

  async function replay() {
    if (!term) return;
    const mine = (loading = Symbol('load'));
    pending.length = 0;
    let text = '';
    try {
      text = await api.sessions.buffer(agent);
    } catch {
      text = '';
    }
    if (mine !== loading) return; // a newer replay started meanwhile
    term.reset();
    term.write(text);
    for (const chunk of pending.splice(0)) term.write(chunk);
    loading = null;
  }

  function create() {
    if (term || !host) return;
    host.replaceChildren();
    term = new Terminal({
      fontFamily: css('--okt-font-mono', 'Cascadia Mono, Consolas, monospace'),
      fontSize: 13,
      lineHeight: 1.2,
      cursorBlink: false,
      scrollback: 5000,
      allowProposedApi: false,
      convertEol: false,
      theme: theme(),
    });
    fit = new FitAddon();
    term.loadAddon(fit);
    term.open(host);
    term.onData((data) => {
      api.sessions.write(agent, data).catch(() => {}); // stopped agent: keys are dropped, the panel shows the state
    });
    // Ctrl+C copies when text is selected, otherwise it goes to the agent (interrupt). Ctrl+V pastes.
    term.attachCustomKeyEventHandler((event) => {
      if (event.type !== 'keydown' || !event.ctrlKey) return true;
      if (event.key === 'c' && term.hasSelection()) {
        navigator.clipboard?.writeText(term.getSelection()).catch(() => {});
        return false;
      }
      if (event.key === 'v') return false; // the browser's paste event reaches xterm, which sends it as input
      return true;
    });
    observer = new ResizeObserver(() => fitNow());
    observer.observe(host);
    replay();
  }

  offs.push(api.sessions.onData((who, chunk) => {
    if (who !== agent || !term) return;
    if (loading) pending.push(chunk);
    else term.write(chunk);
  }));

  return {
    attach(element) {
      host = element;
      if (visible) create();
    },
    setVisible(isVisible) {
      visible = Boolean(isVisible);
      if (!visible) return;
      if (!term) create();
      requestAnimationFrame(() => {
        fitNow();
        term?.focus();
      });
    },
    /** A new PTY session (start/restart) replaces the screen with its own buffer. */
    update(state) {
      const session = state?.sessions?.find((s) => s.agent === agent);
      const next = session?.startedAt ?? null;
      if (next !== startedAt) {
        startedAt = next;
        if (term) replay();
      }
    },
    focus() {
      term?.focus();
    },
    dispose() {
      offs.forEach((off) => off());
      observer?.disconnect();
      term?.dispose();
      term = null;
    },
  };
}
