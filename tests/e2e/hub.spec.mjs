import { test, expect, _electron } from '@playwright/test';
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, readFileSync, existsSync, realpathSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname, basename } from 'node:path';

test.skip(process.platform !== 'win32' || !process.env.OKTOBER_TEST_EXE, 'Installed Windows app probe');
test.setTimeout(45000);
test('approved hub launchers select a project and preserve the missing-app fallback', async () => {
  const base = realpathSync(tmpdir()), owned = mkdtempSync(join(base, 'oktober-hub-e2e-'));
  const fixture = join(owned, 'Projekt ä & mit Leerzeichen'), profile = join(owned, 'profile'), appData = join(owned, 'appdata');
  mkdirSync(join(fixture, '.oktober', 'bin', 'launch'), { recursive: true }); mkdirSync(profile); mkdirSync(join(appData, 'Oktober'), { recursive: true });
  writeFileSync(join(fixture, 'oktober.config.json'), JSON.stringify({ name: 'Hub-Startprüfung', slug: 'hub-start', role: 'project' }));
  writeFileSync(join(appData, 'Oktober', 'exe-path.txt'), process.env.OKTOBER_TEST_EXE);
  const hub = 'C:/Users/HFL/Desktop/oktober';
  for (const name of ['start.bat', 'neues-projekt.bat', '.oktober/bin/launch/find-app.bat']) copyFileSync(join(hub, name), join(fixture, name));
  for (const name of ['start-terminal', 'neues-projekt-terminal']) writeFileSync(join(fixture, `${name}.bat`), `@echo off\r\necho ${name}>"%~dp0${name}.proof"\r\nexit /b 0\r\n`);
  const env = { ...process.env, APPDATA: appData, OKTOBER_USER_DATA: profile }; delete env.OKTOBER_MOCK;
  // Like an Explorer double-click: agent shells set NoDefaultCurrentDirectoryInExePath,
  // which stops cmd from finding the bare "start.bat" in the project folder.
  for (const key of Object.keys(env)) if (key.toLowerCase() === 'nodefaultcurrentdirectoryinexepath') delete env[key];
  let app;
  try {
    console.log('hub probe: launch');
    app = await _electron.launch({ executablePath: process.env.OKTOBER_TEST_EXE, args: [], env, timeout: 30000 });
    await app.evaluate(({ app, dialog }) => {
      app.on('second-instance', (_event, argv) => { globalThis.hubLaunchArgv = argv; });
      dialog.showErrorBox = (title, message) => { globalThis.hubLaunchError = `${title}: ${message}`; };
      dialog.showMessageBox = async () => ({ response: 0 });
    });
    console.log('hub probe: first window');
    const page = await app.firstWindow();
    await expect(page.getByRole('dialog', { name: 'Projekte', exact: true })).toBeVisible();
    await page.evaluate(() => window.oktober.settings.set({ autoStartAgents: false }));
    await page.getByRole('button', { name: 'Dialog schließen' }).click();
    console.log('hub probe: launch start.bat');
    const cmd = join(process.env.SystemRoot || 'C:/Windows', 'System32', 'cmd.exe');
    const launch = (name, vars = env) => execFileSync(cmd, ['/d', '/c', name], { cwd: fixture, env: vars, windowsHide: true, stdio: 'ignore', timeout: 10000 });
    launch('start.bat');
    console.log('hub probe error:', await app.evaluate(() => globalThis.hubLaunchError || null));
    console.log('hub probe: await project');
    await expect(page.locator('.breadcrumb')).toContainText('Hub-Startprüfung');
    expect((await page.evaluate(() => window.oktober.sessions.list())).every(session => session.pid === null)).toBe(true);
    launch('neues-projekt.bat');
    console.log('hub probe: fallback');
    await expect(page.locator('.breadcrumb')).toContainText('Hub-Startprüfung');
    writeFileSync(join(appData, 'Oktober', 'exe-path.txt'), join(owned, 'missing.exe'));
    const absent = { ...env, LOCALAPPDATA: join(owned, 'missing-install') };
    launch('start.bat', absent); launch('neues-projekt.bat', absent);
    expect(readFileSync(join(fixture, 'start-terminal.proof'), 'utf8').trim()).toBe('start-terminal');
    expect(readFileSync(join(fixture, 'neues-projekt-terminal.proof'), 'utf8').trim()).toBe('neues-projekt-terminal');
    expect(existsSync(join(hub, 'start-terminal.bat'))).toBe(true);
  } finally {
    console.log('hub probe: close');
    if (app) console.log('hub probe state:', await app.evaluate(() => ({ error: globalThis.hubLaunchError, argv: globalThis.hubLaunchArgv })));
    if (app) await app.close();
    const absolute = realpathSync(owned);
    expect(dirname(absolute).toLowerCase()).toBe(base.toLowerCase()); expect(basename(absolute)).toMatch(/^oktober-hub-e2e-/);
    rmSync(absolute, { recursive: true, force: true });
  }
});
