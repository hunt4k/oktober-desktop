/** Manual installed-app probe. Real providers; all project/profile data is isolated. */
import { _electron } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, writeFileSync, readFileSync, existsSync, cpSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const artifact = resolve('tmp/installed-probe'); mkdirSync(artifact, { recursive: true });
const owned = mkdtempSync(join(tmpdir(), 'oktober-real-probe-'));
const project = join(owned, 'Prüfung mit Leerzeichen ä &');
const profile = join(owned, 'profile');
mkdirSync(profile); mkdirSync(join(project, '.oktober', 'tasks'), { recursive: true });
for (const recipient of ['human', 'claude', 'codex']) mkdirSync(join(project, '.oktober', 'inbox', `to-${recipient}`, 'done'), { recursive: true });
cpSync('.oktober/bin', join(project, '.oktober', 'bin'), { recursive: true });
writeFileSync(join(project, 'oktober.config.json'), JSON.stringify({ name: 'Installierter Probelauf', slug: 'installed-probe', role: 'project', autonomy: 'stop-each-task' }));
writeFileSync(join(project, '.oktober', 'goals.md'), '## G-1 Installation prüfen\nErfolg: Nachrichten quittieren.\nPriorität: 1\n');
for (const [file, agent] of [['CLAUDE.md', 'CLAUDE'], ['AGENTS.md', 'CODEX']]) writeFileSync(join(project, file), `# Installation verification\n\n## Kickoff\nThis is a disposable test project. Do not create or edit files, delegate, or load external project skills. Reply with READY_${agent} immediately and wait for user input. For subsequent messages echo the requested ACK marker exactly. If asked to test wait, run only the specified local command, then output WAIT_DONE_${agent}.\n`);
writeFileSync(join(profile, 'settings.json'), JSON.stringify({ hubPath: 'C:\\Users\\HFL\\Desktop\\oktober', projectsPath: owned, autoStartAgents: !process.env.OKTOBER_PROBE_CODEX_ONLY,
  agents: { claude: { model: 'sonnet', effort: 'low', subagentModel: 'sonnet' }, codex: { model: 'gpt-6.1-sol', effort: 'ultra', subagentModel: '', fullAccess: true } }, recent: [] }));
const exe = process.env.OKTOBER_TEST_EXE || join(process.env.LOCALAPPDATA, 'Programs', 'Oktober', 'Oktober.exe');
const env = { ...process.env, OKTOBER_USER_DATA: profile }; delete env.OKTOBER_MOCK; delete env.OKTOBER_ENTRY;
const app = await _electron.launch({ executablePath: exe, args: ['--project', project], env, timeout: 30000 });
const page = await app.firstWindow(); const errors = [];
page.on('pageerror', error => errors.push(error.message));
await page.setViewportSize({ width: 1440, height: 900 });
await page.waitForFunction(() => document.querySelector('.breadcrumb')?.textContent.includes('Installierter Probelauf'));
if (process.env.OKTOBER_PROBE_CODEX_ONLY) await page.evaluate(() => window.oktober.sessions.start('codex'));
const started = Date.now();
let last = existsSync(join(artifact, 'command.json')) ? readFileSync(join(artifact, 'command.json'), 'utf8') : null;
let closing = false;
writeFileSync(join(artifact, 'location.json'), JSON.stringify({ owned, project, profile, exe }, null, 2));
console.log('Probe started. Commands: tmp/installed-probe/command.json');
try {
  while (!closing && Date.now() - started < 900000) {
    const snap = await page.evaluate(async () => ({ sessions: await window.oktober.sessions.list(),
      buffers: Object.fromEntries(await Promise.all(['claude', 'codex'].map(async agent => [agent, await window.oktober.sessions.buffer(agent)]))) }));
    writeFileSync(join(artifact, 'snapshot.json'), JSON.stringify({ at: new Date().toISOString(), elapsedMs: Date.now() - started, ...snap }, null, 2));
    const commandPath = join(artifact, 'command.json');
    if (existsSync(commandPath)) {
      const input = readFileSync(commandPath, 'utf8');
      if (input !== last) {
        last = input; const command = JSON.parse(input.replace(/^\uFEFF/, ''));
        if (command.action === 'write') await page.evaluate(({ agent, data }) => window.oktober.sessions.write(agent, data), command);
        if (command.action === 'send') console.log('Send:', JSON.stringify(await page.evaluate(({ to, text }) => window.oktober.composer.send({ to, text }), command)));
        if (command.action === 'waitqueue') {
          await page.evaluate(() => window.oktober.composer.send({ to: 'codex', text: 'Run exactly node .oktober/bin/oktober.mjs wait codex --timeout 20 as a shell tool now. After it returns, reply WAIT_DONE_FINAL. Do not change files.' }));
          const requestAt = Date.now(); let waitProcess = '';
          while (!waitProcess && Date.now() - requestAt < 35000) {
            waitProcess = execFileSync('powershell.exe', ['-NoProfile', '-Command', "Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -like '*oktober.mjs*wait*codex*--timeout 20*' } | Select-Object ProcessId,ParentProcessId | ConvertTo-Json -Compress"], { windowsHide: true, encoding: 'utf8', timeout: 5000 }).trim();
            if (!waitProcess) await new Promise(resolve => setTimeout(resolve, 300));
          }
          if (!waitProcess) throw new Error('No actual wait process observed.');
          const queuedAt = Date.now();
          const delivery = await page.evaluate(() => window.oktober.composer.send({ to: 'codex', text: 'Reply exactly ACK_DURING_WAIT_FINAL and nothing else.' }));
          writeFileSync(join(artifact, 'wait-queue.json'), JSON.stringify({ requestAt, queuedAt, waitProcess: JSON.parse(waitProcess), delivery }, null, 2));
        }
        if (command.action === 'screenshot') { await page.locator('[data-agent=claude]').getByRole('tab', { name: 'Terminal', exact: true }).click(); await page.locator('[data-agent=codex]').getByRole('tab', { name: 'Terminal', exact: true }).click(); await page.screenshot({ path: join(artifact, 'real-terminals.png') }); }
        if (command.action === 'close') closing = true;
        console.log('Applied:', command.action, command.id || '');
      }
    }
    await new Promise(resolve => setTimeout(resolve, 500));
  }
} finally {
  const pids = (await page.evaluate(() => window.oktober.sessions.list())).map(session => session.pid).filter(Boolean);
  await page.evaluate(async () => { await Promise.allSettled(['claude', 'codex'].map(agent => window.oktober.sessions.stop(agent))); });
  await app.close();
  writeFileSync(join(artifact, 'ended.json'), JSON.stringify({ at: new Date().toISOString(), owned, pids, errors }, null, 2));
  console.log('Probe stopped:', JSON.stringify({ pids, errors }));
}
