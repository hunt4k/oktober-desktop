import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, basename, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { renderBoard } from '../.oktober/bin/lib/board.mjs';
import { paths } from '../.oktober/bin/lib/config.mjs';

const now = new Date(2026, 9, 6, 15, 0);
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'oktober-board-'));
  t.after(() => {
    assert.equal(dirname(root), tmpdir());
    assert.ok(basename(root).startsWith('oktober-board-'));
    rmSync(root, { recursive: true, force: true });
  });
  const p = paths(root);
  mkdirSync(p.tasks, { recursive: true });
  mkdirSync(join(p.inbox.human, 'done'), { recursive: true });
  writeFileSync(join(root, 'oktober.config.json'), JSON.stringify({ name: 'Fixture project' }));
  return p;
}
function task(p, number, status, owner = 'codex', minute = '14:40', title = `${status} fixture`) {
  const id = `T-${String(number).padStart(3, '0')}`;
  const file = join(p.tasks, `${id}-fixture.md`);
  writeFileSync(file, `---\nid: ${id}\ntitle: ${title}\nowner: ${owner}\nstatus: ${status}\npriority: P2\n---\n## Log\n- 2026-10-06 ${minute} ${owner}: ${status}\n`);
  return file;
}

test('board shows every status, open counts and unread owner requests without changing sources', async t => {
  const p = fixture(t);
  const statuses = ['doing', 'review', 'todo', 'proposed', 'blocked', 'done'];
  const sourceFiles = statuses.map((status, i) => task(p, i + 1, status, i % 2 ? 'claude' : 'codex'));
  const ownerFile = join(p.inbox.human, '20261006-140000-codex-FRAGE-material.md');
  writeFileSync(ownerFile, '\uFEFF---\r\nfrom: codex\r\ntype: FRAGE\r\npriority: P1\r\ncreated: 2026-10-06T14:00:00+02:00\r\n---\r\n# Markenmaterial\r\n');
  writeFileSync(join(p.inbox.human, 'done/old.md'), '# Archived owner request');
  const snapshots = [...sourceFiles, ownerFile].map(file => [file, readFileSync(file)]);
  await renderBoard(p, { name: 'Board fixture' }, { now });
  const board = readFileSync(p.board, 'utf8');
  for (const heading of ['Wartet auf dich', 'In Arbeit', 'Review', 'Todo', 'Vorgeschlagen', 'Blockiert', 'Erledigt (letzte 10)']) assert.ok(board.includes(`## ${heading}`));
  for (let i = 1; i <= 6; i++) assert.ok(board.includes(`T-${String(i).padStart(3, '0')}`));
  assert.ok(board.includes('FRAGE: [Markenmaterial]'));
  assert.ok(!board.includes('Archived owner request'));
  assert.ok(board.includes('Offen: Claude 2 · Codex 3'));
  snapshots.forEach(([file, bytes]) => assert.deepEqual(readFileSync(file), bytes));
});

test('board keeps latest ten completions and flags only doing tasks older than thirty minutes', async t => {
  const p = fixture(t);
  for (let i = 1; i <= 12; i++) task(p, i, 'done', 'codex', `14:${String(i).padStart(2, '0')}`);
  task(p, 20, 'doing', 'claude', '14:29');
  task(p, 21, 'doing', 'codex', '14:30');
  task(p, 22, 'todo', 'codex', '14:00');
  await renderBoard(p, {}, { now });
  const board = readFileSync(p.board, 'utf8');
  const completed = board.split('## Erledigt (letzte 10)')[1];
  assert.equal((completed.match(/\[T-/g) || []).length, 10);
  assert.ok(completed.indexOf('[T-012]') < completed.indexOf('[T-003]'));
  assert.ok(!completed.includes('[T-001]') && !completed.includes('[T-002]'));
  assert.match(board.split('\n').find(line => line.includes('[T-020]')), /Hinweis: > 30 min/);
  assert.ok(!board.split('\n').find(line => line.includes('[T-021]')).includes('Hinweis:'));
  assert.ok(!board.split('\n').find(line => line.includes('[T-022]')).includes('Hinweis:'));
});

test('board ignores scaffolds, safely escapes titles and reports invalid tasks; CLI writes the fixture board', async t => {
  const p = fixture(t);
  task(p, 1, 'todo', 'codex', '14:40', 'Titel | [Link](url) <script>');
  task(p, 2, 'unsupported');
  writeFileSync(join(p.tasks, '_TEMPLATE.md'), '---\nid: T-999\ntitle: SHOULD NOT APPEAR\nstatus: todo\nowner: claude\n---\n');
  mkdirSync(join(p.tasks, 'nested'));
  writeFileSync(join(p.tasks, 'nested/ignored.md'), 'SHOULD NOT APPEAR');
  await renderBoard(p, {}, { now });
  const board = readFileSync(p.board, 'utf8');
  assert.ok(!board.includes('SHOULD NOT APPEAR'));
  assert.ok(board.includes('Titel \\| \\[Link\\]\\(url\\) &lt;script&gt;'));
  assert.ok(board.includes('## Auffällige Dateien'));
  assert.ok(board.includes('Status fehlt/ist ungültig'));
  const cli = fileURLToPath(new URL('../.oktober/bin/oktober.mjs', import.meta.url));
  writeFileSync(p.board, 'STALE BOARD');
  const output = execFileSync(process.execPath, [cli, 'board'], { cwd: p.root, encoding: 'utf8', windowsHide: true });
  assert.match(output, /Board aktualisiert/);
  assert.ok(readFileSync(p.board, 'utf8').includes('# Board — Fixture project'));
  assert.ok(!readFileSync(p.board, 'utf8').includes('STALE BOARD'));
});
