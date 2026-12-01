// Claude's own tests for src/core/taskops.mjs (OKTOBER.md §3: tests for own code).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { dispatchReady, setTaskStatus } from '../src/core/taskops.mjs';
import { list } from '../src/vendor/oktober-lib/bus.mjs';

const now = new Date(2026, 11, 1, 10, 42);

function project() {
  const root = mkdtempSync(join(tmpdir(), 'oktober taskops Ü '));
  writeFileSync(join(root, 'oktober.config.json'), '{"role":"project"}');
  for (const d of ['tasks', 'inbox/to-claude', 'inbox/to-codex', 'inbox/to-human']) mkdirSync(join(root, '.oktober', d), { recursive: true });
  return root;
}

function task(root, id, fields, eol = '\n') {
  const fm = Object.entries({ id, title: `Titel ${id}`, owner: 'codex', status: 'todo', priority: 'P2', depends_on: '[]', ...fields }).map(([k, v]) => `${k}: ${v}`);
  const file = join(root, '.oktober', 'tasks', `${id}-x.md`);
  writeFileSync(file, ['---', ...fm, '---', '## Ziel', 'Etwas bauen.', '', '## Log', '- 2026-11-30 09:00 claude: angelegt', ''].join(eol));
  return file;
}

test('setTaskStatus changes only the status line and logs the change (CRLF kept)', () => {
  const root = project();
  try {
    const file = task(root, 'T-004', { status: 'review' }, '\r\n');
    const before = readFileSync(file, 'utf8');
    const t = setTaskStatus(root, 'T-004', 'done', { now });
    assert.equal(t.status, 'done');
    const after = readFileSync(file, 'utf8');
    assert.equal(after.replace('status: done', 'status: review').startsWith(before.trimEnd()), true);
    assert.match(after, /- 2026-12-01 10:42 owner: Status review → done \(Oktober Desktop\)\r\n$/);
    assert.ok(!/[^\r]\n/.test(after), 'line endings stay CRLF');
    assert.throws(() => setTaskStatus(root, 'T-004', 'fertig'), /Unbekannter Status/);
    assert.throws(() => setTaskStatus(root, 'T-099', 'done'), /gibt es in diesem Projekt nicht/);
    assert.throws(() => setTaskStatus(root, '../x', 'done'), /gibt es nicht/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('dispatchReady sends each idle agent its next ready task once', () => {
  const root = project();
  try {
    task(root, 'T-001', { status: 'done' });
    task(root, 'T-002', { depends_on: '[T-001]', priority: 'P2' });
    task(root, 'T-003', { depends_on: '[T-001]', priority: 'P1' });
    task(root, 'T-004', { depends_on: '[T-009]' });
    task(root, 'T-005', { owner: 'claude', status: 'doing' });
    task(root, 'T-006', { owner: 'claude' });
    const first = dispatchReady(root, { now });
    assert.deepEqual(first.sent.map((s) => `${s.agent}:${s.task}`), ['codex:T-003']);
    assert.deepEqual(first.skipped, [{ agent: 'claude', reason: 'arbeitet an T-005' }]);
    const msg = list('codex', { root })[0];
    assert.equal(msg.from, 'human');
    assert.equal(msg.type, 'TASK');
    assert.equal(msg.task, 'T-003');
    assert.equal(msg.priority, 'P1');
    const second = dispatchReady(root, { now });
    assert.deepEqual(second.sent.map((s) => s.task), ['T-002'], 'T-003 already has an unread message');
    assert.equal(readdirSync(join(root, '.oktober', 'inbox', 'to-codex')).filter((n) => n.endsWith('.md')).length, 2);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
