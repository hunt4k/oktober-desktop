/**
 * Freigaben (T-013): modal dialog listing state.approvals (FREIGABE / FRAGE /
 * INFO) with a safe Markdown body and an answer field per message. Answering
 * calls api.approvals.answer(id, text); errors from the API (already answered,
 * archived, ...) are shown inline in the card. An answered message shows
 * "Beantwortet – wartet auf Agent" and its answer, without an input.
 *
 * createApprovalDialog(api, { onAnswered }) -> { root, open(approvalId?), close(), update(state) }
 *   root       a <dialog>; open() attaches it to document.body if it is not in the document yet
 *   open(id)   showModal(); focus goes to the title, or to the answer field of `id`;
 *              closing (Esc, X, click outside) returns focus to the element that opened it
 *   update(s)  feed every ProjectState snapshot; cheap, idempotent, keeps typed drafts and focus
 *   onAnswered (id, answer) => void, optional: called after the API accepted an answer
 * approvalSummary(state) -> { count, label, detail, pending, info, answered, total } for the stat card:
 *   count = unanswered FREIGABE and FRAGE only (INFO and answered messages are not counted, but INFO
 *   messages still appear in the dialog list); label "1 Freigabe" / "2 Freigaben" / "Keine Freigaben"
 *
 * Needs styles/views.css (Markdown + shared chips) and styles/approvals.css.
 * All agent text is set with textContent or the escaping Markdown renderer.
 */
import { el, icon, showError } from '../dom.mjs';
import { renderMarkdown } from '../markdown.mjs';

let uid = 0;

const TYPES = { FREIGABE: 'Freigabe', FRAGE: 'Frage', INFO: 'Info' };
const AGENTS = { claude: { name: 'Claude', glyph: 'asterisk' }, codex: { name: 'Codex', glyph: 'terminal' } };   // same glyphs as the agent panels
const MAX_ANSWER = 2000;   // same limit as the main process (src/core/approvals.mjs)
const HINTS = {
  FREIGABE: 'Schreibe „Freigegeben“ oder nenne, was sich ändern soll.',
  FRAGE: 'Deine Antwort wird der Nachricht als „Antwort:“-Zeile angehängt.',
  INFO: 'Eine Antwort ist nicht nötig – du kannst trotzdem antworten.',
};

/** "10:28" for today, "09.10. 10:28" otherwise (+ year when it differs). */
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

const NEEDS_ANSWER = new Set(['FREIGABE', 'FRAGE']);

/**
 * For the stat card. `count` = messages that still need the owner: unanswered FREIGABE and FRAGE.
 * INFO only informs (it stays in the dialog list but is not counted) and a message with `answer` is done.
 * `detail`: title of the first counted message; else "N Info(s) zum Lesen" when only INFO waits;
 * else the waiting-for-agent hint when answers are out; else ''.
 * `pending` equals `count` (kept for callers that read it); `info` = unanswered INFO messages,
 * `answered` = messages with an answer, `total` = state.approvals.length.
 */
export function approvalSummary(state) {
  const approvals = Array.isArray(state?.approvals) ? state.approvals : [];
  const waiting = approvals.filter((approval) => !approval.answer && NEEDS_ANSWER.has(approval.type));
  const info = approvals.filter((approval) => !approval.answer && approval.type === 'INFO').length;
  const answered = approvals.filter((approval) => approval.answer).length;
  const count = waiting.length;
  return {
    count,
    label: count === 0 ? 'Keine Freigaben' : count === 1 ? '1 Freigabe' : `${count} Freigaben`,
    detail: waiting[0]?.title || (info ? `${info} ${info === 1 ? 'Info' : 'Infos'} zum Lesen` : answered ? 'Antwort übermittelt – wartet auf Agent' : ''),
    pending: count,
    info,
    answered,
    total: approvals.length,
  };
}

export function createApprovalDialog(api, { onAnswered } = {}) {
  const base = ++uid;
  const titleId = `okt-ap-title-${base}`;
  const subId = `okt-ap-sub-${base}`;
  let approvals = [];
  let readOnly = false;
  let dirty = true;
  let opener = null;
  let closing = false;
  let downOnBackdrop = false;
  let noticeTimer = 0;
  const cards = new Map();   // approval id -> card
  const sent = new Map();    // approval id -> answer sent from here; bridges the gap until the state shows it

  const notice = el('p', { class: 'okt-notice', role: 'status', hidden: true });
  const flash = (message) => {
    clearTimeout(noticeTimer);
    notice.textContent = message || '';
    notice.hidden = !message;
    if (message) noticeTimer = setTimeout(() => flash(''), 8000);
  };
  const openExternal = (url) => Promise.resolve(api.shell?.openExternal?.(url)).catch((error) => flash(error?.message || 'Der Link konnte nicht geöffnet werden.'));

  function createCard(id) {
    const n = ++uid;
    const head = el('header', { class: 'okt-ap-meta' });
    const heading = el('h3', { class: 'okt-ap-card-title', id: `okt-ap-card-title-${n}` });
    const text = el('div', { class: 'okt-ap-text okt-md' });
    const answerBox = el('div', { class: 'okt-ap-answer' });
    const article = el('article', { class: 'okt-ap-card', 'aria-labelledby': heading.id, 'data-id': id }, head, heading, text, answerBox);
    let approval = null;
    let contentSig = '';
    let busy = false;

    /* answered state */
    const doneText = el('p', { class: 'okt-ap-done-text' });
    const done = el('div', { class: 'okt-ap-done', tabIndex: -1, role: 'status' },
      el('span', { class: 'okt-ap-done-head' }, icon('check', 16), el('strong', { text: 'Beantwortet – wartet auf Agent' })), doneText);

    /* answer form (created once, so a typed draft survives every state update) */
    const inputId = `okt-ap-input-${n}`;
    const hintId = `okt-ap-hint-${n}`;
    const errorId = `okt-ap-error-${n}`;
    const input = el('textarea', { class: 'okt-ap-input', id: inputId, rows: 3, maxLength: MAX_ANSWER, 'aria-describedby': `${hintId} ${errorId}` });
    const hint = el('p', { class: 'okt-ap-hint', id: hintId });
    const counter = el('span', { class: 'okt-ap-count', hidden: true });
    const error = el('p', { class: 'okt-ap-error', id: errorId, role: 'alert', hidden: true });
    const submit = el('button', { type: 'submit', class: 'okt-btn okt-btn-primary' }, el('span', { text: 'Antworten' }));
    const form = el('form', { class: 'okt-ap-form', novalidate: true },
      el('label', { class: 'okt-label', for: inputId, text: 'Deine Antwort' }), input, error,
      el('div', { class: 'okt-ap-actions' }, el('div', { class: 'okt-ap-hints' }, hint, el('span', { class: 'okt-ap-keys', text: 'Strg + Enter sendet' }), counter), submit));

    const refreshControls = () => {
      const length = input.value.length;
      counter.hidden = length < MAX_ANSWER * 0.9;
      counter.textContent = `${length.toLocaleString('de-DE')} / ${MAX_ANSWER.toLocaleString('de-DE')}`;
      submit.disabled = busy || readOnly || !input.value.trim();
      input.disabled = readOnly;
    };
    const endBusy = () => {
      busy = false;
      input.readOnly = false;
      form.removeAttribute('aria-busy');
      submit.lastChild.textContent = 'Antworten';
      refreshControls();
    };
    input.addEventListener('input', () => { error.hidden = true; refreshControls(); });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) { event.preventDefault(); form.requestSubmit(); }
    });
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const answer = input.value.trim();
      if (!answer || busy || readOnly) return;
      busy = true;
      error.hidden = true;
      form.setAttribute('aria-busy', 'true');
      submit.lastChild.textContent = 'Wird gesendet …';
      input.readOnly = true;
      refreshControls();
      try {
        const result = await api.approvals.answer(id, answer);
        const final = typeof result?.answer === 'string' && result.answer ? result.answer : answer;
        sent.set(id, final);
        input.value = '';
        endBusy();
        render();
        cards.get(id)?.focusAnswer();
        onAnswered?.(id, final);
      } catch (failure) {
        showError(failure?.message ? failure : 'Die Antwort konnte nicht gesendet werden.', error);
        endBusy();
        input.focus({ preventScroll: true });
        error.scrollIntoView({ block: 'nearest' });
      }
    });

    function buildContent(a) {
      const agent = AGENTS[a.from] || AGENTS.claude;
      const time = dayTime(a.created);
      head.replaceChildren(
        el('span', { class: 'okt-ap-type', 'data-type': a.type }, TYPES[a.type] || a.type || 'Nachricht'),
        el('span', { class: 'okt-ap-from' }, icon(agent.glyph, 16), el('span', { text: `von ${agent.name}` })),
        a.priority ? el('span', { class: 'okt-prio', 'data-priority': a.priority }, el('span', { class: 'okt-sr', text: 'Priorität ' }), a.priority) : null,
        time ? el('time', { class: 'okt-ap-time', datetime: a.created, text: time }) : null);
      heading.textContent = a.title || 'Ohne Titel';
      // The parser keeps the owner's "Antwort:" lines inside body; they are shown once, in the answered block.
      const markdown = String(a.body ?? '').split(/\r?\n/).filter((line) => !/^Antwort:\s*\S/.test(line)).join('\n').trim();
      text.hidden = !markdown;
      text.replaceChildren(renderMarkdown(markdown, { openExternal, breaks: true, headingLevel: 4 }));
    }

    return {
      root: article,
      update(a) {
        approval = a;
        const sig = JSON.stringify([a.type, a.from, a.priority, a.title, a.body, a.created]);
        if (sig !== contentSig) { contentSig = sig; buildContent(a); }
        if (a.answer) {
          doneText.textContent = a.answer;
          if (answerBox.firstChild !== done) answerBox.replaceChildren(done);
        } else {
          const agent = AGENTS[a.from] || AGENTS.claude;
          input.placeholder = `Antwort an ${agent.name} …`;
          hint.textContent = HINTS[a.type] || HINTS.FRAGE;
          if (answerBox.firstChild !== form) answerBox.replaceChildren(form);
          refreshControls();
        }
      },
      focusAnswer() {
        const target = approval?.answer ? done : input;
        target.focus({ preventScroll: true });
        article.scrollIntoView({ block: 'nearest' });
      },
    };
  }

  /* dialog shell */
  const title = el('h2', { class: 'okt-ap-title', id: titleId, tabIndex: -1 });
  const subtitle = el('p', { class: 'okt-ap-sub', id: subId });
  const closeButton = el('button', { type: 'button', class: 'okt-ap-close', 'aria-label': 'Schließen', title: 'Schließen (Esc)', onclick: () => close() }, icon('x', 16));
  const list = el('div', { class: 'okt-ap-list' });
  const empty = el('div', { class: 'okt-empty okt-ap-empty' }, el('strong', { text: 'Keine offenen Freigaben.' }),
    el('p', { text: 'Wenn dich ein Agent etwas fragt oder um Freigabe bittet, erscheint es hier.' }));
  const body = el('div', { class: 'okt-ap-body okt-scroll' }, list, empty);
  const panel = el('div', { class: 'okt-ap-panel' },
    el('header', { class: 'okt-ap-head' }, el('div', { class: 'okt-ap-heading' }, el('span', { class: 'okt-label', text: 'Freigaben und Fragen' }), title, subtitle), closeButton),
    notice, body);
  const root = el('dialog', { class: 'okt-ap-dialog', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId, 'aria-describedby': subId }, panel);

  function render() {
    dirty = false;
    for (const a of approvals) if (a.answer) sent.delete(a.id);
    const view = approvals.map((a) => ({ ...a, answer: a.answer || sent.get(a.id) || null }));
    const ids = new Set(view.map((a) => a.id));
    for (const id of [...sent.keys()]) if (!ids.has(id)) sent.delete(id);

    const summary = approvalSummary({ approvals: view });
    title.textContent = summary.label;
    subtitle.textContent = readOnly ? 'Dieses Projekt ist nur zum Lesen geöffnet – Antworten sind gesperrt.'
      : summary.count ? 'Deine Antwort wird der Nachricht angehängt. Der Agent liest sie und arbeitet weiter.'
      : summary.info ? `${summary.info === 1 ? 'Eine Info liegt' : `${summary.info} Infos liegen`} zum Lesen bereit. Eine Antwort ist nicht nötig.`
      : summary.answered ? `${summary.answered === 1 ? 'Eine Antwort wartet' : `${summary.answered} Antworten warten`} auf den Agenten.`
      : 'Wenn ein Agent dich etwas fragt, erscheint es hier.';

    const active = document.activeElement;
    let lostFocus = false;
    for (const [id, card] of [...cards]) {
      if (ids.has(id)) continue;
      if (card.root.contains(active)) lostFocus = true;
      cards.delete(id);
    }
    const nodes = view.map((a) => {
      let card = cards.get(a.id);
      if (!card) {
        card = createCard(a.id);
        cards.set(a.id, card);
        if (root.open) {
          card.root.classList.add('is-entering');
          card.root.addEventListener('animationend', (event) => { if (event.target === card.root) card.root.classList.remove('is-entering'); });
        }
      }
      card.update(a);
      return card.root;
    });
    syncChildren(list, nodes);
    list.hidden = !nodes.length;
    empty.hidden = Boolean(nodes.length);
    if (lostFocus) title.focus({ preventScroll: true });
  }

  function open(approvalId) {
    if (!root.isConnected) document.body.append(root);
    if (root.open) {
      if (dirty) render();
      if (approvalId) cards.get(approvalId)?.focusAnswer();
      return;
    }
    const active = document.activeElement;
    opener = active instanceof HTMLElement && active !== document.body && !root.contains(active) ? active : null;
    root.classList.remove('is-closing');
    closing = false;
    render();
    root.showModal();
    body.scrollTop = 0;
    if (approvalId && cards.has(approvalId)) cards.get(approvalId).focusAnswer();
    else title.focus({ preventScroll: true });
  }

  function close() {
    if (!root.open || closing) return;
    closing = true;
    root.classList.add('is-closing');
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      root.removeEventListener('animationend', onEnd);
      if (root.open) root.close();
    };
    const onEnd = (event) => { if (event.target === root) finish(); };
    root.addEventListener('animationend', onEnd);
    setTimeout(finish, 600);   // safety net: no animation event (hidden window, animations off)
  }

  root.addEventListener('cancel', (event) => { event.preventDefault(); close(); });
  root.addEventListener('close', () => {
    closing = false;
    root.classList.remove('is-closing');
    const target = opener;
    opener = null;
    if (target?.isConnected && !target.disabled) target.focus({ preventScroll: true });
  });
  // The dialog fills the window as a transparent scrim; a click that starts and ends on it closes the dialog.
  root.addEventListener('mousedown', (event) => { downOnBackdrop = event.target === root; });
  root.addEventListener('click', (event) => { if (event.target === root && downOnBackdrop) close(); downOnBackdrop = false; });

  return {
    root,
    open,
    close,
    update(state) {
      approvals = Array.isArray(state?.approvals) ? state.approvals : [];
      readOnly = state?.protocol?.compatible === false;
      if (root.open) render(); else dirty = true;
    },
  };
}
