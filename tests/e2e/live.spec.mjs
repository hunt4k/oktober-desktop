import electron from 'electron';
import { test, expect, _electron } from '@playwright/test';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, copyFileSync, realpathSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename, delimiter } from 'node:path';

test.setTimeout(90000);
test.skip(process.platform !== 'win32', 'Windows ConPTY integration');
const buffer = (page, agent) => page.evaluate(id => window.oktober.sessions.buffer(id), agent);
async function recipient(page, name) {
  await page.locator('.recipient-trigger').click();
  await page.getByRole('menuitemradio', { name, exact: true }).click();
  await expect(page.locator('.recipient-trigger')).toHaveAttribute('aria-expanded', 'false');
}
test('isolated real IPC: both shells, routing, terminal, live task and approval', async ({}, testInfo) => {
  const base = realpathSync(tmpdir()), owned = mkdtempSync(join(base, 'oktober-live-e2e-'));
  const project = join(owned, 'Projekt mit Leerzeichen ä &'), bin = join(owned, 'bin'), profile = join(owned, 'profile');
  const taskFile = join(project, '.oktober', 'tasks', 'T-001.md');
  const approvalFile = join(project, '.oktober', 'inbox', 'to-human', '20261009-120000-claude-FREIGABE-test.md');
  let app, page; const errors = [];
  try {
    mkdirSync(bin); mkdirSync(profile); mkdirSync(dirname(taskFile), { recursive: true });
    for (const who of ['human', 'claude', 'codex']) mkdirSync(join(project, '.oktober', 'inbox', `to-${who}`, 'done'), { recursive: true });
    const cmd = join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'cmd.exe');
    copyFileSync(cmd, join(bin, 'claude.exe')); copyFileSync(cmd, join(bin, 'codex.exe'));
    writeFileSync(join(project, 'oktober.config.json'), JSON.stringify({ name: 'Isolierter Probelauf', slug: 'isoliert', autonomy: 'stop-each-task' }));
    writeFileSync(join(project, '.oktober', 'goals.md'), '## G-1 Live-Zustand\nErfolg: Test abgeschlossen\nPriorität: 1\n');
    const task = '---\nid: T-001\ntitle: Live-Testaufgabe\ngoal: G-1\nowner: codex\nlane: test\nstatus: doing\npriority: P2\ndepends_on: []\n---\n## Ziel\nTesten.\n';
    writeFileSync(taskFile, task);
    writeFileSync(approvalFile, '---\nfrom: claude\nto: human\ntype: FREIGABE\npriority: P2\n---\n# E2E-Freigabe\n\nDarf der isolierte Test fortfahren?\n');
    const env = { ...process.env }; const inherited = env.PATH || env.Path || '';
    for (const key of Object.keys(env)) if (key.toLowerCase() === 'path') delete env[key];
    env.PATH = `${bin}${delimiter}${inherited}`; env.OKTOBER_USER_DATA = profile;
    delete env.OKTOBER_MOCK; delete env.OKTOBER_ENTRY;
    app = await _electron.launch({ executablePath: process.env.OKTOBER_TEST_EXE || electron, args: process.env.OKTOBER_TEST_EXE ? ['--project', project] : ['.', '--project', project], env, timeout: 30000 });
    page = await app.firstWindow(); page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize({ width: 1280, height: 800 });
    const start = Date.now();
    // This project is outside projectsPath: --project must discover it through recent.
    await expect(page.locator('.breadcrumb')).toContainText('Isolierter Probelauf');
    await expect(page.locator('[data-testid=status-claude]')).toHaveAttribute('data-state', 'running', { timeout: 15000 });
    await expect(page.locator('[data-testid=status-codex]')).toHaveAttribute('data-state', 'running', { timeout: 15000 });
    expect(Date.now() - start).toBeLessThan(15000);
    const input = page.getByRole('textbox', { name: 'Was soll als Nächstes passieren?', exact: true });
    const token = `OKTOBER_${Date.now()}`;
    await input.fill(`echo BOTH_${token}`); await input.press('Control+Enter');
    await expect(page.locator('.composer-status')).toContainText('Codex: ins Terminal geschrieben');
    await expect.poll(() => buffer(page, 'claude')).toContain(`BOTH_${token}`);
    await expect.poll(() => buffer(page, 'codex')).toContain(`BOTH_${token}`);
    await recipient(page, 'Claude'); await input.fill(`echo SINGLE_${token}`); await input.press('Control+Enter');
    await expect.poll(() => buffer(page, 'claude')).toContain(`SINGLE_${token}`);
    expect(await buffer(page, 'codex')).not.toContain(`SINGLE_${token}`);
    const claude = page.locator('[data-agent=claude]');
    await claude.getByRole('tab', { name: 'Terminal', exact: true }).click();
    await expect(claude.locator('.xterm')).toBeVisible();
    await claude.locator('.xterm-helper-textarea').focus();
    await page.keyboard.type(`echo TERMINAL_${token}`); await page.keyboard.press('Enter');
    await expect.poll(() => buffer(page, 'claude')).toContain(`TERMINAL_${token}`);
    await claude.getByRole('tab', { name: 'Aktivität', exact: true }).click();
    await claude.getByRole('tab', { name: 'Terminal', exact: true }).click();
    await expect(claude.locator('.xterm')).toBeVisible();
    await expect(page.locator('.approval-summary')).toBeEnabled(); await page.locator('.approval-summary').click();
    await page.getByRole('textbox', { name: 'Deine Antwort', exact: true }).fill('Freigegeben für den isolierten Test.');
    await page.getByRole('button', { name: 'Antworten', exact: true }).click();
    await expect.poll(() => readFileSync(approvalFile, 'utf8')).toContain('Antwort: Freigegeben für den isolierten Test.');
    await expect(page.locator('.okt-ap-done')).toContainText('wartet auf Agent');
    await page.locator('.okt-ap-close').click();
    await expect(page.locator('.okt-ap-dialog')).not.toBeVisible();
    const changed = Date.now(); writeFileSync(taskFile, task.replace('status: doing', 'status: done'));
    await expect(page.locator('.progress-track')).toHaveAttribute('aria-valuenow', '1', { timeout: 3000 });
    expect(Date.now() - changed).toBeLessThanOrEqual(3000);
    await page.getByRole('button', { name: /^Aufgaben/ }).click();
    await expect(page.locator('.okt-col[data-status=done] [data-id=T-001]')).toContainText('Live-Testaufgabe');
    await page.getByRole('button', { name: /^Gespräche/ }).click();
    await page.evaluate(() => window.oktober.sessions.stop('codex'));
    await recipient(page, 'Beide'); await input.fill(`echo PARTIAL_${token}`); await input.press('Control+Enter');
    await expect(page.locator('.composer-status')).toContainText('Codex: nicht gesendet');
    await expect(input).toHaveValue(`echo PARTIAL_${token}`);
    await page.screenshot({ path: testInfo.outputPath('live-1280.png') });
    // Scaffold a real new project into the owned temporary folder. Hub is read
    // only as data; providers still resolve to the isolated fake executables.
    const projectsPath = join(owned, 'projects'); mkdirSync(projectsPath);
    await page.evaluate(path => window.oktober.settings.set({ projectsPath: path, autoStartAgents: false }), projectsPath);
    await page.getByRole('button', { name: 'Neues Projekt', exact: true }).click();
    await page.getByRole('textbox', { name: 'Projektname', exact: true }).fill('Prüfung mit Umlauten');
    await page.getByRole('textbox', { name: 'Idee', exact: true }).fill('Eine isolierte Projektanlage prüfen.');
    await page.getByRole('button', { name: 'Projekt erstellen', exact: true }).click();
    await expect(page.getByRole('dialog', { name: 'Projekt wechseln?' })).toBeVisible();
    await page.getByRole('button', { name: 'Wechseln und Agenten stoppen' }).click();
    await expect(page.locator('.breadcrumb')).toContainText('Prüfung mit Umlauten');
    const created = await page.evaluate(() => window.oktober.projects.current());
    expect(created.project.path.startsWith(projectsPath)).toBe(true);
    for (const name of ['oktober.config.json', 'AGENTS.md', 'CLAUDE.md', 'IDEE.md', '.oktober/goals.md']) expect(existsSync(join(created.project.path, name))).toBe(true);
    await expect(page.locator('[data-testid=status-claude]')).toHaveAttribute('data-state', 'stopped');
    expect((await page.evaluate(() => window.oktober.sessions.list())).every(s => s.pid === null)).toBe(true);
    expect(errors).toEqual([]);
  } finally {
    if (page && !page.isClosed()) await page.evaluate(async () => {
      await Promise.allSettled(['claude', 'codex'].map(agent => window.oktober.sessions.stop(agent)));
    }).catch(() => {});
    if (app) await app.close();
    const absolute = realpathSync(owned);
    expect(dirname(absolute).toLowerCase()).toBe(base.toLowerCase()); expect(basename(absolute)).toMatch(/^oktober-live-e2e-/);
    rmSync(absolute, { recursive: true, force: true });
  }
});
