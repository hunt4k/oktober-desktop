// Tests for Claude's core modules: settings, agents, approvals, sessions (OKTOBER.md §3: own code).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createSettingsStore, defaultSettings, mergeSettings } from '../src/core/settings.mjs';
import { buildLaunch, KICKOFF } from '../src/core/agents.mjs';
import { answerApproval } from '../src/core/approvals.mjs';
import { SessionManager } from '../src/core/sessions.mjs';
import { buildActivity, excerpt } from '../src/core/activity.mjs';
import { createController } from '../src/main/controller.mjs';

const tmp = () => mkdtempSync(join(tmpdir(), 'oktober-core-Ü '));
const env = { USERPROFILE: 'C:\\nowhere', PATH: '' };

test('settings: defaults follow D-011 and validation refuses unsupported effort', () => {
  const d = defaultSettings(env);
  assert.deepEqual(d.agents.claude, { model: 'claude-opus-5-5', effort: 'xhigh', subagentModel: 'claude-opus-5-5' });
  assert.deepEqual(d.agents.codex, { model: 'gpt-6.2-astra', effort: 'high', subagentModel: 'gpt-6.2-astra', fullAccess: true });
  assert.equal(mergeSettings(d, { agents: { codex: { model: 'gpt-6.2-sol', effort: 'ultra' } } }).agents.codex.model, 'gpt-6.2-sol');
  assert.throws(() => mergeSettings(d, { agents: { codex: { model: 'gpt-6-luna', effort: 'ultra' } } }), /unterstützt den Aufwand „ultra“ nicht/);
  assert.equal(mergeSettings(d, { agents: { codex: { model: 'gpt-6-luna', effort: 'max' } } }).agents.codex.model, 'gpt-6-luna');
  assert.equal(mergeSettings(d, { agents: { codex: { model: 'future-model', effort: 'ultra' } } }).agents.codex.model, 'future-model');
  assert.throws(() => mergeSettings(d, { agents: { claude: { effort: 'ultra' } } }), /Claude kennt den Aufwand/);
  assert.throws(() => mergeSettings(d, { agents: { claude: { model: 'opus; rm -rf' } } }), /kein gültiger Modellname/);
  assert.throws(() => mergeSettings(d, { hubPath: 'relative\\path' }), /vollständigen Pfad/);
  assert.throws(() => mergeSettings(d, { nope: 1 }), /Unbekannte Einstellung/);
});

test('settings: store persists, dedupes recent and survives a broken file', () => {
  const dir = tmp();
  try {
    const s = createSettingsStore(dir, { env });
    s.touchRecent('C:\\a');
    s.touchRecent('C:\\b');
    s.touchRecent('C:\\a');
    assert.deepEqual(createSettingsStore(dir, { env }).get().recent, ['C:\\a', 'C:\\b']);
    writeFileSync(join(dir, 'settings.json'), '{ kaputt');
    assert.equal(createSettingsStore(dir, { env }).get().agents.claude.model, 'claude-opus-5-5');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('agents: launch specs carry kickoff, model and effort as separate arguments', () => {
  const settings = defaultSettings(env);
  const find = (name) => `C:\\bin\\${name}.exe`;
  const c = buildLaunch('claude', { root: 'C:\\p & q', settings, env, find });
  assert.deepEqual(c.args, ['--model', 'claude-opus-5-5', '--effort', 'xhigh', KICKOFF.claude]);
  assert.equal(c.env.CLAUDE_CODE_SUBAGENT_MODEL, 'claude-opus-5-5');
  assert.equal(c.cwd, 'C:\\p & q');
  const x = buildLaunch('codex', { root: 'C:\\p', settings: mergeSettings(settings, { agents: { codex: { subagentModel: 'gpt-6-astra' } } }), env, find });
  assert.deepEqual(x.args, ['-m', 'gpt-6.2-astra', '-c', 'model_reasoning_effort=high', '--ask-for-approval', 'never', '--sandbox', 'danger-full-access', '-c', 'agents.default_subagent_model=gpt-6-astra', KICKOFF.codex]);
  const asking = buildLaunch('codex', { root: 'C:\p', settings: mergeSettings(settings, { agents: { codex: { fullAccess: false } } }), env, find });
  assert.ok(!asking.args.includes('--ask-for-approval'));
  const missing = buildLaunch('codex', { root: 'C:\\p', settings, env, find: () => null });
  assert.equal(missing.missing, true);
  assert.match(missing.error, /einrichten\.bat/);
  if (process.platform === 'win32') {
    assert.equal(buildLaunch('codex', { root: 'C:\\p', settings, env, find: () => 'C:\\bin\\codex.cmd' }).missing, true);
  }
});

test('approvals: append once, refuse duplicates, archived and foreign ids', () => {
  const root = tmp();
  try {
    const box = join(root, '.oktober', 'inbox', 'to-human');
    mkdirSync(join(box, 'done'), { recursive: true });
    const id = '20261009-120000-codex-FREIGABE-darf-ich';
    writeFileSync(join(box, `${id}.md`), '---\nfrom: codex\nto: human\ntype: FREIGABE\npriority: P1\n---\n# Darf ich?\n\nText');
    const a = answerApproval(root, id, '  Ja,\r\n gern ');
    assert.equal(a.answer, 'Ja, gern');
    assert.match(readFileSync(join(box, `${id}.md`), 'utf8'), /\n\nAntwort: Ja, gern\n$/);
    assert.throws(() => answerApproval(root, id, 'nochmal'), /schon beantwortet/);
    assert.throws(() => answerApproval(root, '..\\..\\x', 'a'), /gibt es nicht/);
    assert.throws(() => answerApproval(root, id, '   '), /leer/);
    renameSync(join(box, `${id}.md`), join(box, 'done', `${id}.md`));
    assert.throws(() => answerApproval(root, id, 'a'), /archiviert/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

class FakePty extends EventEmitter {
  constructor() {
    super();
    this.pid = 1000 + Math.floor(Math.random() * 1000);
    this.written = [];
  }
  onData(cb) { this.on('data', cb); }
  onExit(cb) { this.on('exit', cb); }
  write(d) { this.written.push(d); }
  resize(c, r) { this.size = [c, r]; }
  kill() { this.emit('exit', { exitCode: 1 }); }
}

test('sessions: starting → running on first output, tree kill on stop, no double start', async () => {
  const ptys = [];
  const killed = [];
  const m = new SessionManager({
    spawn: () => { const p = new FakePty(); ptys.push(p); return p; },
    kill: async (pid) => { killed.push(pid); ptys.find((p) => p.pid === pid)?.emit('exit', { exitCode: 1 }); return true; },
  });
  try {
    const launch = { agent: 'claude', file: 'x.exe', args: [], env: {}, cwd: 'C:\\', model: 'opus', effort: 'max' };
    assert.equal(m.start(launch).state, 'starting');
    assert.throws(() => m.start(launch), /läuft bereits/);
    ptys[0].emit('data', 'hallo');
    assert.equal(m.get('claude').state, 'running');
    assert.equal(m.get('claude').busy, true);
    m.write('claude', 'x');
    assert.deepEqual(ptys[0].written, ['x']);
    assert.throws(() => m.resize('claude', 5, 5), /Ungültige Terminalgröße/);
    await m.stop('claude');
    assert.deepEqual(killed, [ptys[0].pid]);
    assert.equal(m.get('claude').state, 'stopped');
    assert.equal(m.get('claude').error, null);
    assert.throws(() => m.write('claude', 'x'), /läuft nicht/);
    assert.equal(m.buffer('claude'), 'hallo');
    m.start(launch);
    ptys[1].emit('exit', { exitCode: 2 });
    assert.equal(m.get('claude').state, 'exited');
    assert.match(m.get('claude').error, /Code 2/);
    assert.equal(m.start({ ...launch, agent: 'codex', missing: true, error: 'fehlt' }).state, 'missing');
  } finally {
    m.dispose();
  }
});

test('activity: TASK becomes handoff + incoming, STATUS stays with the sender, owner lines keep delivery', () => {
  const msg = (o) => ({ id: o.id, box: o.to, archived: true, from: o.from, to: o.to, type: o.type, task: '', created: o.at, title: o.title, body: o.body || '' });
  const out = buildActivity({
    tasks: [],
    messages: [
      msg({ id: '1', from: 'claude', to: 'codex', type: 'TASK', at: '2026-10-09T10:25:00+02:00', title: 'Setze die Designrichtung um' }),
      msg({ id: '2', from: 'codex', to: 'claude', type: 'STATUS', at: '2026-10-09T10:26:00+02:00', title: 'Ich gestalte' }),
    ],
    ownerLines: [{ id: 'o', at: '2026-10-09T10:24:00+02:00', agent: 'claude', text: 'Gestalte Oktober', delivery: 'failed', error: 'läuft nicht' }],
    currentGoal: null,
  });
  assert.deepEqual(out.claude.map((a) => a.kind), ['owner', 'handoff']);
  assert.equal(out.claude[0].delivery, 'failed');
  assert.equal(out.claude[1].title, 'Auftrag an Codex übergeben');
  assert.deepEqual(out.codex.map((a) => a.kind), ['incoming', 'said']);
  assert.equal(excerpt('# Titel\n\nErster **Absatz**\nzweite Zeile\n\nZweiter'), 'Erster Absatz zweite Zeile');
});

test('controller serializes overlapping project switches and shutdown prevents late starts', async () => {
  const owned = tmp(), ptys = [];
  const roots = ['A', 'B', 'C'].map(name => join(owned, name));
  for (const root of roots) {
    mkdirSync(join(root, '.oktober'), { recursive: true });
    writeFileSync(join(root, 'oktober.config.json'), JSON.stringify({ name: root, slug: 'probe' }));
  }
  const controller = createController({ userDataDir: join(owned, 'profile'), env, find: name => `C:\\bin\\${name}.exe`,
    spawn: (_file, _args, options) => { const pty = new FakePty(); pty.cwd = options.cwd; ptys.push(pty); return pty; } });
  controller.sessions.kill = async pid => { await new Promise(resolve => setTimeout(resolve, 5)); ptys.find(pty => pty.pid === pid)?.kill(); return true; };
  try {
    await controller.openProject(roots[0]);
    await Promise.all([controller.openProject(roots[1]), controller.openProject(roots[2])]);
    assert.equal(controller.currentRoot(), roots[2]);
    assert.equal(ptys.length, 6);
    assert.ok(ptys.slice(-2).every(pty => pty.cwd === roots[2]));
    const opening = controller.openProject(roots[0]);
    await new Promise(resolve => setImmediate(resolve));
    const ending = controller.shutdown();
    await assert.rejects(opening, /wird beendet/);
    await ending;
    assert.equal(ptys.length, 6);
    assert.ok(controller.sessions.list().every(session => session.pid === null));
    await assert.rejects(controller.openProject(roots[0]), /wird beendet/);
  } finally {
    await controller.shutdown(); rmSync(owned, { recursive: true, force: true });
  }
});
