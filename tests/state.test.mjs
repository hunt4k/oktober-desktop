import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, realpathSync, rmSync, utimesSync, writeFileSync, renameSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { createStateReader, parseGoals, parseTask, parseMessage, parseDecisions, pickCurrentGoal } from '../src/core/state.mjs';
import { watchProject } from '../src/core/watch.mjs';

let clock = Date.now();
const goal = (id = 'G-1', priority = 1) => `## ${id} Ziel ${id}\nErfolg: Prüfen mit Umlauten.\nPriorität: ${priority}\n`;
const task = (id, status = 'todo', goalId = 'G-1') => `---\nid: ${id}\ntitle: Prüfung & Übergabe\ngoal: ${goalId}\nowner: codex\nlane: test\nstatus: ${status}\npriority: P2\ndepends_on: [T-001]\n---\n## Ziel\nPrüfen.\n\n## Log\n- 2026-10-09 14:00 codex: angefangen\n`;
const message = (type = 'FREIGABE', answer = '') => `---\nfrom: claude\nto: human\ntype: ${type}\npriority: P1\ncreated: 2026-10-09T14:00:00+02:00\n---\n# Prüfen\n\n<script>alert(1)</script>\n[Link](javascript:alert(1))\n${answer ? `\nAntwort: ${answer}\n` : ''}`;
function write(root, file, text) {
  const path = join(root, file); mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, text);
  const stamp = new Date(clock += 2000); utimesSync(path, stamp, stamp); return path;
}
function fixture(t) {
  const base = realpathSync(tmpdir());
  const root = mkdtempSync(join(base, 'oktober-state-Ü & '));
  t.after(() => {
    const absolute = realpathSync(root);
    assert.equal(dirname(absolute).toLowerCase(), base.toLowerCase());
    assert.ok(basename(absolute).startsWith('oktober-state-Ü & '));
    rmSync(absolute, { recursive: true, force: true });
  });
  write(root, 'oktober.config.json', JSON.stringify({ name: 'Prüfung', slug: 'pruefung', autonomy: 'until-goal' }));
  mkdirSync(join(root, '.oktober', 'tasks'), { recursive: true });
  for (const box of ['claude', 'codex', 'human']) mkdirSync(join(root, '.oktober', 'inbox', `to-${box}`, 'done'), { recursive: true });
  write(root, '.oktober/goals.md', goal()); return root;
}

test('goals and tasks parse CRLF, Unicode, dependencies and all statuses', () => {
  const goals = parseGoals(`\uFEFF# Ziele\n${goal('G-2', 2)}Text mentions G-99.\n${goal()}`.replaceAll('\n', '\r\n'));
  assert.deepEqual(goals.map(g => g.id), ['G-2', 'G-1']);
  assert.equal(goals[0].priority, 2);
  for (const status of ['proposed', 'todo', 'doing', 'review', 'done', 'blocked']) {
    const parsed = parseTask(task('T-002', status).replaceAll('\n', '\r\n'), 'prüfung.md');
    assert.equal(parsed.status, status); assert.deepEqual(parsed.dependsOn, ['T-001']);
    assert.equal(parsed.title, 'Prüfung & Übergabe'); assert.equal(parsed.lastLog, 'angefangen');
  }
  assert.throws(() => parseTask(task('invalid'), 'invalid.md'), /gültige id/);
});
test('messages preserve untrusted text and expose answered approvals as strings', () => {
  const options = { box: 'human', archived: false };
  const parsed = parseMessage(message(), '20261009-140000-claude-FREIGABE-pruefen.md', options);
  assert.equal(parsed.answer, null); assert.ok(parsed.body.includes('<script>alert(1)</script>'));
  assert.ok(parsed.body.includes('javascript:')); assert.equal(parsed.title, 'Prüfen');
  assert.equal(parseMessage(message('FRAGE', 'Ja, bitte.'), 'answer.md', options).answer, 'Ja, bitte.');
  assert.equal(parseMessage(message('INFO'), 'info.md', options).type, 'INFO');
});
test('decisions are newest first and goal selection uses priority and open counts', () => {
  const decisions = parseDecisions('- 2026-10-09 14:00 · D-001 · Verweis auf D-018 · Grund: Quelle · re: x\n- 2026-10-09 14:01 · D-002 · App · Grund: Owner\n');
  assert.deepEqual(decisions.map(d => d.id), ['D-002', 'D-001']);
  const goals = [{ id: 'G-3', priority: 1, total: 1, done: 0 }, { id: 'G-2', priority: 1, total: 1, done: 0 }, { id: 'G-1', priority: 2, total: 1, done: 0 }];
  assert.equal(pickCurrentGoal(goals).id, 'G-2'); goals[1].done = 1;
  assert.equal(pickCurrentGoal(goals).id, 'G-3');
  assert.equal(pickCurrentGoal(goals.map(g => ({ ...g, done: g.total }))).id, 'G-1');
  assert.equal(pickCurrentGoal(goals.map(g => ({ ...g, done: 0, total: 0 }))).id, 'G-2');
  assert.equal(pickCurrentGoal([]), null);
});
test('empty project has a valid state and no inferred tasks or approvals', t => {
  const root = fixture(t); const { state, problems } = createStateReader(root).read();
  assert.deepEqual(problems, []); assert.equal(state.protocol.compatible, true);
  assert.deepEqual(state.progress, { done: 0, total: 0 }); assert.deepEqual(state.approvals, []);
  assert.equal(state.project.name, 'Prüfung'); assert.equal(state.contract, 1);
});
test('reader counts progress, separates archives and retains answered messages', t => {
  const root = fixture(t);
  write(root, '.oktober/tasks/T-001.md', task('T-001', 'done'));
  write(root, '.oktober/tasks/T-002.md', task('T-002'));
  write(root, '.oktober/tasks/T-003.md', task('T-003', 'proposed'));
  write(root, '.oktober/inbox/to-human/20261009-140000-claude-FREIGABE-open.md', message());
  write(root, '.oktober/inbox/to-human/20261009-140001-claude-FRAGE-answered.md', message('FRAGE', 'Ja.'));
  write(root, '.oktober/inbox/to-human/20261009-140002-claude-INFO-info.md', message('INFO'));
  write(root, '.oktober/inbox/to-human/done/20261009-135959-claude-FREIGABE-archive.md', message());
  const { state, problems } = createStateReader(root).read(); assert.deepEqual(problems, []);
  assert.deepEqual(state.progress, { done: 1, total: 2 }); assert.equal(state.currentGoal.total, 2);
  assert.equal(state.approvals.length, 3); assert.equal(state.unread.human, 3);
  assert.equal(state.approvals.filter(a => !a.answer && a.type !== 'INFO').length, 1);
  assert.ok(!state.approvals.some(a => a.id.includes('archive')));
});
test('corrupt task retains cached content, fresh reader reports it, repair recovers', t => {
  const root = fixture(t); const file = '.oktober/tasks/T-002.md'; write(root, file, task('T-002'));
  const reader = createStateReader(root); const first = reader.read();
  write(root, file, task('invalid')); const broken = reader.read();
  assert.equal(broken.problems[0].transient, true); assert.deepEqual(broken.state.tasks, first.state.tasks);
  const fresh = createStateReader(root).read(); assert.equal(fresh.problems[0].transient, false); assert.equal(fresh.state.tasks.length, 0);
  write(root, file, task('T-002', 'done')); const repaired = reader.read();
  assert.deepEqual(repaired.problems, []); assert.equal(repaired.state.progress.done, 1);
});
test('watcher retains last complete state, surfaces persistent error and clears on repair', t => {
  const root = fixture(t); const file = '.oktober/tasks/T-002.md'; write(root, file, task('T-002'));
  const states = []; let milliseconds = Date.now();
  const watcher = watchProject(root, { onState: state => states.push(state), intervalMs: 60000, errorAfterMs: 100, now: () => new Date(milliseconds) });
  t.after(() => watcher.stop()); const original = states.at(-1);
  write(root, file, task('invalid')); watcher.refresh(); milliseconds += 500; watcher.refresh();
  assert.ok(states.at(-1).error); assert.deepEqual(states.at(-1).tasks, original.tasks);
  write(root, file, task('T-002', 'done')); watcher.refresh(); assert.equal(states.at(-1).error, null);
  assert.equal(states.at(-1).progress.done, 1); watcher.stop();
  const count = states.length; write(root, file, task('T-002')); watcher.refresh(); assert.equal(states.length, count);
});
test('polling observes a task change and message archival without manual refresh', async t => {
  const root = fixture(t); write(root, '.oktober/tasks/T-002.md', task('T-002'));
  const open = write(root, '.oktober/inbox/to-human/20261009-140000-claude-FREIGABE-open.md', message());
  let latest; const watcher = watchProject(root, { onState: state => { latest = state; }, intervalMs: 25 });
  t.after(() => watcher.stop()); write(root, '.oktober/tasks/T-002.md', task('T-002', 'done'));
  renameSync(open, join(dirname(open), 'done', basename(open)));
  const deadline = Date.now() + 1500;
  while ((latest.progress.done !== 1 || latest.unread.human !== 0) && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 20));
  assert.equal(latest.progress.done, 1); assert.equal(latest.approvals.length, 0);
});
