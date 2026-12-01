import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { write, list, markDone, wait } from '../.oktober/bin/lib/bus.mjs';

const run = promisify(execFile);
const cli = fileURLToPath(new URL('../.oktober/bin/oktober.mjs', import.meta.url));
const busUrl = new URL('../.oktober/bin/lib/bus.mjs', import.meta.url).href;
const fixedTime = new Date(2026, 9, 6, 14, 32, 0);

function fixture(t) {
  const base = mkdtempSync(join(tmpdir(), 'oktober-bus-'));
  const root = join(base, 'Hörtest (Testprojekt)');
  mkdirSync(root);
  writeFileSync(join(root, 'oktober.config.json'), JSON.stringify({ name: 'Bus test', wait: { pollSeconds: 2 } }));
  t.after(() => {
    // Remove only the isolated directory created by this test.
    assert.equal(dirname(base), tmpdir());
    assert.ok(basename(base).startsWith('oktober-bus-'));
    rmSync(base, { recursive: true, force: true });
  });
  return root;
}

function cliRun(root, args) {
  return run(process.execPath, [cli, ...args], { cwd: root, timeout: 7000, windowsHide: true });
}

test('write preserves protocol metadata, German body and safe umlaut slug', t => {
  const root = fixture(t);
  const sent = write('claude', 'BUG', 'Hörtest für ÄÖÜ ß', {
    root, now: fixedTime, task: 'T-004', re: '20261006-141500-claude-TASK-login-form',
    priority: 'P1', body: 'Erwartet: hörbar.\r\nTatsächlich: stumm.',
  });
  assert.equal(sent.id, '20261006-143200-codex-BUG-hoertest-fuer-aeoeue-ss');
  assert.equal(basename(sent.file), `${sent.id}.md`);
  const source = readFileSync(sent.file, 'utf8');
  assert.match(source, /^---\nfrom: codex\nto: claude\ntype: BUG\ntask: T-004\nre: 20261006-141500-claude-TASK-login-form\npriority: P1\ncreated: \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}\n---\n/);
  const [message] = list('claude', { root });
  assert.equal(Date.parse(message.created), fixedTime.getTime());
  assert.equal(message.title, 'Hörtest für ÄÖÜ ß');
  assert.equal(message.task, 'T-004');
  assert.equal(message.re, '20261006-141500-claude-TASK-login-form');
  assert.ok(message.body.includes('Erwartet: hörbar.\nTatsächlich: stumm.'));
});

test('same-second collisions preserve messages and append unique suffixes', t => {
  const root = fixture(t);
  const bodies = ['eins', 'zwei', 'drei'];
  const sent = bodies.map(body => write('codex', 'TASK', 'Gleicher Titel', { root, now: fixedTime, body }));
  const base = '20261006-143200-claude-TASK-gleicher-titel';
  assert.deepEqual(sent.map(m => m.id), [base, `${base}-2`, `${base}-3`]);
  sent.forEach((m, i) => assert.ok(readFileSync(m.file, 'utf8').includes(bodies[i])));
});

test('simultaneous writers create distinct complete messages', async t => {
  const root = fixture(t);
  const writer = `import { write } from ${JSON.stringify(busUrl)};
    const [root, body] = process.argv.slice(1);
    write('claude', 'STATUS', 'Parallel', { root, body, now: new Date(${fixedTime.getTime()}) });`;
  await Promise.all(Array.from({ length: 5 }, (_, i) => run(process.execPath,
    ['--input-type=module', '-e', writer, root, `Writer ${i}`], { timeout: 5000, windowsHide: true })));
  const messages = list('claude', { root });
  assert.equal(messages.length, 5);
  assert.equal(new Set(messages.map(m => m.id)).size, 5);
  for (let i = 0; i < 5; i++) assert.equal(messages.filter(m => m.body.includes(`Writer ${i}`)).length, 1);
  assert.ok(readdirSync(join(root, '.oktober/inbox/to-claude')).every(name => !name.startsWith('.tmp-')));
});

test('inbox excludes archives and sorts priority before age', t => {
  const root = fixture(t);
  const put = (title, priority, seconds) => write('codex', 'STATUS', title, {
    root, priority, now: new Date(fixedTime.getTime() + seconds * 1000),
  });
  put('P3 oldest', 'P3', 0);
  put('P1 newer', 'P1', 30);
  put('P2 middle', 'P2', 20);
  put('P1 older', 'P1', 10);
  markDone('codex', put('Archived P1', 'P1', -10).id, { root });
  writeFileSync(join(root, '.oktober/inbox/to-codex/.gitkeep'), '');
  assert.deepEqual(list('codex', { root }).map(m => m.title), ['P1 older', 'P1 newer', 'P2 middle', 'P3 oldest']);
});

test('done accepts exact IDs, extensions and unique prefixes and preserves bytes', t => {
  const root = fixture(t);
  const sent = ['exact', 'extension', 'prefix'].map(title => write('claude', 'ANSWER', title, { root }));
  for (const [i, message] of sent.entries()) {
    const bytes = readFileSync(message.file);
    const id = i === 1 ? `${message.id}.md` : i === 2 ? message.id.slice(0, -3) : message.id;
    const archive = markDone('claude', id, { root });
    assert.equal(dirname(archive), join(root, '.oktober/inbox/to-claude/done'));
    assert.ok(!existsSync(message.file));
    assert.deepEqual(readFileSync(archive), bytes);
  }
  assert.deepEqual(list('claude', { root }), []);
});

test('done refuses ambiguous and unknown IDs without changing unread messages', t => {
  const root = fixture(t);
  const a = write('claude', 'STATUS', 'A', { root, now: fixedTime });
  const b = write('claude', 'STATUS', 'B', { root, now: fixedTime });
  assert.throws(() => markDone('claude', '20261006-143200', { root }), /nicht eindeutig/);
  assert.throws(() => markDone('claude', '../outside', { root }), /Keine ungelesene/);
  assert.ok(existsSync(a.file) && existsSync(b.file));
});

test('new messages cannot reuse archived IDs or overwrite receiver history', t => {
  const root = fixture(t);
  const first = write('claude', 'STATUS', 'Same instant', { root, now: fixedTime, body: 'original' });
  const archive = markDone('claude', first.id, { root });
  const originalBytes = readFileSync(archive);
  const second = write('claude', 'STATUS', 'Same instant', { root, now: fixedTime, body: 'new message' });
  assert.notEqual(second.id, first.id, 'message identity must remain unique after receiver archives it');
  markDone('claude', second.id, { root });
  assert.deepEqual(readFileSync(archive), originalBytes);
});

test('validation rejects invalid recipient, sender, type, priority and task', t => {
  const root = fixture(t);
  for (const action of [
    () => write('outside', 'BUG', 'Bad', { root }),
    () => write('claude', 'FREIGABE', 'Bad', { root }),
    () => write('human', 'BUG', 'Bad', { root, from: 'codex' }),
    () => write('human', 'INFO', 'Bad', { root }),
    () => write('claude', 'BUG', 'Bad', { root, from: 'claude' }),
    () => write('claude', 'BUG', 'Bad', { root, priority: 'P0' }),
    () => write('claude', 'BUG', 'Bad', { root, task: '../T-001' }),
    () => write('claude', 'BUG', ' ', { root }),
  ]) assert.throws(action);
  assert.deepEqual(list('claude', { root }), []);
  const sent = write('human', 'FRAGE', 'Owner question', { root, from: 'codex' });
  assert.equal(list('human', { root })[0].id, sent.id);
  assert.equal(list('human', { root })[0].from, 'codex');
});

test('done preserves both files when the archive already contains the requested ID', t => {
  const root = fixture(t);
  const pending = write('claude', 'STATUS', 'Archive conflict', { root });
  const archiveDir = join(dirname(pending.file), 'done');
  mkdirSync(archiveDir);
  const archive = join(archiveDir, basename(pending.file));
  writeFileSync(archive, 'Prior archived message');
  const pendingBytes = readFileSync(pending.file);
  assert.throws(() => markDone('claude', pending.id, { root }), /Archiv.*schon/);
  assert.equal(readFileSync(archive, 'utf8'), 'Prior archived message');
  assert.deepEqual(readFileSync(pending.file), pendingBytes);
});

test('wait returns an existing message immediately', async t => {
  const root = fixture(t);
  const sent = write('codex', 'TASK', 'Already waiting', { root });
  assert.equal((await wait('codex', { root, timeout: 0 }))[0].id, sent.id);
});

test('wait wakes within five seconds with configured two-second polling', async t => {
  const root = fixture(t);
  let postedAt;
  const timer = setTimeout(() => {
    postedAt = performance.now();
    write('codex', 'TASK', 'Delayed', { root });
  }, 150);
  t.after(() => clearTimeout(timer));
  assert.equal((await wait('codex', { root, timeout: 5 }))[0].title, 'Delayed');
  assert.ok(performance.now() - postedAt < 5000);
});

test('wait times out or accepts cancellation', async t => {
  const root = fixture(t);
  assert.equal(await wait('codex', { root, timeout: 0.05, poll: 0.1 }), null);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 50);
  t.after(() => clearTimeout(timer));
  assert.equal(await wait('codex', { root, timeout: 5, signal: controller.signal }), null);
});

test('CLI body-file, inbox JSON and done work with spaced and umlaut paths', async t => {
  const root = fixture(t);
  const bodyFile = join(root, 'Nachricht mit Umlaut ä.md');
  writeFileSync(bodyFile, 'Erste Zeile\nZweite Zeile: Hörtest.\n');
  await cliRun(root, ['msg', 'claude', 'BUG', 'Ärger mit Hörtest', '--task', 'T-004', '--priority', 'P1', '--body-file', bodyFile]);
  const [message] = JSON.parse((await cliRun(root, ['inbox', 'claude', '--json'])).stdout);
  assert.equal(message.title, 'Ärger mit Hörtest');
  assert.equal(message.priority, 'P1');
  assert.ok(readFileSync(message.file, 'utf8').includes('Erste Zeile\nZweite Zeile: Hörtest.'));
  await cliRun(root, ['done', 'claude', message.id]);
  assert.deepEqual(JSON.parse((await cliRun(root, ['inbox', 'claude', '--json'])).stdout), []);
});

test('CLI wait exits 2 on timeout, 0 on arrivals and 1 on invalid input', async t => {
  const root = fixture(t);
  await assert.rejects(cliRun(root, ['wait', 'codex', '--timeout', '0.05']), error => error.code === 2);
  await assert.rejects(cliRun(root, ['wait', 'codex', '--timeout', 'NaN']), error => error.code === 1);
  const pending = cliRun(root, ['wait', 'codex', '--timeout', '5']);
  const timer = setTimeout(() => write('codex', 'TASK', 'CLI wake-up', { root }), 150);
  t.after(() => clearTimeout(timer));
  assert.match((await pending).stdout, /CLI wake-up/);
});
