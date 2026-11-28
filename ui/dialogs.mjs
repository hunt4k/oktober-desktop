import { el, button, showError } from './dom.mjs';
let sequence = 0;
export function openDialog(title, body, { actions = [] } = {}) {
  const active = document.activeElement;
  const heading = el('h2', { id: `dialog-${++sequence}`, text: title });
  const root = el('dialog', { class: 'dialog', 'aria-labelledby': heading.id });
  let finished = false;
  const cleanup = () => { if (finished) return; finished = true; root.remove(); if (active?.isConnected) active.focus?.(); };
  const close = () => { if (root.open) root.close(); cleanup(); };
  root.append(el('header', { class: 'dialog-header' }, heading, button('Schließen', close, { className: 'button button-ghost', 'aria-label': 'Dialog schließen' })),
    el('div', { class: 'dialog-body' }, body instanceof Node ? body : String(body ?? '')),
    ...(actions.length ? [el('footer', { class: 'dialog-actions' }, actions)] : []));
  root.addEventListener('cancel', event => { event.preventDefault(); close(); }); root.addEventListener('close', cleanup);
  document.body.append(root); root.showModal(); return { root, close };
}

export function showProjectDialog(api, onOpen) {
  const projectList = el('div', { class: 'project-list', text: 'Projekte werden geladen …' });
  const error = el('p', { class: 'inline-error', role: 'alert', hidden: true });
  const name = el('input', { class: 'input', id: `project-name-${++sequence}`, required: true, autocomplete: 'off' });
  const idea = el('textarea', { class: 'input', id: `project-idea-${sequence}`, rows: 4, required: true });
  const submit = el('button', { class: 'button', type: 'submit', text: 'Projekt erstellen' });
  const form = el('form', { class: 'project-create' }, el('h3', { text: 'Neues Projekt' }),
    el('label', { for: name.id, text: 'Projektname' }), name, el('label', { for: idea.id, text: 'Idee' }), idea, error, submit);
  const dialog = openDialog('Projekte', el('div', {}, el('h3', { text: 'Projekt öffnen' }), projectList, form));
  const controls = [name, idea, submit]; let pending = false, created = null;
  const lock = value => { pending = value; controls.forEach(control => { control.disabled = value || (created !== null && control !== submit); }); };
  async function open(path) {
    if (pending) return; lock(true); error.hidden = true;
    try { await onOpen(path); if (dialog.root.isConnected) dialog.close(); }
    catch (failure) { if (dialog.root.isConnected) showError(failure, error); }
    finally { lock(false); }
  }
  api.projects.list().then(projects => {
    if (!dialog.root.isConnected) return;
    projectList.replaceChildren(...projects.map(project => {
      const node = button('', () => open(project.path), { className: 'button project-card' });
      node.replaceChildren(el('strong', { text: `${project.name}${project.isHub ? ' · Hub' : ''}` }), el('span', { class: 'project-path', text: project.path }), ...(project.goalTitle ? [el('small', { text: project.goalTitle })] : [])); controls.push(node); return node;
    }));
    if (!projects.length) projectList.textContent = 'Noch keine Projekte.';
  }).catch(failure => { if (dialog.root.isConnected) { projectList.textContent = ''; showError(failure, error); } });
  form.addEventListener('submit', async event => {
    event.preventDefault(); if (pending) return; lock(true); error.hidden = true;
    try {
      if (!created) created = await api.projects.create({ name: name.value.trim(), idea: idea.value.trim() });
      if (!dialog.root.isConnected) return;
      if (!created?.path) throw new Error('Das erstellte Projekt hat keinen gültigen Pfad.');
      await onOpen(created.path); if (dialog.root.isConnected) dialog.close();
    } catch (failure) { if (dialog.root.isConnected) showError(failure, error); }
    finally { lock(false); submit.textContent = created ? 'Projekt öffnen' : 'Projekt erstellen'; }
  });
  return dialog;
}
