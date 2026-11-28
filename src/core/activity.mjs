/**
 * Activity feed per agent panel (ActivityItem in src/contract.md).
 *
 * Sources, all read as data:
 * - messages: written by an agent → its own panel (`said`, `handoff` for TASK,
 *   `review` for DONE); addressed to the other agent → that panel (`incoming`)
 * - task log lines → owner's panel (`status`)
 * - the current goal's tasks → one `plan` checklist per panel
 * - owner lines from the composer (kept by the main process) → `owner`
 * Pure function: no file access, deterministic for tests.
 */

const AGENTS = ['claude', 'codex'];
const NAMES = { claude: 'Claude', codex: 'Codex' };
const MAX_ITEMS = 100;
const MAX_TEXT = 280;
const QUIET_INCOMING = new Set(['STATUS', 'HELLO']);

/** First paragraph of a Markdown body as plain one-liner text, shortened. */
export function excerpt(body, max = MAX_TEXT) {
  const para = String(body || '')
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p && !p.startsWith('#')) || '';
  const flat = para.replace(/\s+/g, ' ').replace(/[*_`]/g, '').trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}

const time = (iso) => {
  const t = Date.parse(iso || '');
  return Number.isNaN(t) ? 0 : t;
};

function messageItems(m) {
  const from = AGENTS.includes(m.from) ? m.from : null;
  if (!from) return [];
  const base = { at: m.created, title: m.title, text: excerpt(m.body), type: m.type, ...(m.task ? { task: m.task } : {}) };
  const items = [];
  const to = AGENTS.includes(m.to) ? m.to : m.box;
  if (m.type === 'TASK' && to !== from && AGENTS.includes(to)) {
    items.push({ ...base, id: `msg:${m.id}:out`, agent: from, kind: 'handoff', title: `Auftrag an ${NAMES[to]} übergeben`, text: m.title });
  } else if (m.type === 'DONE') {
    items.push({ ...base, id: `msg:${m.id}:out`, agent: from, kind: 'review' });
  } else {
    items.push({ ...base, id: `msg:${m.id}:out`, agent: from, kind: 'said' });
  }
  // Progress notes stay in the sender's panel only; everything else asks something of the receiver.
  if (AGENTS.includes(to) && to !== from && !QUIET_INCOMING.has(m.type)) {
    items.push({ ...base, id: `msg:${m.id}:in`, agent: to, kind: 'incoming' });
  }
  return items;
}

function taskItems(task) {
  return (task.log || [])
    .filter((l) => l.at && AGENTS.includes(l.who))
    .map((l, i) => ({
      id: `task:${task.id}:${i}`,
      at: l.at,
      agent: l.who,
      kind: 'status',
      title: `${task.id} ${task.title}: ${excerpt(l.text, 120)}`,
      text: '',
      task: task.id,
    }));
}

function planItem(agent, tasks, currentGoal) {
  if (!currentGoal) return null;
  const own = tasks.filter((t) => t.goal === currentGoal.id && t.owner === agent && t.status !== 'proposed');
  if (!own.length) return null;
  const firstOpen = own.find((t) => t.status !== 'done');
  const latest = own.map((t) => t.updated).filter(Boolean).sort().at(-1) || null;
  return {
    id: `plan:${agent}:${currentGoal.id}`,
    at: latest,
    agent,
    kind: 'plan',
    title: 'Unser nächster Schritt',
    text: currentGoal.title,
    items: own.map((t) => ({
      id: t.id,
      title: t.title,
      done: t.status === 'done',
      current: t === firstOpen,
    })),
  };
}

/**
 * @param {{ tasks: object[], messages: object[], ownerLines: object[], currentGoal: object|null }} input
 *   tasks include `log` ([{ at, who, text }]); messages as parsed by state.mjs;
 *   ownerLines: [{ id, at, agent, text, delivery, error }]
 * @returns {{ claude: object[], codex: object[] }} oldest first, max 100 each
 */
export function buildActivity({ tasks = [], messages = [], ownerLines = [], currentGoal = null }) {
  const all = [];
  for (const m of messages) all.push(...messageItems(m));
  for (const t of tasks) all.push(...taskItems(t));
  for (const o of ownerLines) {
    if (!AGENTS.includes(o.agent)) continue;
    all.push({
      id: `owner:${o.id}`,
      at: o.at,
      agent: o.agent,
      kind: 'owner',
      title: String(o.text || ''),
      text: '',
      delivery: o.delivery === 'failed' ? 'failed' : 'written',
      ...(o.error ? { error: String(o.error) } : {}),
    });
  }

  const out = {};
  for (const agent of AGENTS) {
    const items = all
      .filter((a) => a.agent === agent)
      .sort((a, b) => time(a.at) - time(b.at) || a.id.localeCompare(b.id))
      .slice(-MAX_ITEMS);
    const plan = planItem(agent, tasks, currentGoal);
    if (plan) {
      // The checklist sits right after the newest entry it summarizes.
      const pos = items.findIndex((a) => time(a.at) > time(plan.at));
      if (pos < 0) items.push(plan);
      else items.splice(pos, 0, plan);
      if (items.length > MAX_ITEMS) items.shift();
    }
    out[agent] = items;
  }
  return out;
}
