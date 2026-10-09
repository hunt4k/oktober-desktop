import { test, expect, _electron } from '@playwright/test';
import { mkdtempSync, mkdirSync, writeFileSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename } from 'node:path';

test.skip(process.platform !== 'win32' || !process.env.OKTOBER_TEST_EXE, 'Installed Windows tool check');
test('a real PATH without provider tools shows the German setup hint', async () => {
  const base = realpathSync(tmpdir()), owned = mkdtempSync(join(base, 'oktober-tools-e2e-')), profile = join(owned, 'profile');
  mkdirSync(profile);
  writeFileSync(join(profile, 'settings.json'), JSON.stringify({ hubPath: 'C:/Users/HFL/Desktop/oktober', projectsPath: owned, autoStartAgents: false, recent: [] }));
  const env = { ...process.env, OKTOBER_USER_DATA: profile, USERPROFILE: owned, LOCALAPPDATA: owned, APPDATA: owned };
  for (const key of Object.keys(env)) if (key.toLowerCase() === 'path') delete env[key];
  env.PATH = join(process.env.SystemRoot || 'C:/Windows', 'System32'); delete env.OKTOBER_MOCK;
  let app;
  try {
    app = await _electron.launch({ executablePath: process.env.OKTOBER_TEST_EXE, args: [], env, timeout: 30000 });
    const page = await app.firstWindow();
    await expect(page.locator('.error-banner')).toContainText('codex');
    await expect(page.locator('.error-banner')).toContainText('einrichten.bat');
    const check = await page.evaluate(() => window.oktober.tools.check());
    expect(check.tools.find(tool => tool.name === 'codex').found).toBe(false);
  } finally {
    if (app) await app.close();
    const absolute = realpathSync(owned);
    expect(dirname(absolute).toLowerCase()).toBe(base.toLowerCase()); expect(basename(absolute)).toMatch(/^oktober-tools-e2e-/);
    rmSync(absolute, { recursive: true, force: true });
  }
});
