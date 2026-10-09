import { el, icon, button, showError } from './dom.mjs';
import { createAgentPanel } from './components/agent-panel.mjs';
import { createComposer } from './components/composer.mjs';
import { openDialog, showProjectDialog } from './dialogs.mjs';
import { createApprovalDialog } from './components/approval-dialog.mjs';
import { createTasksView } from './views/tasks.mjs';
import { createFilesView } from './views/files.mjs';
import { createOverviewView } from './views/overview.mjs';
import { createSettingsView } from './views/settings.mjs';

const params = new URLSearchParams(location.search);
const useMock = params.has('mock') || !window.oktober?.projects;
const api = useMock ? (await import('./mock-api.mjs')).createMockApi({
  scenario: params.get('scenario') || params.get('scene') || 'default', previewAfterMs: params.has('static') ? 0 : 4000,
}) : window.oktober;
let state = null;
let view = 'overview';
let recent = [];
let settings = null;
let toolIssue = null;
let opening = false;
const mountedViews = new Map();
const cleanup = [];
const banner = el('div', { class: 'error-banner', role: 'alert', hidden: true });
const notify = error => showError(error, banner);
const safely = action => async (...args) => { try { return await action(...args); } catch (error) { notify(error); } };
const openProject = async path => {
  if (opening) throw new Error('Ein Projekt wird bereits geöffnet.');
  if (state?.project?.path !== path && state?.sessions?.some(session => ['running', 'starting'].includes(session.state))) {
    const allowed = await confirmSwitch(); if (!allowed) throw new Error('Projektwechsel abgebrochen.');
  }
  opening = true;
  try { applyState(await api.projects.open(path)); recent = await api.projects.list(); settings = await api.settings.get(); renderRecent(); }
  finally { opening = false; }
};
const projectPicker = safely(() => showProjectDialog(api, openProject));

const navItems = [
  ['overview', 'Übersicht', 'layout-dashboard'], ['tasks', 'Aufgaben', 'list-checks'],
  ['conversations', 'Gespräche', 'messages-square'], ['files', 'Dateien', 'folder'],
];
const navButtons = new Map();
function changeView(next) {
  view = next;
  for (const [id, node] of navButtons) {
    node.classList.toggle('active', id === view);
    if (id === view) node.setAttribute('aria-current', 'page'); else node.removeAttribute('aria-current');
  }
  renderView();
}
const navigation = el('nav', { class: 'sidebar-nav', 'aria-label': 'Hauptnavigation' },
  navItems.map(([id, label, name]) => {
    const node = button(label, () => changeView(id), { name, className: 'nav-button' });
    node.append(el('span', { class: 'nav-count' })); navButtons.set(id, node); return node;
  }));
const projectName = el('span', { text: 'Projekt wählen' });
const recentHost = el('div', { class: 'recent-projects' });
const connection = el('span', { class: 'connection-state' }, el('i'), 'Lokal verbunden');
const sidebar = el('aside', { class: 'sidebar' },
  el('div', { class: 'brand' }, el('img', { class: 'brand-mark', src: '../assets/icon.svg', alt: '' }), el('span', { text: 'Oktober' })),
  el('button', { class: 'project-switcher', type: 'button', onclick: projectPicker },
    el('span', { class: 'project-avatar', text: 'O' }), el('span', { class: 'project-name' }, el('small', { text: 'PROJEKT' }), projectName), icon('chevron-down', 16)),
  navigation,
  el('div', { class: 'sidebar-section' }, el('span', { class: 'section-label', text: 'LETZTE PROJEKTE' }),
    el('button', { class: 'icon-button', type: 'button', title: 'Neues Projekt', 'aria-label': 'Neues Projekt', onclick: projectPicker }, icon('plus', 16))),
  recentHost,
  el('div', { class: 'sidebar-bottom' }, connection,
    button('Einstellungen', () => changeView('settings'), { name: 'settings', className: 'nav-button' }),
    el('div', { class: 'owner-profile' }, el('span', { class: 'owner-avatar', text: 'DU' }),
      el('div', {}, el('strong', { text: 'Dein Arbeitsraum' }), el('small', { text: 'Lokal auf diesem Computer' })), icon('chevron-down', 16))));

const breadcrumb = el('span', { class: 'breadcrumb', text: 'Oktober / Projekt' });
const agentsCount = el('span', { class: 'agents-count', text: 'Keine Agenten aktiv' });
const controls = el('div', { class: 'window-controls' },
  [['minus', 'Minimieren', () => api.window.minimize()], ['square', 'Fenstergröße ändern', () => api.window.toggleMaximize()], ['x', 'Fenster schließen', () => api.window.close()]].map(([name, label, action]) =>
    el('button', { class: 'icon-button', type: 'button', 'aria-label': label, title: label, onclick: safely(action) }, icon(name, 16))));
const header = el('header', { class: 'workspace-header' },
  el('div', {}, breadcrumb, el('h1', { class: 'workspace-title', text: 'Dein Arbeitsraum' })),
  el('div', { class: 'header-actions' }, button('Suchen', showSearch, { name: 'search', className: 'search-trigger' }),
    agentsCount, controls));

const goalTitle = el('strong', { class: 'stat-value goal-title' });
const goalDetail = el('p', { class: 'stat-detail' });
const progressValue = el('strong', { class: 'stat-value' });
const progressFill = el('span');
const progressTrack = el('div', { class: 'progress-track', role: 'progressbar', 'aria-label': 'Erledigte Aufgaben' }, progressFill);
const approvalTitle = el('strong', { class: 'stat-value', 'data-testid': 'approval-count' });
const approvalDetail = el('p', { class: 'stat-detail' });
const approvalDialog = createApprovalDialog(api, { onAnswered: () => { safely(refresh)(); } });
const approvalLabel = el('span', { class: 'stat-label', text: 'DESIGNVORSCHAU' });
const approvalCard = el('button', { type: 'button', class: 'stat-card approval-summary', onclick: () => approvalDialog.open() },
  approvalLabel, approvalTitle, approvalDetail, icon('arrow-right', 16));
const summary = el('section', { class: 'summary-grid', 'aria-label': 'Projektstatus' },
  el('button', { type: 'button', class: 'stat-card goal-summary', onclick: () => changeView('goals'), 'aria-label': 'Ziele und Entscheidungen ansehen' }, el('span', { class: 'stat-label', text: 'AKTUELLES ZIEL' }), goalTitle, goalDetail),
  el('article', { class: 'stat-card' }, el('span', { class: 'stat-label', text: 'FORTSCHRITT' }), progressValue, progressTrack), approvalCard);

const panels = ['claude', 'codex'].map(agent => createAgentPanel(agent, {
  onSessionAction: safely(async (id, session) => {
    if (['running', 'starting'].includes(session?.state)) await api.sessions.stop(id); else await api.sessions.start(id);
    await refresh();
  }),
  onResult: item => openDialog(item.title, el('div', {}, el('p', { text: item.text }), el('p', { class: 'muted', text: item.task ? `${item.task} · Ergebnis zur Prüfung` : 'Ergebnis zur Prüfung' }))),
}));
const agentGrid = el('main', { class: 'agent-grid', 'aria-label': 'Agenten-Arbeitsbereich' }, panels.map(panel => panel.root));
const viewHost = el('main', { class: 'view-panel', hidden: true, 'aria-live': 'polite' });
const composer = createComposer(api);
const workspace = el('div', { class: 'workspace' }, header, banner, summary, agentGrid, viewHost, composer.root,
  useMock ? el('div', { class: 'mock-label', text: 'Designvorschau · Beispieldaten' }) : null);
document.getElementById('app').replaceChildren(el('div', { class: 'app-shell' }, sidebar, workspace));

function renderRecent() {
  const paths = settings?.recent || [];
  const ordered = paths.map(path => recent.find(project => project.path === path)).filter(Boolean);
  recentHost.replaceChildren(...(ordered.length ? ordered : recent).slice(0, 3).map(project => button(project.name, safely(() => openProject(project.path)), { className: 'recent-project' })));
}
function applyState(next) {
  if (!next) { state = null; } else {
    if (state?.project?.path === next.project?.path && Date.parse(next.updatedAt) < Date.parse(state.updatedAt)) return;
    state = next;
  }
  projectName.textContent = state?.project?.name || 'Projekt wählen';
  breadcrumb.textContent = `Oktober / ${state?.project?.name || 'Projekt wählen'}`;
  goalTitle.textContent = state?.currentGoal?.title || 'Ein gemeinsamer Plan';
  goalDetail.textContent = state?.currentGoal?.success || 'Wähle ein Projekt, um mit Claude und Codex zu starten.';
  const done = state?.progress?.done || 0;
  const total = state?.progress?.total || 0;
  progressValue.replaceChildren(el('span', { text: done }), el('small', { text: ` / ${total} Aufgaben` }));
  progressFill.style.width = `${total ? Math.min(100, 100 * done / total) : 0}%`;
  progressTrack.setAttribute('aria-valuenow', String(done));
  progressTrack.setAttribute('aria-valuemin', '0');
  progressTrack.setAttribute('aria-valuemax', String(total || 1));
  const approvals = state?.approvals || [];
  const pending = approvals.filter(item => item.type !== 'INFO' && !item.answer).length;
  approvalLabel.textContent = approvals.length ? 'FREIGABEN' : 'DESIGNVORSCHAU';
  approvalTitle.textContent = pending ? `${pending} ${pending === 1 ? 'Freigabe' : 'Freigaben'}` : approvals.some(item => item.answer) ? 'Antwort übermittelt' : 'Noch kein Entwurf';
  approvalDetail.textContent = pending ? 'Bereit für deine Prüfung' : approvals.some(item => item.answer) ? 'Wartet auf Agent' : 'Hier erscheinen Ergebnisse';
  approvalCard.disabled = !approvals.length;
  approvalDialog.update(state);
  agentsCount.textContent = `${state?.sessions?.filter(s => s.state === 'running').length || 0} Agenten aktiv`;
  connection.classList.toggle('disconnected', !state);
  navButtons.get('tasks').lastChild.textContent = String(state?.tasks?.filter(task => task.status !== 'done').length || 0);
  navButtons.get('conversations').lastChild.textContent = String(state?.unread?.human || 0);
  for (const panel of panels) panel.update(state);
  composer.setEnabled(Boolean(state && state.protocol?.compatible !== false));
  if (state?.error) notify(state.error);
  else if (state?.protocol?.compatible === false) notify('Dieses Projekt nutzt eine nicht unterstützte Protokollversion. Es wird nur zum Lesen geöffnet.');
  else if (toolIssue) notify(toolIssue);
  else { banner.textContent = ''; banner.hidden = true; }
  renderView();
}
async function refresh() { applyState(await api.projects.current()); }

function renderView() {
  const isAgentView = view === 'overview' || view === 'conversations';
  agentGrid.hidden = !isAgentView;
  viewHost.hidden = isAgentView;
  if (isAgentView) return;
  const factories = { tasks: createTasksView, files: createFilesView, goals: createOverviewView, settings: createSettingsView };
  if (factories[view]) {
    let module = mountedViews.get(view);
    if (!module) { module = factories[view](api); mountedViews.set(view, module); }
    if (viewHost.firstChild !== module.root) viewHost.replaceChildren(module.root);
    module.update(state); return;
  }
  if (view === 'tasks') {
    const labels = { todo: 'Offen', doing: 'In Arbeit', review: 'Zur Prüfung', blocked: 'Blockiert', done: 'Erledigt', proposed: 'Vorgeschlagen' };
    viewHost.replaceChildren(el('h2', { text: 'Aufgaben' }), el('div', { class: 'task-columns' }, Object.entries(labels).map(([status, label]) => {
      const tasks = state?.tasks?.filter(task => task.status === status) || [];
      return el('section', { class: 'task-column' }, el('h3', { text: `${label} · ${tasks.length}` }), tasks.map(task => el('article', { class: 'task-card' },
        el('small', { text: task.id }), el('strong', { text: task.title }), el('p', { class: 'muted', text: `${task.owner === 'claude' ? 'Claude' : 'Codex'} · ${task.priority}` }))));
    })));
  } else if (view === 'files') {
    const text = el('pre', { class: 'file-text', text: 'Wähle eine Datei.' });
    const choices = [['brief', 'Projektbrief'], ['masterPrompt', 'Master-Prompt'], ['goals', 'Ziele'], ['decisions', 'Entscheidungen'], ['board', 'Board'], ['idea', 'Idee']];
    viewHost.replaceChildren(el('h2', { text: 'Dateien' }), el('div', { class: 'file-choices' }, choices.map(([name, label]) => button(label, safely(async () => { text.textContent = (await api.files.read(name)).text; }), { className: 'button' }))), text);
  } else if (view === 'settings') {
    viewHost.replaceChildren(el('h2', { text: 'Einstellungen' }), el('p', { class: 'muted', text: 'Deine Modelle und Ordner gelten für den nächsten Agentenstart.' }),
      el('div', { class: 'settings-summary' }, ['claude', 'codex'].map(agent => el('article', { class: 'task-card' },
        el('h3', { text: agent === 'claude' ? 'Claude · Boss' : 'Codex · Manager' }), el('p', { text: `${settings?.agents?.[agent]?.model || '—'} · ${settings?.agents?.[agent]?.effort || '—'}` }))),
      el('p', { class: 'muted', text: `Projektordner: ${settings?.projectsPath || 'Noch nicht gewählt'}` }),
      el('p', { class: 'muted', text: `Oktober-Ordner: ${settings?.hubPath || 'Noch nicht gewählt'}` })));
  }
}

function showSearch() {
  const input = el('input', { type: 'search', class: 'search-input', placeholder: 'Projekt oder Aufgabe suchen', 'aria-label': 'Projekt oder Aufgabe suchen' });
  const results = el('div', { class: 'search-results' });
  const dialog = openDialog('Suchen', el('div', {}, input, results));
  const update = () => {
    const query = input.value.toLocaleLowerCase('de');
    const projects = recent.filter(project => project.name.toLocaleLowerCase('de').includes(query));
    const tasks = (state?.tasks || []).filter(task => `${task.id} ${task.title}`.toLocaleLowerCase('de').includes(query));
    results.replaceChildren(...projects.map(project => button(project.name, safely(async () => { await openProject(project.path); dialog.close(); }), { name: 'folder', className: 'search-result' })),
      ...tasks.slice(0, 8).map(task => button(`${task.id} · ${task.title}`, () => { changeView('tasks'); dialog.close(); }, { name: 'list-checks', className: 'search-result' })));
  };
  input.addEventListener('input', update); update(); input.focus();
}

function confirmSwitch() {
  return new Promise(resolve => {
    let answered = false;
    const finish = value => { if (!answered) { answered = true; resolve(value); } };
    const dialog = openDialog('Projekt wechseln?', el('p', { text: 'Claude und Codex laufen noch. Beim Wechsel werden ihre Sitzungen beendet. Der Stand in .oktober/ bleibt erhalten.' }), {
      actions: [button('Abbrechen', () => { finish(false); dialog.close(); }, { className: 'button button-ghost' }),
        button('Wechseln und Agenten stoppen', () => { finish(true); dialog.close(); }, { className: 'button' })],
    });
    dialog.root.addEventListener('close', () => finish(false));
  });
}

cleanup.push(api.projects.onState(applyState), api.sessions.onStatus(() => safely(refresh)()));
const onKey = event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); showSearch(); }
};
document.addEventListener('keydown', onKey);
window.addEventListener('beforeunload', () => { cleanup.forEach(unsubscribe => unsubscribe()); composer.destroy(); document.removeEventListener('keydown', onKey); });
changeView('overview');

const initial = await Promise.allSettled([api.projects.current(), api.projects.list(), api.settings.get(), api.tools.check()]);
if (initial[0].status === 'fulfilled') applyState(initial[0].value); else notify(initial[0].reason);
if (initial[1].status === 'fulfilled') { recent = initial[1].value; renderRecent(); } else notify(initial[1].reason);
if (initial[2].status === 'fulfilled') { settings = initial[2].value; renderRecent(); }
if (initial[3].status === 'fulfilled' && !initial[3].value.ok) {
  const missing = initial[3].value.tools.filter(tool => tool.required && !tool.found).map(tool => tool.name).join(', ');
  toolIssue = `Es fehlen Werkzeuge: ${missing}. Bitte ${initial[3].value.einrichtenPath || 'einrichten.bat'} ausführen.`;
  notify(toolIssue);
} else if (initial[3].status === 'rejected') notify(initial[3].reason);
if (!state && !useMock) {
  const last = settings?.recent?.find(path => recent.some(project => project.path === path));
  if (last && !toolIssue) await safely(() => openProject(last))();
  if (!state) projectPicker();
}
