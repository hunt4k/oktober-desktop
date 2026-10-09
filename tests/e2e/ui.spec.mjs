import electron from 'electron';
import { test as base, expect, _electron } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const test = base.extend({
  ui: async ({}, use, testInfo) => {
    const userData = mkdtempSync(join(tmpdir(), 'oktober-ui-'));
    const app = await _electron.launch({ executablePath: electron, args: ['.'],
      env: { ...process.env, OKTOBER_MOCK: '1', OKTOBER_USER_DATA: userData }, timeout: 30000 });
    const errors = [];
    try {
      const page = await app.firstWindow();
      page.on('pageerror', error => errors.push(error.message));
      await page.setViewportSize({ width: 1920, height: 1080 });
      await use({ app, page, async open(scenario = 'default') {
        await page.goto(`oktober://app/ui/index.html?mock&static&scenario=${scenario}`);
        await expect(page.locator('.workspace-title')).toBeVisible();
      } });
    } finally {
      if (errors.length) await testInfo.attach('renderer-errors', { body: errors.join('\n'), contentType: 'text/plain' });
      await app.close(); expect(errors).toEqual([]);
    }
  },
});
test.describe.configure({ mode: 'serial' });
test.setTimeout(60000);
const input = page => page.getByRole('textbox', { name: 'Was soll als Nächstes passieren?', exact: true });

test('reference shell, local assets and keyboard recipient selection', async ({ ui }, testInfo) => {
  await ui.open(); const page = ui.page;
  await expect(page.locator('.agent-panel')).toHaveCount(2);
  await expect(page.locator('.agent-panel h2').first()).toHaveText('Claude');
  expect(await page.evaluate(() => typeof window.require)).toBe('undefined');
  expect(await page.evaluate(() => document.fonts.check('16px Inter'))).toBe(true);
  const trigger = page.locator('.recipient-trigger');
  await trigger.focus(); await page.keyboard.press('ArrowDown');
  const menu = page.getByRole('menu', { name: 'Empfänger auswählen' });
  await expect(menu).toBeVisible();
  await page.keyboard.press('Home'); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter');
  await expect(trigger).toHaveAccessibleName('Empfänger auswählen: Codex');
  await expect(trigger).toBeFocused();
  await trigger.click(); await page.keyboard.press('Escape'); await expect(menu).toBeHidden();
  await page.screenshot({ path: testInfo.outputPath('shell-1920.png') });
  await page.setViewportSize({ width: 1280, height: 800 });
  const bounds = await page.locator('.composer').boundingBox();
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(800);
  await page.screenshot({ path: testInfo.outputPath('shell-1280.png') });
});
test('composer handles multiline success and partial failure', async ({ ui }) => {
  await ui.open(); await input(ui.page).fill('Erste Zeile'); await input(ui.page).press('Enter');
  await ui.page.keyboard.insertText('Zweite Zeile');
  await expect(input(ui.page)).toHaveValue('Erste Zeile\nZweite Zeile');
  await input(ui.page).press('Control+Enter');
  await expect(ui.page.locator('.composer-status')).toContainText('Codex: ins Terminal geschrieben');
  await expect(input(ui.page)).toHaveValue('');
  await ui.open('partial-send'); await input(ui.page).fill('Entwurf bleibt'); await input(ui.page).press('Control+Enter');
  await expect(ui.page.locator('.composer-status')).toContainText('Codex: nicht gesendet');
  await expect(input(ui.page)).toHaveValue('Entwurf bleibt');
});
test('read errors and incompatible protocol remain usable', async ({ ui }) => {
  await ui.open('read-error'); await expect(ui.page.locator('.error-banner')).toBeVisible();
  await ui.open('unsupported-protocol'); await expect(input(ui.page)).toBeDisabled();
  await expect(ui.page.locator('.error-banner')).toContainText('Protokollversion');
  await ui.page.getByRole('button', { name: /^Aufgaben/ }).click();
  await expect(ui.page.locator('.okt-tasks')).toBeVisible();
});
