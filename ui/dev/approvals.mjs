/**
 * Dev preview for the T-013 approval dialog. A stand-in stat card ("Freigaben",
 * driven by approvalSummary) opens the dialog; the data comes from the mock API
 * (1 FREIGABE) or from local demo states (several types, long text, answered,
 * an archived one that rejects). Open with
 *   OKTOBER_MOCK=1 OKTOBER_ENTRY=ui/dev/approvals.html electron .
 * Query: ?source=mock|demo|empty  &open=1 (open the dialog right away)
 * `window.__dev` is the test hook used by the Playwright checks.
 */

// ui/dom.mjs resolves icons as "../assets/icons/x.svg" relative to the *document*, which is right for
// ui/index.html but wrong one level deeper in ui/dev/. Dev pages only: point those URLs at the same files.
const imgSrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
Object.defineProperty(HTMLImageElement.prototype, 'src', {
  ...imgSrc,
  set(value) { imgSrc.set.call(this, String(value).replace(/^\.\.\/assets\//, '../../assets/')); },
});

const { el, icon } = await import('../dom.mjs');
const { createMockApi } = await import('../mock-api.mjs');
const { createApprovalDialog, approvalSummary } = await import('../components/approval-dialog.mjs');

const params = new URLSearchParams(location.search);
const dev = { source: null, paused: false, opened: [], answered: [], pending: null };
window.__dev = dev;

/* ---------- logging ---------- */
const logList = document.getElementById('api-log');
const log = (line) => {
  logList.prepend(el('li', { text: `${new Date().toLocaleTimeString('de-DE')}  ${line}` }));
  while (logList.children.length > 40) logList.lastElementChild.remove();
};
const short = (id) => String(id).replace(/^\d{8}-\d{6}-/, '');

/* ---------- local demo API (same behaviour as the mock plus a few extras) ---------- */
const at = (minutesAgo) => new Date(Date.now() - minutesAgo * 60_000).toISOString();
function demoState() {
  const long = Array.from({ length: 6 }, (_, i) => `Absatz ${i + 1}: Dieser Absatz ist absichtlich lang, damit der Dialog scrollen muss und die Antwortfelder weit unten liegen. Er enthält Umlaute (Größe, Übergänge, Ärger) und eine sehr_lange_Zeichenkette_ohne_Leerzeichen_die_trotzdem_umbrechen_muss_C:\\Users\\HFL\\Desktop\\Oktober-Projekte\\oktober-exe-programm\\src\\main\\controller.mjs.`).join('\n\n');
  const state = {
    contract: 1, updatedAt: new Date().toISOString(), error: null, protocol: { supported: 'hub cbcba10', compatible: true },
    project: { path: 'C:\\Users\\HFL\\Desktop\\Oktober-Projekte\\oktober-desktop', name: 'Oktober Desktop', slug: 'oktober-desktop', autonomy: 'until-goal', hubPath: null },
    goals: [], currentGoal: null, tasks: [], progress: { done: 0, total: 0 }, decisions: [], activity: { claude: [], codex: [] }, sessions: [],
    unread: { claude: 0, codex: 0, human: 4 },
    approvals: [
      { id: '20261009-102900-codex-FREIGABE-designrichtung-demo', type: 'FREIGABE', from: 'codex', priority: 'P1', created: at(12), answer: null,
        title: 'Designrichtung gemeinsam prüfen',
        body: 'Entwurf 04 „Oktober Black“ ist fertig. Bitte **freigeben** oder Änderungen nennen.\n\n- Layout bei 1920×1080 und 1280×800 geprüft\n- Bewegung: Fades 160–480 ms, kein Bounce\n- [ ] Owner prüft die Vorschau\n- [x] Smoke-Test grün\n\nVorschau: [Playwright-Bericht](https://playwright.dev/docs/api/class-electron) oder https://example.com/vorschau.\n\n```\nnpm run test:e2e\n```\n\n> Hinweis: <script>alert(1)</script> und <img src=x onerror=alert(1)> bleiben Text.\n\n| Seite | Ergebnis |\n|---|---|\n| Übersicht | ok |\n| Aufgaben | ok |' },
      { id: '20261009-103100-claude-FRAGE-installer-pro-benutzer', type: 'FRAGE', from: 'claude', priority: 'P2', created: at(95), answer: null,
        title: 'Soll der Installer pro Benutzer oder für alle Benutzer installieren?',
        body: 'Pro Benutzer braucht keine Adminrechte.\nFür alle Benutzer braucht eine Rückfrage der Benutzerkontensteuerung.\n\nMein Vorschlag: **pro Benutzer** (D-004).' },
      { id: '20261009-103500-codex-INFO-smoke-test-gruen', type: 'INFO', from: 'codex', priority: 'P3', created: at(1500), answer: null,
        title: 'Smoke-Test ist grün', body: 'Alle 14 Prüfungen laufen durch. Keine Aktion nötig.' },
      { id: '20261009-103900-claude-FREIGABE-zweiter-entwurf', type: 'FREIGABE', from: 'claude', priority: 'P2', created: at(30), answer: 'Freigegeben, bitte weiter mit T-015.',
        // Like the real parser, the body still holds the owner's "Antwort:" line; the dialog shows it only in the answered block.
        title: 'Zweiter Entwurf liegt bereit', body: 'Der zweite Entwurf ist fertig.\n\nAntwort: Freigegeben, bitte weiter mit T-015.' },
      { id: '20261009-104200-codex-FRAGE-archiviert-beim-antworten', type: 'FRAGE', from: 'codex', priority: 'P2', created: at(5), answer: null,
        title: 'Diese Nachricht wird beim Antworten archiviert (Fehlerfall)', body: 'Die Antwort wird mit einem Fehler abgelehnt, weil der Agent die Datei inzwischen archiviert hat.' },
      { id: '20261009-104500-codex-FREIGABE-langer-text-zum-scrollen', type: 'FREIGABE', from: 'codex', priority: 'P2', created: at(2), answer: null,
        title: 'Sehr langer Titel, der in mehreren Zeilen umbrechen muss, damit wir sehen, wie der Dialog mit viel Text umgeht', body: long },
    ],
  };
  return state;
}
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function createDemoApi() {
  const listeners = new Set();
  const state = demoState();
  const push = () => { state.updatedAt = new Date().toISOString(); listeners.forEach((cb) => cb(structuredClone(state))); };
  return {
    current: async () => structuredClone(state),
    onState: (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    archive(id) { state.approvals = state.approvals.filter((a) => a.id !== id); push(); },
    approvals: {
      answer: async (id, text) => {
        await delay(350);
        const a = state.approvals.find((x) => x.id === id);
        if (!a) throw new Error('Diese Freigabe gibt es nicht mehr.');
        if (a.answer) throw new Error('Diese Freigabe ist schon beantwortet.');
        if (id.includes('archiviert')) throw new Error('Diese Freigabe wurde inzwischen erledigt und archiviert.');
        if (!String(text ?? '').trim()) throw new Error('Die Antwort ist leer.');
        a.answer = String(text).replace(/\s*\r?\n\s*/g, ' ').trim();   // the main process writes one line
        push();
        return structuredClone(a);
      },
    },
  };
}

/* ---------- sources ---------- */
const mockApi = createMockApi({ scenario: 'preview', previewAfterMs: 0 });
const emptyApi = createMockApi({ scenario: 'empty', previewAfterMs: 0 });
const demoApi = createDemoApi();
const sources = { mock: mockApi, demo: { ...demoApi, projects: { current: demoApi.current, onState: demoApi.onState } }, empty: emptyApi };
const projectsOf = (source) => (source === 'demo' ? sources.demo.projects : sources[source].projects);
const apiOf = (source) => (source === 'demo' ? sources.demo : sources[source]);

// The dialog talks to whichever source is active, and every answer call is logged.
const proxy = {
  approvals: {
    answer: async (id, text) => {
      try {
        const result = await apiOf(dev.source).approvals.answer(id, text);
        log(`approvals.answer(${short(id)}) ok`);
        dev.answered.push({ id, text });
        return result;
      } catch (error) {
        log(`approvals.answer(${short(id)}) Fehler: ${error.message}`);
        throw error;
      }
    },
  },
  shell: {
    openExternal: async (url) => {
      dev.opened.push(url);
      log(`shell.openExternal(${url})`);
      if (!/^https:\/\//.test(url)) throw new Error('Nur https-Links werden geöffnet.');
      return true;
    },
  },
};

/* ---------- stat card + dialog ---------- */
const dialog = createApprovalDialog(proxy, { onAnswered: (id) => log(`Dialog: Antwort für ${short(id)} übergeben`) });
const statLabel = el('span', { class: 'dev-label', text: 'Freigaben' });
const statValue = el('strong');
const statDetail = el('p');
const stat = el('button', { type: 'button', class: 'dev-card', 'data-testid': 'approval-card', onclick: () => dialog.open() }, statLabel, statValue, statDetail, icon('arrow-up', 16));
document.getElementById('stat-slot').replaceWith(stat);

let lastState = null;
function apply(state) {
  lastState = state;
  const summary = approvalSummary(state);
  statValue.textContent = summary.label;
  statDetail.textContent = summary.detail || 'Hier erscheinen Rückfragen und Freigaben';
  dialog.update(state);
}
const feed = (source) => (state) => {
  if (source !== dev.source) return;
  if (dev.paused) { dev.pending = state; log('State-Update zurückgehalten (pausiert)'); return; }
  apply(state);
};
for (const name of Object.keys(sources)) projectsOf(name).onState(feed(name));

dev.dialog = dialog;
dev.summary = () => approvalSummary(lastState);
dev.setSource = async (name) => {
  dev.source = name;
  dev.pending = null;
  sourceButtons.forEach((node, key) => node.setAttribute('aria-pressed', String(key === name)));
  apply(await projectsOf(name).current());
};
dev.setPaused = (value) => {
  dev.paused = value;
  pauseBox.checked = value;
  if (!value && dev.pending) { apply(dev.pending); dev.pending = null; }
};
// Another window answers the first open approval while this dialog still shows its form.
dev.answerExternally = async () => {
  const state = await projectsOf(dev.source).current();
  const open = state.approvals.find((a) => !a.answer);
  if (!open) { log('Kein offener Eintrag'); return null; }
  await apiOf(dev.source).approvals.answer(open.id, 'Extern beantwortet (anderes Fenster)');
  log(`extern beantwortet: ${short(open.id)}`);
  return open.id;
};
// The agent archives (removes) an approval.
dev.archive = (id) => { demoApi.archive(id); };

/* ---------- dev chrome ---------- */
const sourceButtons = new Map();
const sourceSwitch = document.getElementById('source-switch');
[['mock', 'Mock (1 Freigabe)'], ['demo', 'Mehrere Beispiele'], ['empty', 'Leer']].forEach(([name, label]) => {
  const node = el('button', { type: 'button', text: label, 'aria-pressed': 'false', onclick: () => dev.setSource(name) });
  sourceButtons.set(name, node);
  sourceSwitch.append(node);
});
const pauseBox = el('input', { type: 'checkbox', id: 'pause', onchange: (event) => dev.setPaused(event.target.checked) });
const raceTools = document.getElementById('race-tools');
raceTools.append(
  el('label', { for: 'pause' }, pauseBox, 'State-Updates pausieren'),
  el('button', { type: 'button', text: 'Extern beantworten', onclick: () => dev.answerExternally() }));

await dev.setSource(['mock', 'demo', 'empty'].includes(params.get('source')) ? params.get('source') : 'mock');
if (params.get('open')) dialog.open();
dev.ready = true;
