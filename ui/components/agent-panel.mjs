import { el, icon, button, timeLabel } from '../dom.mjs';

const LABELS = { claude: 'Claude', codex: 'Codex' };

export function sessionLabel(session) {
  if (!session) return 'Gestoppt';
  if (session.state === 'running') return session.busy ? 'Arbeitet' : 'Bereit';
  if (session.state === 'exited') return session.exitCode ? 'Fehler' : 'Beendet';
  return { starting: 'Startet', stopped: 'Gestoppt', missing: 'Fehlt' }[session.state] || 'Gestoppt';
}

export function createAgentPanel(agent, { onSessionAction, onResult } = {}) {
  let tab = 'activity';
  let session = null;
  let feedKey = '';
  const name = LABELS[agent];
  const status = el('span', { class: 'status-chip', 'data-testid': `status-${agent}` });
  const avatar = el('span', { class: 'agent-avatar' }, icon(agent === 'claude' ? 'asterisk' : 'terminal', 24));
  const activity = el('div', { class: 'activity-feed', role: 'tabpanel', id: `${agent}-activity`, 'aria-label': `${name}: Aktivität` });
  const terminal = el('div', { class: 'terminal-host', role: 'tabpanel', id: `${agent}-terminal`, hidden: true, 'aria-label': `${name}: Terminal` },
    el('div', { class: 'terminal-placeholder', text: 'Das Terminal wird mit der Agentensitzung verbunden.' }));
  const tabs = [];
  const setTab = (value, focus = false) => {
    tab = value;
    activity.hidden = tab !== 'activity';
    terminal.hidden = tab !== 'terminal';
    tabs.forEach((node, index) => {
      const active = (index === 0 ? 'activity' : 'terminal') === tab;
      node.setAttribute('aria-selected', String(active));
      node.tabIndex = active ? 0 : -1;
      if (focus && active) node.focus();
    });
    root.dispatchEvent(new CustomEvent('terminalvisibility', { detail: { agent, visible: tab === 'terminal' } }));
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
    el('div', { class: 'tabs', role: 'tablist', 'aria-label': `${name}: Ansicht` }, tabs), activity, terminal, footer);

  function renderItem(item) {
    const label = item.kind === 'owner' ? 'DU' : item.kind === 'incoming' ? `AUFTRAG VON ${agent === 'claude' ? 'CODEX' : 'CLAUDE'}` : name.toUpperCase();
    if (['handoff', 'status'].includes(item.kind)) {
      return el('div', { class: `activity-line ${item.kind}` }, item.kind === 'handoff' ? icon('arrow-right', 16) : el('span', { class: 'activity-dot' }), el('span', { text: item.title }), el('time', { text: timeLabel(item.at) }));
    }
    if (item.kind === 'plan') return el('article', { class: 'plan-card' }, el('h3', { text: item.title }),
      el('ul', {}, (item.items || []).map(row => el('li', { class: row.current ? 'current' : '' },
        row.done ? icon('check', 16) : el('span', { class: 'plan-circle' }), el('span', { text: row.title }), row.current ? el('span', { class: 'now-chip', text: 'Jetzt' }) : null) )));
    if (item.kind === 'review') return el('article', { class: 'review-card', 'data-testid': 'review-card' },
      el('div', { class: 'preview-art', 'aria-hidden': 'true' },
        el('div', { class: 'preview-sidebar' }, [1, 2, 3, 4].map(() => el('i'))),
        el('div', { class: 'preview-content' }, el('i', { class: 'preview-heading' }),
          el('div', { class: 'preview-stat' }, [1, 2, 3].map(() => el('i'))),
          el('div', { class: 'preview-panels' }, el('i'), el('i')), el('i', { class: 'preview-composer' }))),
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
      status.textContent = sessionLabel(session);
      status.dataset.state = session?.state || 'stopped';
      status.title = session?.state === 'running' ? 'Prozess aktiv. Login- oder Freigabe-Rückfragen siehst du im Terminal.' : session?.error || '';
      footer.firstChild.textContent = session?.error || (session?.state === 'running' ? 'Im Projekt verbunden' : 'Sitzung ist nicht aktiv');
      action.lastChild.textContent = ['running', 'starting'].includes(session?.state) ? 'Stoppen' : 'Starten';
      action.disabled = !state || session?.state === 'missing' || state?.protocol?.compatible === false;
      const items = state?.activity?.[agent] || [];
      const key = JSON.stringify(items);
      if (key !== feedKey) {
        const atBottom = activity.scrollHeight - activity.scrollTop - activity.clientHeight < 60;
        feedKey = key;
        activity.replaceChildren(...(items.length ? items.map(renderItem) : [el('div', { class: 'empty-feed', text: `Hier erscheint die Aktivität von ${name}.` })]));
        if (atBottom) activity.scrollTop = activity.scrollHeight;
      }
    },
  };
}
