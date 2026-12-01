// Claude's own tests for the agent loop (OKTOBER.md §3: tests for own code):
// lib/tasks.mjs, hooks/stop-guard.mjs, hooks/notify-owner.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { listTasks, openWork, runVerify } from '../.oktober/bin/lib/tasks.mjs';
import { paths } from '../.oktober/bin/lib/config.mjs';
import { decide, resetStops } from '../.oktober/bin/hooks/stop-guard.mjs';
import { clearNotes, notify } from '../.oktober/bin/hooks/notify-owner.mjs';

function project(config = {}) {
  const root = mkdtempSync(join(tmpdir(), 'oktober loop Ü '));
  writeFileSync(join(root, 'oktober.config.json'), JSON.stringify({ role: 'project', autonomy: 'until-goal', ...config }));
  for (const d of ['tasks', 'inbox/to-claude', 'inbox/to-codex', 'inbox/to-human']) mkdirSync(join(root, '.oktober', d), { recursive: true });
  return root;
}

function task(root, id, fields) {
  const fm = Object.entries({ id, title: `Titel ${id}`, owner: 'claude', status: 'todo', depends_on: '[]', ...fields }).map(([k, v]) => `${k}: ${v}`).join('\n');
  writeFileSync(join(root, '.oktober', 'tasks', `${id}-x.md`), `---\n${fm}\n---\n## Ziel\n`);
}

test('tasks: openWork lists doing, ready todo and reviews Claude must accept', () => {
  const root = project();
  try {
    task(root, 'T-001', { status: 'done' });
    task(root, 'T-002', { status: 'todo', depends_on: '[T-001]' });
    task(root, 'T-003', { status: 'todo', depends_on: '[T-009]' });
    task(root, 'T-004', { status: 'doing' });
    task(root, 'T-005', { owner: 'codex', status: 'review' });
    writeFileSync(join(root, '.oktober', 'tasks', '_TEMPLATE.md'), '---\nid: T-000\nowner: claude\nstatus: todo\n---\n');
    const tasks = listTasks(paths(root));
    assert.deepEqual(tasks.map((t) => t.id), ['T-001', 'T-002', 'T-003', 'T-004', 'T-005']);
    assert.deepEqual(openWork(tasks, 'claude').map((w) => `${w.task.id}:${w.why}`), ['T-004:doing', 'T-002:ready', 'T-005:accept']);
    assert.deepEqual(openWork(tasks, 'codex'), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('tasks: runVerify reports exit code and survives a missing command', () => {
  const root = project();
  try {
    assert.equal(runVerify({ verify: 'node -e "process.exit(0)"' }, root).ok, true);
    const bad = runVerify({ verify: 'node -e "console.log(\'kaputt\'); process.exit(3)"' }, root);
    assert.equal(bad.ok, false);
    assert.equal(bad.code, 3);
    assert.match(bad.output, /kaputt/);
    assert.equal(runVerify({ verify: '' }, root).ok, true);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('stop hook: keeps working on open tasks, stops after the limit, resets', async () => {
  const root = project({ autoContinue: 2 });
  try {
    task(root, 'T-001', { status: 'todo' });
    const first = await decide({}, root, 'claude');
    assert.equal(first.decision, 'block');
    assert.match(first.reason, /1\/2.*T-001/);
    assert.match((await decide({ stop_hook_active: true }, root, 'claude')).reason, /2\/2/);
    assert.equal(await decide({ stop_hook_active: true }, root, 'claude'), null, 'limit reached: stop allowed');
    assert.equal((await decide({}, root, 'claude')).decision, 'block', 'allowed stop reset the count');
    resetStops(root, 'claude');
    assert.equal(existsSync(join(root, '.oktober', 'state', 'stop-claude.json')), false);
    assert.equal(await decide({}, root, 'codex'), null, 'nothing open for codex');
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('stop hook: failing verify of an own review task blocks; stop-each-task never blocks', async () => {
  const root = project();
  try {
    task(root, 'T-001', { owner: 'codex', status: 'review', verify: 'node -e "process.exit(1)"' });
    assert.match((await decide({}, root, 'codex')).reason, /Prüfbefehl von T-001 scheitert/);
    writeFileSync(join(root, 'oktober.config.json'), JSON.stringify({ role: 'project', autonomy: 'stop-each-task' }));
    assert.equal(await decide({}, root, 'codex'), null);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('notify hook: one wait note per wait, archived when the owner writes', async () => {
  const root = project();
  try {
    const human = join(root, '.oktober', 'inbox', 'to-human');
    assert.equal(await notify({ notification_type: 'auth_success' }, root), null);
    assert.ok(await notify({ notification_type: 'permission_prompt', message: 'Claude needs permission to use Bash' }, root));
    assert.equal(await notify({ notification_type: 'idle_prompt' }, root), null, 'no second note');
    assert.equal(readdirSync(human).filter((n) => n.endsWith('.md')).length, 1);
    await clearNotes(root);
    assert.equal(readdirSync(human).filter((n) => n.endsWith('.md')).length, 0);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('bus: the owner may hand an agent a TASK or STATUS, nothing else', async () => {
  const { write, list } = await import('../.oktober/bin/lib/bus.mjs');
  const root = project();
  try {
    write('codex', 'TASK', 'Aufgabe T-004 ist bereit', { from: 'human', task: 'T-004', root });
    assert.equal(list('codex', { root })[0].from, 'human');
    assert.throws(() => write('codex', 'BUG', 'x', { from: 'human', root }), /nur TASK oder STATUS/);
    assert.throws(() => write('human', 'INFO', 'x', { from: 'human', root }), /nur TASK oder STATUS/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
