/**
 * Dateien (T-015): Brief, Master Prompt, Ziele, Entscheidungen, Board and Idee
 * of the open project. Selecting one calls api.files.read(name) and renders the
 * text with the escaping Markdown renderer (ui/markdown.mjs); "Im Explorer
 * zeigen" calls api.files.reveal(name). https: links go through
 * api.shell.openExternal, everything else stays text.
 *
 * createFilesView(api) -> { root, update(state) }
 * update(state) loads the selected file when the project changes and re-reads
 * it silently (scroll position kept, nothing re-rendered unless the text
 * changed) when goals, decisions or tasks changed; the window regaining focus
 * does the same. Create the view once and keep it. Styles: styles/views.css.
 */
import { el, button } from '../dom.mjs';
import { renderMarkdown } from '../markdown.mjs';

let uid = 0;

const FILES = [
  { name: 'brief', label: 'Brief', file: 'PROJECT-BRIEF.md' },
  { name: 'masterPrompt', label: 'Master Prompt', file: 'MASTER-PROMPT.md' },
  { name: 'goals', label: 'Ziele', file: '.oktober/goals.md' },
  { name: 'decisions', label: 'Entscheidungen', file: '.oktober/decisions.md' },
  { name: 'board', label: 'Board', file: '.oktober/board.md' },
  { name: 'idea', label: 'Idee', file: 'IDEE.md' },
];
const TAB_STEP = new Map([['ArrowDown', 1], ['ArrowRight', 1], ['ArrowUp', -1], ['ArrowLeft', -1]]);

export function createFilesView(api) {
  const prefix = `okt-fl-${++uid}`;
  let selected = FILES[0].name;
  let project;            // undefined: no update yet, null: no project open, string: project path
  let token = 0;          // answers of superseded reads are ignored
  let shown = null;       // { name, path, text } currently on screen
  let lastSig = null;
  let noticeTimer = 0;

  const notice = el('p', { class: 'okt-notice', role: 'status', hidden: true });
  const showNotice = (message) => {
    clearTimeout(noticeTimer);
    notice.textContent = message || '';
    notice.hidden = !message;
    if (message) noticeTimer = setTimeout(() => showNotice(''), 8000);
  };
  const report = (error, fallback) => showNotice(error?.message || fallback);

  /* navigation */
  const tabs = new Map();
  const tabList = el('div', { class: 'okt-file-tabs', role: 'tablist', 'aria-orientation': 'vertical', 'aria-label': 'Projektdateien' });
  const onTabKey = (event) => {
    const names = FILES.map((file) => file.name);
    let index = names.indexOf(selected);
    if (TAB_STEP.has(event.key)) index = (index + TAB_STEP.get(event.key) + names.length) % names.length;
    else if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = names.length - 1;
    else return;
    event.preventDefault();
    select(names[index], { focus: true });
  };
  const viewerId = `${prefix}-viewer`;
  for (const file of FILES) {
    const tab = button(file.label, () => select(file.name), {
      className: 'okt-file-tab', role: 'tab', id: `${prefix}-tab-${file.name}`, 'aria-selected': 'false', 'aria-controls': viewerId, tabIndex: -1, onkeydown: onTabKey,
    });
    tab.append(el('small', { text: file.file }));
    tabs.set(file.name, tab);
    tabList.append(tab);
  }

  /* viewer */
  const heading = el('h3', { class: 'okt-file-title' });
  const pathLine = el('p', { class: 'okt-file-path' });
  const reveal = button('Im Explorer zeigen', async () => {
    try { await api.files.reveal(selected); } catch (error) { report(error, 'Der Explorer konnte nicht geöffnet werden.'); }
  }, { name: 'folder-open', className: 'okt-btn' });
  const doc = el('div', { class: 'okt-md' });
  const stateBox = el('div', { class: 'okt-file-state', hidden: true });
  const scroller = el('div', { class: 'okt-file-scroll okt-scroll' }, doc, stateBox);
  const viewer = el('section', { class: 'okt-panel okt-file-viewer', id: viewerId, role: 'tabpanel' },
    el('header', { class: 'okt-panel-head okt-file-head' }, el('div', { class: 'okt-file-heading' }, heading, pathLine), reveal),
    notice, scroller);

  const titleId = `${prefix}-title`;
  const eyebrow = el('span', { class: 'okt-label' });
  const root = el('section', { class: 'okt-view okt-files', 'aria-labelledby': titleId },
    el('header', { class: 'okt-view-head' }, el('div', { class: 'okt-view-heading' }, el('h2', { class: 'okt-view-title', id: titleId, text: 'Dateien' }), eyebrow)),
    el('div', { class: 'okt-files-grid' }, el('nav', { class: 'okt-panel okt-files-nav', 'aria-label': 'Projektdateien' }, tabList), viewer));

  const openExternal = (url) => Promise.resolve(api.shell?.openExternal?.(url)).catch((error) => report(error, 'Der Link konnte nicht geöffnet werden.'));

  function showState(titleText, text, { error = false, folder = false } = {}) {
    shown = null;
    doc.hidden = true;
    stateBox.hidden = false;
    stateBox.replaceChildren(el('div', { class: `okt-empty${error ? ' is-error' : ''}`, role: error ? 'alert' : 'status' },
      el('strong', { text: titleText }), text ? el('p', { text }) : null,
      folder ? el('div', { class: 'okt-empty-actions' }, button('Projektordner zeigen', async () => {
        try { await api.files.reveal(); } catch (err) { report(err, 'Der Explorer konnte nicht geöffnet werden.'); }
      }, { name: 'folder-open', className: 'okt-btn' })) : null));
  }

  function showFile(file) {
    const text = String(file.text ?? '');
    pathLine.title = file.path || '';
    if (!text.trim()) showState('Diese Datei ist leer.', 'Sobald etwas darin steht, erscheint es hier.');
    else {
      stateBox.hidden = true;
      doc.hidden = false;
      doc.replaceChildren(renderMarkdown(text, { openExternal, headingLevel: 4 }));   // h2 view > h3 file name > h4 "#"
    }
    shown = { name: file.name, path: file.path, text };
  }

  async function load(name, { silent = false } = {}) {
    const ticket = ++token;
    if (!project) {
      showState('Kein Projekt geöffnet.', 'Öffne ein Projekt, um seine Dateien zu lesen.');
      viewer.classList.remove('is-loading');
      return;
    }
    if (!silent) { viewer.classList.add('is-loading'); viewer.setAttribute('aria-busy', 'true'); }
    try {
      const file = await api.files.read(name);
      if (ticket !== token) return;
      if (silent && shown && shown.name === file.name && shown.text === String(file.text ?? '')) return;
      const keep = silent && shown?.name === name ? scroller.scrollTop : 0;
      showFile(file);
      scroller.scrollTop = keep;
    } catch (error) {
      if (ticket !== token) return;
      if (silent && shown) return;   // a transient failure keeps what is on screen
      showState('Diese Datei kann gerade nicht angezeigt werden.', error?.message || 'Die Datei konnte nicht gelesen werden.', { error: true, folder: true });
    } finally {
      if (ticket === token) { viewer.classList.remove('is-loading'); viewer.removeAttribute('aria-busy'); }
    }
  }

  function mark(name) {
    selected = name;
    const meta = FILES.find((file) => file.name === name);
    for (const [key, tab] of tabs) {
      const on = key === name;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      tab.classList.toggle('is-active', on);
    }
    viewer.setAttribute('aria-labelledby', tabs.get(name).id);
    heading.textContent = meta.label;
    pathLine.textContent = meta.file;
    pathLine.title = '';
  }

  function select(name, { focus = false } = {}) {
    mark(name);
    if (focus) tabs.get(name).focus();
    showNotice('');
    load(name);
  }

  mark(selected);
  showState('Kein Projekt geöffnet.', 'Öffne ein Projekt, um seine Dateien zu lesen.');

  // Back from an editor or Explorer: show what is on disk now (silent, only re-rendered when the text changed).
  window.addEventListener('focus', () => {
    if (project && root.isConnected && root.offsetParent !== null) load(selected, { silent: true });
  });

  return {
    root,
    update(state) {
      const path = state?.project?.path ?? null;
      eyebrow.textContent = state?.project?.name || 'Kein Projekt geöffnet';
      const sig = JSON.stringify([state?.goals, state?.decisions, state?.progress, (state?.tasks || []).map((task) => [task.id, task.status, task.updated])]);
      reveal.disabled = !path;
      if (path !== project) {
        project = path;
        lastSig = sig;
        shown = null;
        showNotice('');
        load(selected);
      } else if (sig !== lastSig) {
        lastSig = sig;
        if (project) load(selected, { silent: true });
      }
    },
  };
}
