import { el, icon, button } from '../dom.mjs';
import { popoverOpen, popoverClose, enter } from '../../motion/ui/motion.mjs';

let sequence = 0;
export function createComposer(api) {
  const id = `composer-${++sequence}`;
  const listeners = new AbortController();
  const recipients = [
    { to: 'claude', label: 'Claude', name: 'asterisk' },
    { to: 'codex', label: 'Codex', name: 'terminal' },
    { to: 'both', label: 'Beide', name: 'sparkle' },
  ];
  let selected = recipients[2], enabled = true, pending = false, destroyed = false;
  let popoverGeneration = 0, selectionTimer = null;
  const input = el('textarea', { class: 'composer-input', rows: 2,
    'aria-label': 'Was soll als Nächstes passieren?', placeholder: 'Was soll als Nächstes passieren?',
    'aria-describedby': `${id}-hint ${id}-status` });
  const popover = el('div', { class: 'recipient-popover', id: `${id}-recipients`, role: 'menu', 'aria-label': 'Empfänger auswählen', hidden: true });
  const trigger = button('An beide', toggle, { name: 'messages-square', className: 'recipient-trigger',
    'aria-haspopup': 'menu', 'aria-expanded': 'false', 'aria-controls': popover.id });
  const send = button('Senden', () => void submit(), { name: 'arrow-right', className: 'send-button', 'aria-label': 'Anweisung senden' });
  const status = el('p', { class: 'composer-status', id: `${id}-status`, role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });
  const choices = recipients.map(recipient => button(recipient.label, () => {
    if (!enabled || pending || destroyed) return;
    selected = recipient; updateRecipient();
    const generation = popoverGeneration;
    selectionTimer = setTimeout(() => { if (generation === popoverGeneration) close(true); }, 120);
  }, { name: recipient.name, className: 'recipient-choice', role: 'menuitemradio', 'aria-label': recipient.label, tabindex: -1, 'aria-checked': 'false' }));
  popover.append(el('span', { class: 'muted', text: 'AN WEN GEHT DEIN AUFTRAG?' }), ...choices);
  const root = el('section', { class: 'composer', 'aria-label': 'Auftrag schreiben' }, input,
    el('div', { class: 'composer-actions' }, trigger, el('span', { class: 'composer-context', text: 'Claude & Codex arbeiten zusammen' }), popover, send),
    el('p', { class: 'composer-hint', id: `${id}-hint`, text: 'Strg/⌘ + Enter sendet · Enter fügt einen Zeilenumbruch ein.' }), status);
  function refresh() {
    input.disabled = trigger.disabled = !enabled || pending;
    send.disabled = !enabled || pending || !input.value.trim();
    send.setAttribute('aria-busy', String(pending));
    choices.forEach(choice => { choice.disabled = !enabled || pending; });
  }
  function updateRecipient() {
    trigger.replaceChildren(icon(selected.name), el('span', { text: `An ${selected.to === 'both' ? 'beide' : selected.label}` }), icon('chevron-down', 12));
    trigger.setAttribute('aria-label', `Empfänger auswählen: ${selected.label}`);
    choices.forEach((choice, index) => {
      const checked = recipients[index] === selected;
      choice.setAttribute('aria-checked', String(checked)); choice.tabIndex = checked ? 0 : -1;
    });
    if (root.isConnected) void enter(trigger, { kind: 'tab' });
  }
  function open() {
    if (!enabled || pending || destroyed) return;
    clearTimeout(selectionTimer); popoverGeneration += 1; popover.inert = false;
    popover.hidden = false; trigger.setAttribute('aria-expanded', 'true'); root.dataset.popoverOpen = 'true';
    void popoverOpen(popover);
    choices[recipients.indexOf(selected)].focus();
  }
  function close(restore = false) {
    clearTimeout(selectionTimer); const generation = ++popoverGeneration;
    if (restore && popover.contains(document.activeElement) && !trigger.disabled && !destroyed) trigger.focus();
    trigger.setAttribute('aria-expanded', 'false'); root.dataset.popoverOpen = 'false'; popover.inert = true;
    if (!popover.hidden) void popoverClose(popover).then(() => { if (generation === popoverGeneration) popover.hidden = true; });
  }
  function toggle() { if (trigger.getAttribute('aria-expanded') === 'false') open(); else close(true); }
  const message = error => typeof error === 'string' ? error : error?.message || 'Unbekannter Fehler.';
  async function submit() {
    if (!enabled || pending || destroyed || !input.value.trim()) return;
    const snapshot = input.value, to = selected.to;
    const targets = to === 'both' ? ['claude', 'codex'] : [to];
    pending = true; close(); status.textContent = 'Wird ins Terminal geschrieben …'; refresh();
    try {
      const response = await api.composer.send({ to, text: snapshot });
      if (destroyed) return;
      const outcomes = targets.map(agent => {
        const result = response?.results?.find(item => item.agent === agent);
        const label = recipients.find(item => item.to === agent).label;
        return { ok: result?.ok === true, text: result?.ok ? `${label}: ins Terminal geschrieben` : `${label}: nicht gesendet — ${message(result?.error || 'Kein Ergebnis zurückgegeben.')}` };
      });
      status.textContent = outcomes.map(item => item.text).join(' · ');
      status.dataset.state = outcomes.every(item => item.ok) ? 'success' : 'error';
      if (outcomes.every(item => item.ok) && input.value === snapshot) input.value = '';
    } catch (error) {
      if (!destroyed) { status.textContent = targets.map(agent => `${agent === 'claude' ? 'Claude' : 'Codex'}: nicht gesendet — ${message(error)}`).join(' · '); status.dataset.state = 'error'; }
    } finally { pending = false; if (!destroyed) refresh(); }
  }
  const options = { signal: listeners.signal };
  input.addEventListener('input', refresh, options);
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing) { event.preventDefault(); void submit(); }
  }, options);
  trigger.addEventListener('keydown', event => { if (['ArrowDown', 'ArrowUp'].includes(event.key)) { event.preventDefault(); open(); } }, options);
  popover.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(true); return; }
    if (event.key === 'Tab') { close(); return; }
    const current = Math.max(0, choices.indexOf(document.activeElement));
    const next = ({ ArrowDown: (current + 1) % 3, ArrowRight: (current + 1) % 3, ArrowUp: (current + 2) % 3, ArrowLeft: (current + 2) % 3, Home: 0, End: 2 })[event.key];
    if (next !== undefined) { event.preventDefault(); choices.forEach((choice, i) => { choice.tabIndex = i === next ? 0 : -1; }); choices[next].focus(); }
  }, options);
  document.addEventListener('click', event => { if (!popover.hidden && event.target instanceof Node && !popover.contains(event.target) && !trigger.contains(event.target)) close(false); }, options);
  updateRecipient(); refresh();
  return { root, setEnabled(value) { enabled = Boolean(value); if (!enabled) close(); refresh(); },
    focus() { if (!destroyed && enabled && !pending) input.focus(); },
    destroy() { destroyed = true; enabled = false; close(); refresh(); listeners.abort(); root.remove(); } };
}
