import { el, icon, button, timeLabel } from '../dom.mjs';
import { enter, swap, scrollFeed, slideTab } from '../../motion/ui/motion.mjs';

const LABELS = { claude: 'Claude', codex: 'Codex' };

export function sessionLabel(session) {
  if (!session) return 'Gestoppt';
  if (session.state === 'running') return session.busy ? 'Arbeitet' : 'Bereit';
  if (session.state === 'exited') return session.exitCode ? 'Fehler' : 'Beendet';
  return { starting: 'Startet', stopped: 'Gestoppt', missing: 'Fehlt' }[session.state] || 'Gestoppt';
}

export function createAgentPanel(agent, { onSessionAction, onResult, previewArtwork = false, showTrustHint = false } = {}) {
  let tab = 'activity';
  let session = null;
  let feedKey = '';
  let rendered = false, itemIds = new Set();
  let following = true;
  let previousStatus = null;
  let hintApplicable = false;
  const name = LABELS[agent];
  const status = el('span', { class: 'status-chip', 'data-testid': `status-${agent}` });
  const avatar = el('span', { class: 'agent-avatar' }, icon(agent === 'claude' ? 'asterisk' : 'terminal', 24));
  const activity = el('div', { class: 'activity-feed', role: 'tabpanel', id: `${agent}-activity`, 'aria-label': `${name}: Aktivität` });
  for (const event of ['wheel', 'touchstart', 'pointerdown']) activity.addEventListener(event, () => { following = false; }, { passive: true });
  activity.addEventListener('keydown', event => { if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key)) following = false; });
  activity.addEventListener('scroll', () => { if (activity.scrollHeight - activity.scrollTop - activity.clientHeight < 60) following = true; }, { passive: true });
  const terminal = el('div', { class: 'terminal-host', role: 'tabpanel', id: `${agent}-terminal`, hidden: true, 'aria-label': `${name}: Terminal` },
    el('div', { class: 'terminal-placeholder', text: 'Das Terminal wird mit der Agentensitzung verbunden.' }));
  const tabs = [];
  const underline = el('span', { class: 'tab-underline', 'aria-hidden': 'true' });
  const startupText = el('span');
  const startupAction = button('Zum Terminal', () => {
    if (session?.state === 'exited') onSessionAction?.(agent, session);
    setTab('terminal', true);
  }, { className: 'text-button' });
  const startupHint = el('div', { class: 'startup-hint', hidden: true }, startupText, startupAction);
  const setTab = (value, focus = false) => {
    tab = value;
    startupHint.hidden = !hintApplicable || tab === 'terminal';
    activity.hidden = tab !== 'activity';
    terminal.hidden = tab !== 'terminal';
    tabs.forEach((node, index) => {
      const active = (index === 0 ? 'activity' : 'terminal') === tab;
      node.setAttribute('aria-selected', String(active));
      node.tabIndex = active ? 0 : -1;
      if (focus && active) node.focus();
      if (active) requestAnimationFrame(() => slideTab(underline, node));
    });
    root.dispatchEvent(new CustomEvent('terminalvisibility', { detail: { agent, visible: tab === 'terminal' } }));
    if (root.isConnected) void enter(tab === 'terminal' ? terminal : activity, { kind: 'tab' });
  };
  ['Aktivität', 'Terminal'].forEach((label, index) => {
    tabs.push(button(label, () => setTab(index ? 'terminal' : 'activity'), {
      role: 'tab', id: `${agent}-tab-${index}`, 'aria-controls': `${agent}-${index ? 'terminal' : 'activity'}`,
      'aria-selected': index === 0, tabIndex: index ? -1 : 0,
      onkeydown: event => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 'activity' : event.key === 'End' ? 'terminal' : tab === 'activity' ? 'terminal' : 'activity';
        setTab(next, true);
      },
    }));
  });
  const action = button('Starten', () => onSessionAction?.(agent, session), { className: 'text-button session-action' });
  const footer = el('footer', { class: 'agent-footer' }, el('span', { class: 'agent-footer-label' }), action);
  const root = el('section', { class: 'agent-panel', 'data-agent': agent },
    el('header', { class: 'agent-heading' }, avatar,
      el('div', { class: 'agent-name' }, el('div', { class: 'agent-title-line' }, el('h2', { text: name }), el('span', { class: 'agent-role', text: agent === 'claude' ? 'Boss' : 'Manager' })), el('span', { text: agent === 'claude' ? 'Ziele & Entscheidungen' : 'Planung & Umsetzung' })), status),
    el('div', { class: 'tabs', role: 'tablist', 'aria-label': `${name}: Ansicht` }, tabs, underline), startupHint, activity, terminal, footer);
  requestAnimationFrame(() => slideTab(underline, tabs[0]));
  const busy = el('div', { class: 'busy-line', hidden: true },
    el('span', { class: 'busy-dots', 'aria-hidden': 'true' }, el('span'), el('span'), el('span')), el('span', { text: 'Arbeitet …' }));

  function renderItem(item) {
    const label = item.kind === 'owner' ? 'DU' : item.kind === 'incoming' ? `AUFTRAG VON ${agent === 'claude' ? 'CODEX' : 'CLAUDE'}` : name.toUpperCase();
    if (['handoff', 'status'].includes(item.kind)) {
      return el('div', { class: `activity-line ${item.kind}` }, item.kind === 'handoff' ? icon('arrow-right', 16) : el('span', { class: 'activity-dot' }), el('span', { text: item.title }), el('time', { text: timeLabel(item.at) }));
    }
    if (item.kind === 'plan') return el('article', { class: 'plan-card' }, el('h3', { text: item.title }),
      el('ul', {}, (item.items || []).map(row => el('li', { class: row.current ? 'current' : '' },
        row.done ? icon('check', 16) : el('span', { class: 'plan-circle' }), el('span', { text: row.title }), row.current ? el('span', { class: 'now-chip', text: 'Jetzt' }) : null) )));
    if (item.kind === 'review') return el('article', { class: 'review-card', 'data-testid': 'review-card' },
      previewArtwork ? el('div', { class: 'preview-art', 'aria-hidden': 'true' },
        el('div', { class: 'preview-sidebar' }, [1, 2, 3, 4].map(() => el('i'))),
        el('div', { class: 'preview-content' }, el('i', { class: 'preview-heading' }),
          el('div', { class: 'preview-stat' }, [1, 2, 3].map(() => el('i'))),
          el('div', { class: 'preview-panels' }, el('i'), el('i')), el('i', { class: 'preview-composer' }))) : el('span', { class: 'result-glyph', 'aria-hidden': 'true' }, icon('folder-open', 24)),
      el('div', { class: 'review-details' }, el('h3', { text: item.title }), el('p', { text: item.text || 'Ergebnis liegt zur Prüfung vor.' }),
        button('Vorschau öffnen', () => onResult?.(item), { className: 'text-button' })));
    return el('article', { class: `activity-message ${['owner', 'incoming'].includes(item.kind) ? 'owner-message' : ''}` },
      el('div', { class: 'message-label', text: `${label} ${timeLabel(item.at)}` }),
      el('p', { text: item.title, class: 'message-body' }), item.text ? el('p', { text: item.text, class: 'message-body' }) : null,
      item.delivery === 'failed' ? el('p', { class: 'delivery-note', text: item.error || 'Nicht ins Terminal geschrieben.' }) : null,
      item.delivery === 'written' ? el('span', { class: 'delivery-note', text: 'Ins Terminal geschrieben' }) : null);
  }

  return {
    root, terminal, setTab,
    update(state) {
      session = state?.sessions?.find(s => s.agent === agent) || null;
      const nextStatus = sessionLabel(session);
      if (nextStatus !== previousStatus) { void swap(status, () => { status.textContent = nextStatus; }, { first: previousStatus === null }); previousStatus = nextStatus; }
      status.dataset.state = session?.state || 'stopped';
      status.title = session?.state === 'running' ? 'Prozess aktiv. Login- oder Freigabe-Rückfragen siehst du im Terminal.' : session?.error || '';
      footer.firstChild.textContent = session?.error || (session?.state === 'running' ? 'Im Projekt verbunden' : 'Sitzung ist nicht aktiv');
      action.lastChild.textContent = ['running', 'starting'].includes(session?.state) ? 'Stoppen' : 'Starten';
      action.disabled = !state || session?.state === 'missing' || state?.protocol?.compatible === false;
      const age = Date.now() - Date.parse(session?.startedAt);
      hintApplicable = showTrustHint && state?.protocol?.compatible !== false && age >= 0 && age < 60000 && !session?.busy &&
        (session?.state === 'running' || (session?.state === 'exited' && session.exitCode === 0));
      startupText.textContent = session?.state === 'exited'
        ? `${name} wurde gleich wieder beendet. Prüfe beim Neustart im Terminal die Vertrauensfrage für diesen Ordner.`
        : `Beim ersten Start kann ${name} im Terminal fragen, ob du diesem Ordner vertraust. Bestätige dort „Yes, I trust this folder“.`;
      startupAction.lastChild.textContent = session?.state === 'exited' ? 'Neustarten' : 'Zum Terminal';
      startupHint.hidden = !hintApplicable || tab === 'terminal';
      const items = state?.activity?.[agent] || [];
      const key = JSON.stringify(items);
      if (key !== feedKey) {
        const previousTop = activity.scrollTop;
        const atBottom = following || activity.scrollHeight - activity.scrollTop - activity.clientHeight < 60;
        const wasRendered = rendered;
        feedKey = key;
        const nodes = items.map(renderItem);
        activity.replaceChildren(...(nodes.length ? nodes : [el('div', { class: 'empty-feed', text: `Hier erscheint die Aktivität von ${name}.` })]), busy);
        if (rendered) { let index = 0; items.forEach((item, i) => { if (!itemIds.has(item.id)) { void enter(nodes[i], { kind: item.kind === 'review' ? 'result' : 'feed', index: index++ }); } }); }
        itemIds = new Set(items.map(item => item.id)); rendered = true;
        if (atBottom) { if (wasRendered) scrollFeed(activity); else activity.scrollTop = activity.scrollHeight; } else activity.scrollTop = previousTop;
      }
      if (!busy.isConnected) activity.append(busy);
      busy.hidden = !session?.busy || session?.state !== 'running';
    },
  };
}
