import electron from 'electron';
import { test as base, expect, _electron } from '@playwright/test';
import { mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, basename } from 'node:path';

const test = base.extend({
  ui: async ({}, use, testInfo) => {
    const base = realpathSync(tmpdir());
    const userData = mkdtempSync(join(base, 'oktober-ui-'));
    const app = await _electron.launch({ executablePath: process.env.OKTOBER_TEST_EXE || electron, args: process.env.OKTOBER_TEST_EXE ? [] : ['.'],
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
      await app.close();
      const absolute = realpathSync(userData);
      expect(dirname(absolute).toLowerCase()).toBe(base.toLowerCase()); expect(basename(absolute)).toMatch(/^oktober-ui-/);
      rmSync(absolute, { recursive: true, force: true }); expect(errors).toEqual([]);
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
  await expect(page.locator('[data-agent="claude"] .agent-icon')).toHaveAttribute('src', /assets\/agents\/claude\.svg$/);
  await expect(page.locator('[data-agent="codex"] .agent-icon')).toHaveAttribute('src', /assets\/agents\/codex\.png$/);
  await expect.poll(() => page.locator('.agent-avatar img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0))).toBe(true);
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
  await trigger.click(); await input(page).click();
  await expect(menu).toBeHidden(); await expect(input(page)).toBeFocused();
  await trigger.click(); await trigger.click(); await trigger.click();
  await expect(menu).toBeVisible(); await page.keyboard.press('Escape'); await expect(menu).toBeHidden();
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
test('approval text is escaped, saved once and remains answered until archived', async ({ ui }) => {
  await ui.open('unsafe'); await ui.page.locator('.approval-summary').click();
  await expect(ui.page.locator('.okt-ap-text')).toContainText('<img src=x onerror=alert(1)>');
  await expect(ui.page.locator('.okt-ap-text img, .okt-ap-text script')).toHaveCount(0);
  await expect(ui.page.locator('.okt-ap-text a[href^="javascript:"]')).toHaveCount(0);
  await ui.page.getByRole('textbox', { name: 'Deine Antwort', exact: true }).fill('Freigegeben.');
  await ui.page.getByRole('button', { name: 'Antworten', exact: true }).click();
  await expect(ui.page.locator('.okt-ap-done')).toContainText('Freigegeben.');
  await expect(ui.page.getByRole('textbox', { name: 'Deine Antwort', exact: true })).toHaveCount(0);
  await ui.page.keyboard.press('Escape'); await expect(ui.page.locator('.okt-ap-dialog')).not.toBeVisible();
});
test('project creation from startup and model validation preserve the draft', async ({ ui }) => {
  await ui.open('no-project'); const page = ui.page;
  await expect(page.getByRole('dialog', { name: 'Projekte', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Oktober · Hub/ })).toBeVisible();
  await page.getByRole('textbox', { name: 'Projektname', exact: true }).fill('Prüfung Team');
  await page.getByRole('textbox', { name: 'Idee', exact: true }).fill('Ein gemeinsamer Probelauf.');
  await page.getByRole('button', { name: 'Projekt erstellen', exact: true }).click();
  await expect(page.locator('.breadcrumb')).toContainText('Prüfung Team');
  await page.getByRole('button', { name: 'Einstellungen', exact: true }).click();
  await page.getByRole('combobox', { name: 'Modell', exact: true }).nth(1).fill('gpt-6-luna');
  await page.getByRole('button', { name: 'Speichern', exact: true }).click();
  await expect(page.locator('.settings-view')).toContainText('unterstützt den Aufwand „ultra“ nicht');
  await expect(page.locator('#codex-model')).toHaveValue('gpt-6-luna');
  await page.locator('#codex-effort').selectOption('max');
  await page.getByRole('button', { name: 'Speichern', exact: true }).click();
  await expect(page.locator('.success-message')).toContainText('Gespeichert');
});
test('reduced motion keeps popover end state and removes spatial motion', async ({ ui }, testInfo) => {
  await ui.page.emulateMedia({ reducedMotion: 'reduce' }); await ui.open('preview');
  await ui.page.locator('.recipient-trigger').click();
  await expect(ui.page.getByRole('menu', { name: 'Empfänger auswählen' })).toBeVisible();
  const transforms = await ui.page.evaluate(() => document.getAnimations().flatMap(animation => animation.effect?.getKeyframes() || []).filter(frame => frame.transform && frame.transform !== 'none'));
  expect(transforms).toEqual([]);
  await ui.page.screenshot({ path: testInfo.outputPath('preview-popover-reduced.png') });
  await ui.page.keyboard.press('Escape'); await expect(ui.page.getByRole('menu', { name: 'Empfänger auswählen' })).toBeHidden();
});
test('tool errors persist after updates and project switch asks before stopping sessions', async ({ ui }) => {
  await ui.open('missing-tools'); const page = ui.page;
  await expect(page.locator('.error-banner')).toContainText('codex');
  await input(page).fill('Prüfe den Stand.'); await input(page).press('Control+Enter');
  await expect(page.locator('.composer-status')).toContainText('Codex: nicht gesendet');
  await expect(page.locator('.error-banner')).toContainText('einrichten.bat');
  await ui.open(); await page.locator('.project-switcher').click();
  const project = page.locator('.project-card').filter({ has: page.getByText('Probelauf', { exact: true }) });
  await project.click(); await expect(page.getByRole('dialog', { name: 'Projekt wechseln?' })).toBeVisible();
  await page.getByRole('button', { name: 'Abbrechen', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Projekte', exact: true })).toContainText('abgebrochen');
  await expect(page.locator('.breadcrumb')).toContainText('Oktober Desktop');
  await project.click(); await page.getByRole('button', { name: 'Wechseln und Agenten stoppen' }).click();
  await expect(page.locator('.breadcrumb')).toContainText('Probelauf');
});
test('feed stays at the reader position when new messages arrive', async ({ ui }) => {
  await ui.open('long-feed'); const page = ui.page, feed = page.locator('[data-agent=claude] .activity-feed');
  await feed.hover(); await page.mouse.wheel(0, -30000);
  await expect.poll(() => feed.evaluate(node => node.scrollTop)).toBeLessThan(60);
  const before = await feed.evaluate(node => node.scrollTop);
  await input(page).fill('Neuer Bericht am Ende des Verlaufs'); await input(page).press('Control+Enter');
  await expect(feed).toContainText('Neuer Bericht am Ende des Verlaufs');
  expect(await feed.evaluate(node => node.scrollTop)).toBeLessThanOrEqual(before + 12);
});
test('capture reference states 1s, 8s and 16s', async ({ ui }, testInfo) => {
  await ui.open();
  await ui.page.screenshot({ path: testInfo.outputPath('reference-1s-1920.png'), animations: 'disabled' });
  await ui.page.locator('.recipient-trigger').click();
  await ui.page.screenshot({ path: testInfo.outputPath('reference-8s-1920.png'), animations: 'disabled' });
  await ui.open('preview');
  await expect(ui.page.locator('[data-testid=review-card]')).toBeVisible();
  await ui.page.screenshot({ path: testInfo.outputPath('reference-16s-1920.png'), animations: 'disabled' });
  await ui.page.locator('[data-testid=review-card]').getByRole('button', { name: 'Vorschau öffnen' }).click();
  await expect(ui.page.locator('.okt-ap-dialog')).toBeVisible();
});
test('first-start hints lead to the terminal and stopped terminals reject typing', async ({ ui }) => {
  await ui.open('trust-prompt');
  const panel = ui.page.locator('[data-agent=claude]');
  await expect(panel.locator('.startup-hint')).toContainText('Yes, I trust this folder');
  await panel.getByRole('button', { name: 'Zum Terminal', exact: true }).click();
  await expect(panel.locator('.terminal-host')).toBeVisible();
  await expect(panel.locator('.startup-hint')).toBeHidden();
  await ui.open('early-exit');
  await expect(panel.locator('.startup-hint')).toContainText('gleich wieder beendet');
  await panel.getByRole('button', { name: 'Neustarten', exact: true }).click();
  await expect(ui.page.getByTestId('status-claude')).toHaveAttribute('data-state', 'running');
  await ui.open('stopped');
  const codex = ui.page.locator('[data-agent=codex]');
  await codex.getByRole('tab', { name: 'Terminal', exact: true }).click();
  await codex.locator('.xterm-helper-textarea').focus();
  await ui.page.keyboard.type('gesperrt');
  await expect(codex.locator('.terminal-hint')).toContainText('keine Eingaben');
});
test('terminal restores a new PID even when the start timestamp is unchanged', async ({ ui }) => {
  await ui.open();
  const data = await ui.page.evaluate(async () => {
    const { createTerminalView } = await import('./components/terminal-view.mjs');
    const host = document.createElement('div'); document.body.append(host);
    let snapshots = 0;
    const api = { sessions: { onData: () => () => {}, write: async () => {}, resize: async () => {},
      snapshot: async () => ({ data: `Session ${++snapshots}`, cursor: 9, startedAt: '2026-10-09T16:00:00+02:00' }) } };
    const terminal = createTerminalView('codex', api); terminal.attach(host);
    const state = pid => ({ project: { path: 'C:\\test' }, protocol: { compatible: true },
      sessions: [{ agent: 'codex', state: 'running', startedAt: '2026-10-09T16:00:00+02:00', pid }] });
    terminal.update(state(100)); await new Promise(resolve => requestAnimationFrame(resolve));
    const before = snapshots; terminal.update(state(101));
    await new Promise(resolve => requestAnimationFrame(resolve));
    const after = snapshots; terminal.dispose(); host.remove(); return { before, after };
  });
  expect(data.after).toBe(data.before + 1);
});
