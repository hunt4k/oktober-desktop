/**
 * Übersicht (T-015): project name and autonomy, goals with success criterion
 * and progress per goal (current goal highlighted), latest decisions.
 *
 * createOverviewView(api) -> { root, update(state) }
 * Reads only state.project, state.goals, state.currentGoal, state.decisions.
 * update() is cheap and idempotent: nothing is touched when those slices are
 * unchanged, scroll positions survive, progress bars animate between values.
 * Styles: styles/views.css. All text is set with textContent.
 */
import { el, icon } from '../dom.mjs';

let uid = 0;

const AUTONOMY = { 'until-goal': 'Bis zum Ziel', 'stop-each-task': 'Nach jeder Aufgabe', 'claude-only': 'Nur Claude' };

/** "10:24" for today, "09.10. 10:24" otherwise (+ year when it differs). Accepts ISO and "YYYY-MM-DD HH:MM". */
function dayTime(value) {
  const raw = String(value ?? '').trim();
  const date = new Date(raw.replace(' ', 'T'));
  if (!raw || Number.isNaN(date.getTime())) return raw;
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

function emptyNote(title, text) {
  return el('div', { class: 'okt-empty' }, el('strong', { text: title }), text ? el('p', { text }) : null);
}

function goalCard() {
  const idText = el('span', { class: 'okt-goal-id' });
  const current = el('span', { class: 'okt-chip okt-chip-inverse', text: 'Aktuell', hidden: true });
  const priority = el('span', { class: 'okt-goal-prio' });
  const title = el('h4', { class: 'okt-goal-title' });
  const success = el('p', { class: 'okt-goal-success' });
  const fill = el('span', { class: 'okt-bar-fill' });
  const bar = el('div', { class: 'okt-bar', role: 'progressbar', 'aria-valuemin': 0 }, fill);
  const doneMark = el('span', { class: 'okt-goal-done', hidden: true }, icon('check', 16));
  const count = el('span', { class: 'okt-goal-count' });
  const percent = el('span', { class: 'okt-goal-percent' });
  const root = el('article', { class: 'okt-goal' },
    el('div', { class: 'okt-goal-top' }, idText, current, priority),
    title,
    el('span', { class: 'okt-label', text: 'Erfolgskriterium' }), success,
    el('div', { class: 'okt-goal-progress' }, bar, el('div', { class: 'okt-goal-numbers' }, doneMark, count, percent)));
  return {
    root,
    set(goal, isCurrent) {
      const total = Math.max(0, Number(goal.total) || 0);
      const done = Math.min(Math.max(0, Number(goal.done) || 0), total);
      const pct = total ? Math.round((100 * done) / total) : 0;
      idText.textContent = goal.id;
      title.textContent = goal.title || goal.id;
      success.textContent = goal.success || 'Noch kein Erfolgskriterium festgehalten.';
      success.classList.toggle('is-missing', !goal.success);
      priority.textContent = goal.priority >= 1 && goal.priority < 9 ? `Priorität ${goal.priority}` : '';
      current.hidden = !isCurrent;
      fill.style.width = `${pct}%`;
      bar.setAttribute('aria-label', `Fortschritt ${goal.id}`);
      bar.setAttribute('aria-valuenow', String(done));
      bar.setAttribute('aria-valuemax', String(total || 1));
      bar.setAttribute('aria-valuetext', total ? `${done} von ${total} Aufgaben erledigt` : 'Noch keine Aufgaben');
      count.textContent = total ? `${done} / ${total} Aufgaben` : 'Noch keine Aufgaben';
      percent.textContent = total ? `${pct} %` : '';
      doneMark.hidden = !(total > 0 && done === total);
      root.classList.toggle('is-current', isCurrent);
      root.classList.toggle('is-done', !doneMark.hidden);
      if (isCurrent) root.setAttribute('aria-current', 'true'); else root.removeAttribute('aria-current');
    },
  };
}

function decisionRow(decision) {
  return el('li', { class: 'okt-decision' },
    el('div', { class: 'okt-decision-meta' }, el('span', { class: 'okt-decision-id', text: decision.id }), el('span', { class: 'okt-decision-date', text: dayTime(decision.date) })),
    el('p', { class: 'okt-decision-text', text: decision.text || '–' }),
    decision.reason ? el('p', { class: 'okt-decision-reason' }, el('span', { class: 'okt-label', text: 'Grund' }), ` ${decision.reason}`) : null);
}

function panel(labelText) {
  const titleId = `okt-ov-panel-${++uid}`;
  const count = el('span', { class: 'okt-count' });
  const body = el('div', { class: 'okt-panel-body okt-scroll' });
  const root = el('section', { class: 'okt-panel', 'aria-labelledby': titleId },
    el('header', { class: 'okt-panel-head' }, el('h3', { class: 'okt-label', id: titleId, text: labelText }), count), body);
  return { root, body, count };
}

export function createOverviewView(_api) {   // the overview is state-driven; `api` is kept for a uniform factory signature
  const titleId = `okt-ov-title-${++uid}`;
  const eyebrow = el('span', { class: 'okt-label' });
  const autonomy = el('span', { class: 'okt-chip', hidden: true });
  const goals = panel('Ziele');
  const decisions = panel('Letzte Entscheidungen');
  const goalList = el('div', { class: 'okt-goal-list' });
  const decisionBox = el('div', { class: 'okt-decision-box' });
  goals.body.append(goalList);
  decisions.body.append(decisionBox);
  const root = el('section', { class: 'okt-view okt-overview', 'aria-labelledby': titleId },
    el('header', { class: 'okt-view-head' }, el('div', { class: 'okt-view-heading' }, el('h2', { class: 'okt-view-title', id: titleId, text: 'Übersicht' }), eyebrow), autonomy),
    el('div', { class: 'okt-ov-grid' }, goals.root, decisions.root));

  const cards = new Map();   // goal key -> goalCard
  let lastSig = null;

  function render(state) {
    const goalTop = goals.body.scrollTop;
    const decisionTop = decisions.body.scrollTop;
    const project = state?.project;
    eyebrow.textContent = project?.name || 'Kein Projekt geöffnet';
    autonomy.hidden = !project;
    autonomy.textContent = project ? `Autonomie: ${AUTONOMY[project.autonomy] || project.autonomy || 'unbekannt'}` : '';

    const list = Array.isArray(state?.goals) ? state.goals : [];
    const currentId = state?.currentGoal?.id ?? null;
    const seen = new Map();
    const keys = new Set();
    const wanted = list.map((goal) => {
      const n = (seen.get(goal.id) || 0) + 1;
      seen.set(goal.id, n);
      const key = `${goal.id}#${n}`;
      keys.add(key);
      let card = cards.get(key);
      if (!card) { card = goalCard(); cards.set(key, card); }
      card.set(goal, goal.id === currentId);
      return card.root;
    });
    for (const key of [...cards.keys()]) if (!keys.has(key)) cards.delete(key);
    goals.count.textContent = list.length ? String(list.length) : '';
    syncChildren(goalList, wanted.length ? wanted : [project
      ? emptyNote('Noch keine Ziele.', 'Sobald Claude Ziele in .oktober/goals.md festhält, erscheinen sie hier.')
      : emptyNote('Kein Projekt geöffnet.', 'Öffne ein Projekt, um seine Ziele zu sehen.')]);

    const log = Array.isArray(state?.decisions) ? state.decisions : [];
    decisions.count.textContent = log.length ? String(log.length) : '';
    decisionBox.replaceChildren(log.length
      ? el('ol', { class: 'okt-decision-list' }, ...log.map(decisionRow))
      : emptyNote(project ? 'Noch keine Entscheidungen.' : 'Kein Projekt geöffnet.', project ? 'Entscheidungen aus .oktober/decisions.md erscheinen hier, die neueste zuerst.' : ''));
    goals.body.scrollTop = goalTop;
    decisions.body.scrollTop = decisionTop;
  }

  return {
    root,
    update(state) {
      const sig = JSON.stringify([Boolean(state), state?.project?.name, state?.project?.autonomy, state?.goals, state?.currentGoal?.id, state?.decisions]);
      if (sig === lastSig) return;
      lastSig = sig;
      render(state);
    },
  };
}
