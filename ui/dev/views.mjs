/**
 * Dev preview for the T-015 views (Übersicht, Aufgaben, Dateien) against the
 * mock API and local sample states (all six task columns, long texts, umlauts,
 * a <script> string in text and Markdown). Open with
 *   OKTOBER_MOCK=1 OKTOBER_ENTRY=ui/dev/views.html electron .
 * Query: ?view=overview|tasks|files  &source=mock|sample|empty|none  &area=<px height of the view area>
 * `window.__dev` is the test hook used by the Playwright checks.
 */

// ui/dom.mjs resolves icons as "../assets/icons/x.svg" relative to the *document*, which is right for
// ui/index.html but wrong one level deeper in ui/dev/. Dev pages only: point those URLs at the same files.
const imgSrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
Object.defineProperty(HTMLImageElement.prototype, 'src', {
  ...imgSrc,
  set(value) { imgSrc.set.call(this, String(value).replace(/^\.\.\/assets\//, '../../assets/')); },
});

const { el } = await import('../dom.mjs');
const { createMockApi } = await import('../mock-api.mjs');
const { createOverviewView } = await import('../views/overview.mjs');
const { createTasksView } = await import('../views/tasks.mjs');
const { createFilesView } = await import('../views/files.mjs');

const params = new URLSearchParams(location.search);
const api = createMockApi();
const emptyApi = createMockApi({ scenario: 'empty', previewAfterMs: 0 });

/* ---------- sample data ---------- */
const hoursAgo = (h) => new Date(Date.now() - h * 3600_000).toISOString();
const task = (n, title, extra = {}) => ({
  id: `T-${String(n).padStart(3, '0')}`, title, goal: 'G-1', owner: 'claude', lane: 'code', status: 'todo', priority: 'P2',
  dependsOn: [], updated: hoursAgo(1), lastLog: null, ...extra,
});

function sampleState() {
  const goals = [
    { id: 'G-1', title: 'Oktober.exe zeigt ein Projekt live aus .oktober/', success: 'In probelauf einen Task-Status ändern → Fortschritt und Aufgaben-Ansicht aktualisieren sich in ≤ 3 s; eine ungelesene FREIGABE erscheint auf der Freigabe-Karte und eine Antwort in der App schreibt eine Antwort:-Zeile in die Datei.', priority: 1, done: 8, total: 12 },
    { id: 'G-2', title: 'Beide Agenten laufen im Fenster und hören auf das Eingabefeld', success: 'probelauf öffnen → Claude und Codex laufen in ≤ 15 s im Terminal-Tab; „Beide“ erreicht beide Terminals.', priority: 1, done: 5, total: 5 },
    { id: 'G-3', title: 'Oberfläche und Bewegung wie „Oktober Black“', success: 'Rein schwarz-weiß, Layout und Motion wie das Video; Playwright-Smoke-Test grün.', priority: 2, done: 0, total: 0 },
    { id: 'G-4', title: '<script>alert("G-4")</script> Projekte, Werkzeug-Check und Einstellungen mit einem sehr langen Titel, der in der Karte umbrechen muss', success: '', priority: 9, done: 1, total: 3 },
  ];
  const tasks = [
    task(1, 'Electron-Gerüst', { status: 'done', owner: 'claude', updated: hoursAgo(30), lastLog: 'review → done: Gerüst startet, Installer-Konfiguration folgt.' }),
    task(2, 'Vertrag und Mock', { status: 'done', owner: 'claude', updated: hoursAgo(29) }),
    task(3, 'Design-Tokens, Schrift, Icons', { status: 'done', owner: 'codex', priority: 'P1', updated: hoursAgo(26), lastLog: 'done: Tokens aus dem Video, Inter lokal gebündelt.' }),
    task(5, 'Projektzustand lesen', { status: 'done', owner: 'claude', priority: 'P1', updated: hoursAgo(5) }),
    task(6, 'Tests für den Zustand', { status: 'done', owner: 'claude', updated: hoursAgo(4.5) }),
    task(7, 'Agenten-Sitzungen (node-pty)', { status: 'done', owner: 'claude', priority: 'P1', updated: hoursAgo(4) }),
    task(9, 'Composer mit Empfängerwahl', { status: 'done', owner: 'codex', updated: hoursAgo(3) }),
    task(17, 'Installer (NSIS)', { status: 'done', owner: 'claude', priority: 'P3', goal: 'G-5', updated: hoursAgo(2) }),
    task(4, 'Statische Shell nach dem Video', { status: 'review', owner: 'codex', priority: 'P1', updated: hoursAgo(0.4), lastLog: 'DONE gesendet: Layout bei 1920×1080 und 1280×800 geprüft, Screenshots liegen im Ordner.' }),
    task(14, 'Projekte und Start', { status: 'review', owner: 'codex', updated: hoursAgo(0.8), lastLog: 'review' }),
    task(12, 'Aktivitäts-Feed mit Owner-Zeilen und Nachrichten der Agenten', { status: 'doing', owner: 'codex', priority: 'P1', updated: hoursAgo(0.1), lastLog: 'doing: Feed-Karten und Stagger-Animation werden gerade angebunden, danach folgt der Review durch Claude.' }),
    task(13, 'Freigabe-Karte und Antwort-Dialog', { status: 'doing', owner: 'claude', priority: 'P1', updated: hoursAgo(0.2), lastLog: 'doing: Modul eigenständig, Codex bindet es ein.' }),
    task(15, 'Ansichten Übersicht, Aufgaben und Dateien', { status: 'doing', owner: 'claude', updated: hoursAgo(0.3), lastLog: '<img src=x onerror=alert(1)> Dieser Text bleibt Text.' }),
    task(8, 'Terminal-Tab mit xterm.js', { status: 'todo', owner: 'codex', priority: 'P1', updated: hoursAgo(2), lastLog: 'todo: wartet auf die Shell.' }),
    task(16, 'Einstellungen: Modell, Aufwand und Ordner', { status: 'todo', owner: 'codex', updated: hoursAgo(6) }),
    task(18, 'App-Icon', { status: 'todo', owner: 'codex', priority: 'P3', goal: 'G-5', updated: hoursAgo(60) }),
    task(19, '<script>alert(19)</script> Smoke-Test und Fehlersuche', { status: 'todo', owner: 'codex', priority: 'P1', updated: hoursAgo(8) }),
    task(20, 'Probelauf mit echten Agenten in einem frischen Projekt durchführen und die Ergebnisse in einer ausführlichen Notiz festhalten', { status: 'todo', owner: 'claude', priority: 'P2', updated: hoursAgo(200), lastLog: 'Wartet auf Anmeldung von claude und codex im Terminal; danach Probelauf starten und Zeiten messen.' }),
    task(21, 'Hub-Umstieg: start.bat und neues-projekt.bat ersetzen', { status: 'blocked', owner: 'claude', priority: 'P1', goal: 'G-5', updated: hoursAgo(1), lastLog: 'blocked: wartet auf FREIGABE des Owners (Änderung außerhalb dieses Ordners).' }),
    task(22, 'Tastaturkürzel für die Suche', { status: 'proposed', owner: 'codex', priority: 'P3', goal: 'G-3', updated: hoursAgo(12), lastLog: 'proposed: Strg+K öffnet Suche, Pfeiltasten wählen.' }),
    task(23, 'Barrierefreiheit der Dialoge prüfen', { status: 'proposed', owner: 'codex', priority: 'P3', goal: 'G-3', updated: null }),
  ];
  const decision = (n, text, reason, hour) => ({ id: `D-${String(n).padStart(3, '0')}`, date: `2026-10-${String(9 - Math.floor(hour / 24)).padStart(2, '0')} ${String(14 - (hour % 14)).padStart(2, '0')}:${String((n * 7) % 60).padStart(2, '0')}`, text, reason });
  const decisions = [
    decision(15, 'Owner: Codex bekommt Hilfe von Claude-Subagenten Sonnet 5.5 und Haiku (Aufwand max). Umverteilt: T-013 + T-015 → Sonnet 5.5, T-016 + T-018 → Haiku 4.5. Lane-Ausnahme nur über grants der Tasks; jedes Modul ist eigenständig.', 'Owner-Anweisung zur Beschleunigung, Codex ist Engpass', 0),
    decision(14, 'Owner (im Codex-Pane): stehende Freigabe für alle nötigen Schritte innerhalb dieses Projektordners, keine Rückfragen.', 'Owner-Anweisung; §8-Fälle sind nicht ausdrücklich aufgehoben', 1),
    decision(13, 'Motion-Scouting angenommen mit Einschränkung: App-Motion nur CSS/WAAPI aus Tokens, keine HyperFrames-Komponenten im Renderer.', 'Renderer bleibt klein und deterministisch', 3),
    decision(12, 'oktober.config.json → motion.fontLicenses = ["OFL-1.1"] wie im Hub; Inter darf gebündelt werden.', '', 5),
    decision(11, 'Codex-Modelle: Hauptmodell gpt-6.1-sol/ultra; Subagenten gpt-6-astra (max|ultra), gpt-6-luna (max) je Spawn.', 'unbekannte Kombinationen werden abgelehnt, nie still ersetzt', 6),
    decision(10, 'Review übernommen: Zustellung pro Empfänger („ins Terminal geschrieben“), Prozessbaum-Regel, Polling hält letzten gültigen Stand.', 'Codex-Review', 9),
    decision(9, 'Einwand angenommen: App bündelt eine geprüfte, versionierte Kopie der Hub-Protokollbibliothek; Projekte werden nur als Daten gelesen, nie importiert.', 'Projektcode liefe sonst mit Main-Prozess-Rechten', 12),
    decision(8, 'Schrift Inter (OFL-1.1, lokal gebündelt).', 'nächste Entsprechung zum Video', 14),
    decision(7, 'Owner: Agenten starten sofort beim Öffnen eines Projekts.', 'Owner-Antwort Phase 4', 18),
    decision(6, 'Owner: nur Installer (NSIS, pro Benutzer, ohne Admin), kein Portable.', 'Owner-Antwort Phase 4', 20),
    decision(5, 'Oberfläche rein schwarz-weiß wie das Video, keine WIED-Farben.', 'Owner-Antwort', 22),
    decision(4, 'Eine sehr_lange_Zeichenkette_ohne_Leerzeichen_die_trotzdem_umbrechen_muss_und_nie_horizontal_scrollen_darf_C:\\Users\\HFL\\Desktop\\Oktober-Projekte\\oktober-exe-programm\\src\\main\\controller.mjs', '<script>alert("Grund")</script>', 30),
  ];
  const state = structuredClone({
    contract: 1, updatedAt: new Date().toISOString(), error: null, protocol: { supported: 'hub cbcba10', compatible: true },
    project: { path: 'C:\\Users\\HFL\\Desktop\\Oktober-Projekte\\oktober-exe-programm', name: 'Oktober Desktop', slug: 'oktober-desktop', autonomy: 'until-goal', hubPath: null },
    goals, currentGoal: goals[0], tasks, progress: { done: 8, total: 12 }, approvals: [], unread: { claude: 0, codex: 0, human: 0 }, decisions,
    activity: { claude: [], codex: [] }, sessions: [],
  });
  return state;
}

const RICH_DOCS = {
  brief: `# Oktober Desktop — Project Brief

Dies ist ein **Beispieltext** mit *Kursiv*, ***beidem***, \`Inline-Code\`, einem Link zu [Electron](https://www.electronjs.org/) und einer nackten Adresse https://playwright.dev/docs/api/class-electron.
Der Satz geht in der nächsten Zeile weiter (Soft-Break), und ein harter Umbruch folgt
nach zwei Leerzeichen.

## 1. Ziele

- [x] Rein schwarz-weiße Oberfläche
- [ ] Bewegung ruhig und klar
  - Unterpunkt mit **Fett**
  - noch einer mit \`code\` und Umlauten: Größe, Übergänge, Ärger
- Ein Eintrag mit **sehr langem** Text, der umbrechen muss, weil er deutlich länger ist als eine einzelne Zeile in der Dateiansicht, auch bei breiten Fenstern.

1. Erstens
2. Zweitens
   1. Zwei-a
   2. Zwei-b
3. Drittens

> Zitat aus dem Owner-Chat: „Gestalte Oktober in Schwarz. Modern, einfach und mit ruhiger Bewegung.“
> Zweite Zeile desselben Zitats.

### Tabelle

| Bereich | Owner | Status |
|---|:---:|--:|
| Kern | Claude | fertig |
| Oberfläche | Codex | in Arbeit |
| Ein langer Zelleninhalt mit \`code | pipe\` und **fett** | beide | 12 |

### Code

\`\`\`js
const state = await window.oktober.projects.current();
console.log(state.goals.length); // eine sehr lange Zeile, die horizontal im Codeblock scrollen darf, nicht auf der Seite: 0123456789 0123456789 0123456789 0123456789 0123456789
\`\`\`

---

Gefährliche Texte bleiben Text: <script>alert(1)</script> und <img src=x onerror=alert(1)> sowie [Klick mich](javascript:alert(1)) und [Datei](docs/x.md) und [Fremd](http://example.com).

<!-- Kommentar: bleibt sichtbar, ist aber unformatiert und gedämpft.
- 2026-10-06 14:55 · D-001 · <Entscheidung> · Grund: <eine Zeile>
-->

#### Kleine Überschrift

Pfad ohne Leerzeichen: C:\\Users\\HFL\\Desktop\\Oktober-Projekte\\oktober-exe-programm\\src\\main\\controller.mjs und eine lange Adresse https://example.com/ein/sehr/langer/pfad/der/nicht/enden/will/und/umbrechen/muss/index.html?query=1&other=zwei.
`,
  masterPrompt: `# Master Prompt

## Schritt 1 — Gerüst (claude)

Electron mit **sandboxed** Renderer. Danach:

| Schritt | Owner | Ergebnis |
|---|---|---|
| 1 | claude | Gerüst |
| 2 | claude | Vertrag und Mock |
| 3 | codex | Tokens, Schrift, Icons |
| 4 | codex | Statische Shell |

## Schritt 2 — Zustand

1. Dateien lesen
2. Zustand bauen
3. Änderungen beobachten
`,
  goals: `# Ziele

Projekt: Oktober Desktop (\`Oktober.exe\`).

## G-1 Oktober.exe zeigt ein Projekt live aus \`.oktober/\`
Erfolg: In \`probelauf\` einen Task-Status ändern → Aufgaben-Ansicht aktualisiert sich in ≤ 3 s.
Priorität: 1
`,
  decisions: `# Entscheidungen

<!-- Owner: Claude (Boss). Append-only, newest at the bottom. One line each:
- 2026-10-06 14:55 · D-001 · <Entscheidung> · Grund: <eine Zeile> · re: <message id>
-->
- 2026-10-09 13:45 · D-001 · Projekt = „Oktober Desktop“ · Grund: Node an Bord
- 2026-10-09 13:50 · D-004 · Owner: nur Installer · Grund: Owner-Antwort
`,
  idea: '',
};

/* ---------- state plumbing ---------- */
const dev = { api, opened: [], revealed: [], source: null, view: null };
window.__dev = dev;
let mockState = null;
const samples = { sample: sampleState(), empty: null, none: null };
samples.empty = await emptyApi.projects.current();

const proxy = {
  ...api,
  files: {
    read: (name) => {
      if (dev.source === 'sample') {
        if (name === 'board') return Promise.reject(new Error('Diese Datei gibt es in diesem Projekt noch nicht.'));
        return Promise.resolve({ name, path: `C:\\Users\\HFL\\Desktop\\Oktober-Projekte\\oktober-exe-programm\\${name}.md`, text: RICH_DOCS[name] ?? '' });
      }
      return api.files.read(name);
    },
    reveal: (name) => { dev.revealed.push(name ?? null); return api.files.reveal(name); },
  },
  shell: { openExternal: (url) => { dev.opened.push(url); return api.shell.openExternal(url); } },
};
dev.setDoc = (name, text) => { RICH_DOCS[name] = text; };

const views = {
  overview: createOverviewView(proxy),
  tasks: createTasksView(proxy),
  files: createFilesView(proxy),
};
dev.views = views;
const currentState = () => (dev.source === 'mock' ? mockState : dev.source === 'none' ? null : samples[dev.source]);
const pushAll = () => { const state = currentState(); for (const view of Object.values(views)) view.update(state); };
dev.pushAll = pushAll;
dev.state = currentState;
dev.setSample = (state) => { samples.sample = state; if (dev.source === 'sample') pushAll(); };

api.projects.onState((state) => { mockState = state; if (dev.source === 'mock') pushAll(); });
mockState = await api.projects.current();

/* ---------- dev chrome ---------- */
const host = document.getElementById('view-host');
const switchView = document.getElementById('view-switch');
const switchSource = document.getElementById('source-switch');
const viewButtons = new Map();
const sourceButtons = new Map();
const press = (map, key) => map.forEach((node, name) => node.setAttribute('aria-pressed', String(name === key)));

dev.setView = (name) => {
  dev.view = name;
  host.replaceChildren(views[name].root);
  press(viewButtons, name);
};
dev.setSource = (name) => {
  dev.source = name;
  press(sourceButtons, name);
  // Files view: a new data source means a new project path, so the selected file is read again.
  pushAll();
};
[['overview', 'Übersicht'], ['tasks', 'Aufgaben'], ['files', 'Dateien']].forEach(([name, label]) => {
  const node = el('button', { type: 'button', text: label, 'aria-pressed': 'false', onclick: () => dev.setView(name) });
  viewButtons.set(name, node);
  switchView.append(node);
});
[['mock', 'Mock'], ['sample', 'Beispiel (lang)'], ['empty', 'Leer'], ['none', 'Kein Projekt']].forEach(([name, label]) => {
  const node = el('button', { type: 'button', text: label, 'aria-pressed': 'false', onclick: () => dev.setSource(name) });
  sourceButtons.set(name, node);
  switchSource.append(node);
});

// A fixed height for the view area, e.g. 420 to see how the views behave when the shell leaves little room.
dev.setArea = (px) => {
  host.style.flex = px > 0 ? '0 0 auto' : '';
  host.style.height = px > 0 ? `${px}px` : '';
};
dev.setArea(Number(params.get('area')));
dev.setSource(['mock', 'sample', 'empty', 'none'].includes(params.get('source')) ? params.get('source') : 'mock');
dev.setView(['overview', 'tasks', 'files'].includes(params.get('view')) ? params.get('view') : 'overview');
dev.ready = true;
