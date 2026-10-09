/**
 * Aufgaben (T-015): board with the columns Vorgeschlagen / Todo / In Arbeit /
 * Review / Erledigt / Blockiert, built from state.tasks. A card shows id,
 * title, owner glyph (claude = asterisk, codex = terminal), priority, goal, the
 * last log line (clamped) and the time of the last change.
 *
 * createTasksView(api) -> { root, update(state) }
 * Reads only state.tasks. update() is cheap and idempotent: unchanged cards and
 * columns are left alone (scroll positions survive); a card that appears or
 * changes column fades in, the first render does not animate.
 * Styles: styles/views.css. All text is set with textContent.
 */
import { el, icon } from '../dom.mjs';

let uid = 0;

const COLUMNS = [
  ['proposed', 'Vorgeschlagen'],
  ['todo', 'Todo'],
  ['doing', 'In Arbeit'],
  ['review', 'Review'],
  ['done', 'Erledigt'],
  ['blocked', 'Blockiert'],
];
const OWNERS = { claude: { name: 'Claude', glyph: 'asterisk' }, codex: { name: 'Codex', glyph: 'terminal' } };   // same glyphs as the agent panels
const PRIORITY_RANK = { P1: 1, P2: 2, P3: 3 };

/** "10:24" for today, "09.10. 10:24" otherwise (+ year when it differs). Accepts ISO and "YYYY-MM-DD HH:MM". */
function dayTime(value) {
  const raw = String(value ?? '').trim();
  const date = new Date(raw.replace(' ', 'T'));
  if (!raw || Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const time = date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  if (date.toDateString() === now.toDateString()) return time;
  const day = date.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' });
  return `${day}${date.getFullYear() === now.getFullYear() ? '' : date.getFullYear()} ${time}`;
}

/** Make `parent` hold exactly `wanted`, touching only what differs. */
function syncChildren(parent, wanted) {
  wanted.forEach((node, index) => {
    if (parent.children[index] !== node) parent.insertBefore(node, parent.children[index] ?? null);
  });
  while (parent.children.length > wanted.length) parent.lastElementChild.remove();
}

const idNumber = (task) => Number.parseInt(String(task.id).replace(/\D+/g, ''), 10) || 0;
const stamp = (task) => Date.parse(task.updated || '') || 0;

function sortTasks(status, tasks) {
  const list = [...tasks];
  if (status === 'done') return list.sort((a, b) => stamp(b) - stamp(a) || idNumber(b) - idNumber(a));
  return list.sort((a, b) => (PRIORITY_RANK[a.priority] || 9) - (PRIORITY_RANK[b.priority] || 9) || idNumber(a) - idNumber(b));
}

function taskCard(task) {
  const owner = OWNERS[task.owner] || OWNERS.claude;
  const time = dayTime(task.updated);
  const card = el('article', { class: 'okt-task', 'data-id': task.id },
    el('div', { class: 'okt-task-top' },
      el('span', { class: 'okt-task-id', text: task.id }),
      el('span', { class: 'okt-prio', 'data-priority': task.priority || 'P2' }, el('span', { class: 'okt-sr', text: 'Priorität ' }), task.priority || 'P2')),
    el('h4', { class: 'okt-task-title', text: task.title || task.id }),
    el('div', { class: 'okt-task-meta' },
      el('span', { class: 'okt-task-owner' }, icon(owner.glyph, 16), el('span', { text: owner.name })),
      task.goal ? el('span', { class: 'okt-task-goal', title: `Ziel ${task.goal}` }, el('span', { class: 'okt-sr', text: 'Ziel ' }), task.goal) : null),
    task.lastLog ? el('p', { class: 'okt-task-log', text: task.lastLog, title: task.lastLog }) : null,
    time ? el('time', { class: 'okt-task-time', datetime: task.updated, text: time }) : null);
  return card;
}

export function createTasksView(_api) {   // the board is state-driven; `api` is kept for a uniform factory signature
  const titleId = `okt-tk-title-${++uid}`;
  const eyebrow = el('span', { class: 'okt-label' });
  const summary = el('span', { class: 'okt-chip', hidden: true });
  const board = el('div', { class: 'okt-board okt-scroll' });
  const emptyBoard = el('div', { class: 'okt-board-empty', hidden: true },
    el('div', { class: 'okt-empty' }, el('strong', { text: 'Noch keine Aufgaben.' }),
      el('p', { text: 'Sobald Claude Aufgaben in .oktober/tasks/ anlegt, erscheinen sie hier nach Status geordnet.' })));
  const root = el('section', { class: 'okt-view okt-tasks', 'aria-labelledby': titleId },
    el('header', { class: 'okt-view-head' }, el('div', { class: 'okt-view-heading' }, el('h2', { class: 'okt-view-title', id: titleId, text: 'Aufgaben' }), eyebrow), summary),
    board, emptyBoard);

  const columns = new Map(COLUMNS.map(([status, label]) => {
    const headingId = `okt-tk-col-${++uid}`;
    const count = el('span', { class: 'okt-count' });
    const list = el('div', { class: 'okt-col-list okt-scroll' });
    const root = el('section', { class: 'okt-col', 'data-status': status, 'aria-labelledby': headingId },
      el('header', { class: 'okt-col-head' }, el('h3', { class: 'okt-label', id: headingId, text: label }), count), list);
    board.append(root);
    return [status, { root, list, count, label, cards: new Map(), sig: null, placeholder: el('p', { class: 'okt-col-empty', text: 'Keine Aufgaben' }) }];
  }));

  let lastSig = null;
  let project;        // path of the project on screen; another project is a fresh first render (no animation)
  let first = true;

  function renderColumn(column, tasks, animate) {
    const sorted = sortTasks(column.root.dataset.status, tasks);
    const ids = new Set(sorted.map((task) => task.id));
    const top = column.list.scrollTop;
    const nodes = sorted.map((task) => {
      const sig = JSON.stringify(task);
      let entry = column.cards.get(task.id);
      if (!entry || entry.sig !== sig) {
        const node = taskCard(task);
        if (animate && !entry) {
          node.classList.add('is-entering');
          node.addEventListener('animationend', (event) => { if (event.target === node) node.classList.remove('is-entering'); });
        }
        entry = { node, sig };
        column.cards.set(task.id, entry);
      }
      return entry.node;
    });
    for (const id of [...column.cards.keys()]) if (!ids.has(id)) column.cards.delete(id);
    column.count.replaceChildren(String(sorted.length), el('span', { class: 'okt-sr', text: sorted.length === 1 ? ' Aufgabe' : ' Aufgaben' }));
    column.root.classList.toggle('is-empty', !sorted.length);
    syncChildren(column.list, nodes.length ? nodes : [column.placeholder]);
    column.list.scrollTop = top;
  }

  return {
    root,
    update(state) {
      const tasks = Array.isArray(state?.tasks) ? state.tasks : [];
      const sig = JSON.stringify([state?.project?.name, tasks]);
      if (sig === lastSig) return;
      lastSig = sig;
      if ((state?.project?.path ?? null) !== project) { project = state?.project?.path ?? null; first = true; }
      eyebrow.textContent = state?.project?.name || 'Kein Projekt geöffnet';
      const byStatus = new Map(COLUMNS.map(([status]) => [status, []]));
      for (const task of tasks) (byStatus.get(task.status) || byStatus.get('todo')).push(task);
      for (const [status, column] of columns) {
        const list = byStatus.get(status);
        const columnSig = JSON.stringify(list);
        if (columnSig === column.sig) continue;
        column.sig = columnSig;
        renderColumn(column, list, !first);
      }
      first = false;
      const counted = tasks.filter((task) => task.status !== 'proposed');   // same rule as state.progress
      const done = counted.filter((task) => task.status === 'done').length;
      summary.hidden = !tasks.length;
      summary.textContent = !tasks.length ? '' : counted.length ? `${done} von ${counted.length} erledigt` : 'Nur Vorschläge';
      board.hidden = !tasks.length;
      emptyBoard.hidden = Boolean(tasks.length);
    },
  };
}
