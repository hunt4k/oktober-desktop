/**
 * Deterministic screenshots of the owner's Oktober Glass reference states.
 * OKTOBER_TEST_EXE selects a packaged build; otherwise use electron .
 * OKTOBER_SHOTS_DIR selects a shared directory for <state>-<width>.png.
 * Every case owns an independent mock-only application and temporary profile.
 */
import electron from 'electron';
import { test as base, expect, _electron } from '@playwright/test';
import { existsSync, mkdirSync, mkdtempSync, realpathSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const executable = process.env.OKTOBER_TEST_EXE;
const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const captureRoot = process.env.OKTOBER_SHOTS_DIR
  ? resolve(process.env.OKTOBER_SHOTS_DIR) : null;
const viewports = [{ width: 1920, height: 1080 }, { width: 1280, height: 800 }];

const twoFrames = page => page.evaluate(() => new Promise(done =>
  requestAnimationFrame(() => requestAnimationFrame(done))));

async function settleCapture(page) {
  // State actions may add icons or start a different font face loading.
  await page.evaluate(() => document.fonts.ready);
  expect(await page.evaluate(() => [...document.fonts].some(font =>
    font.family.replaceAll('"', '') === 'Inter' && font.style === 'normal'
      && font.status === 'loaded'))).toBe(true);
  await expect.poll(() => page.locator('img').evaluateAll(images =>
    images.every(image => image.complete && image.naturalWidth > 0))).toBe(true);
  // Let finite entrances finish naturally, preserving their settled stacking.
  // Infinite busy dots are paused at their initial state by screenshot().
  await page.evaluate(async () => {
    for (;;) {
      // Completion handlers can cancel an entrance or schedule another phase.
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
      const finite = document.getAnimations().filter(animation =>
        Number.isFinite(animation.effect?.getComputedTiming().endTime)
        && animation.playState === 'running');
      if (!finite.length) return;
      await Promise.allSettled(finite.map(animation => animation.finished));
    }
  });
}

const test = base.extend({
  ui: async ({}, use, testInfo) => {
    if (executable && !existsSync(executable)) {
      throw new Error('OKTOBER_TEST_EXE must point to an existing packaged executable.');
    }
    const tempRoot = realpathSync(tmpdir());
    const profile = mkdtempSync(join(tempRoot, 'oktober-glass-capture-'));
    const errors = [];
    let app;
    try {
      const calibration = ['--disable-gpu', '--disable-gpu-compositing',
        '--force-color-profile=srgb', '--force-device-scale-factor=1',
        '--disable-font-subpixel-positioning', '--disable-lcd-text'];
      app = await _electron.launch({
        executablePath: executable ? resolve(executable) : electron,
        args: executable ? calibration : ['.', ...calibration],
        cwd: repositoryRoot,
        env: { ...process.env, OKTOBER_MOCK: '1', OKTOBER_USER_DATA: profile },
        timeout: 30_000,
      });
      const page = await app.firstWindow();
      page.on('pageerror', error => errors.push(error.message));
      // Freeze Date without freezing animation timers or requestAnimationFrame.
      await page.clock.setFixedTime(new Date('2026-10-09T10:28:00+02:00'));
      await use({ app, page, async open(viewport, state) {
        if (state.reducedMotion) await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.setViewportSize(viewport);
        const scenario = state.scenario || 'default';
        await page.goto(`oktober://app/ui/index.html?mock&static&scenario=${scenario}`);
        await expect(page.locator('.workspace-title')).toBeVisible();
        await expect(page.locator('.mock-label')).toBeVisible();
        await expect(page.locator('.breadcrumb')).toContainText('Oktober Desktop');
        expect(page.viewportSize()).toEqual(viewport);
        expect(await page.evaluate(() => window.devicePixelRatio)).toBe(1);
        expect(await page.evaluate(() => typeof window.require)).toBe('undefined');
      } });
    } finally {
      if (errors.length) {
        await testInfo.attach('renderer-errors', {
          body: errors.join('\n'), contentType: 'text/plain',
        });
      }
      if (app) await app.close();
      // Delete only this fixture's own profile after its application is closed.
      const absolute = realpathSync(profile);
      expect(dirname(absolute).toLowerCase()).toBe(tempRoot.toLowerCase());
      expect(basename(absolute)).toMatch(/^oktober-glass-capture-/);
      rmSync(absolute, { recursive: true, force: true });
      expect(errors).toEqual([]);
    }
  },
});

// Cases are independent; run this capture suite with --workers=1.
test.describe.configure({ mode: 'default' });
test.setTimeout(60_000);

const openPopover = async page => {
  await page.locator('.recipient-trigger').click();
  await expect(page.getByRole('menu', { name: 'Empfänger auswählen' })).toBeVisible();
};

const states = [
  { id: 'conversations', ready: '.agent-grid' },
  { id: 'overview', nav: /^Übersicht/, ready: '.okt-overview' },
  { id: 'recipient-popover', show: openPopover },
  { id: 'approvals-dialog', scenario: 'preview', async show(page) {
    await page.locator('.approval-summary').click();
    await expect(page.locator('.okt-ap-dialog')).toBeVisible();
    await expect(page.locator('.okt-ap-text')).toContainText('Entwurf 04');
  } },
  { id: 'projects-dialog', async show(page) {
    await page.locator('.project-switcher').click();
    await expect(page.getByRole('dialog', { name: 'Projekte', exact: true })).toBeVisible();
    await expect(page.locator('.project-card')).toHaveCount(3);
  } },
  { id: 'search', async show(page) {
    await page.locator('.search-trigger').click();
    const dialog = page.getByRole('dialog', { name: 'Suchen', exact: true });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('searchbox', { name: 'Projekt oder Aufgabe suchen' }).fill('Oktober');
    await expect(dialog.locator('.search-result')).toHaveCount(2);
  } },
  { id: 'tasks', nav: /^Aufgaben/, ready: '.okt-tasks' },
  { id: 'files', nav: /^Dateien/, ready: '.okt-files', async settle(page) {
    await expect(page.locator('.okt-file-viewer')).not.toHaveAttribute('aria-busy', 'true');
    await expect(page.locator('.okt-md')).toContainText('Oktober Desktop');
  } },
  { id: 'settings', nav: 'Einstellungen', ready: '.settings-view', async settle(page) {
    await expect(page.locator('#codex-model')).toHaveValue('gpt-6.1-sol');
  } },
  { id: 'terminal-tab', async show(page) {
    const panel = page.locator('[data-agent="claude"]');
    await panel.getByRole('tab', { name: 'Terminal', exact: true }).click();
    await expect(panel.locator('.terminal-host')).toBeVisible();
    await expect(panel.locator('.xterm-rows')).toContainText('Claude Code');
    // setVisible focuses xterm on a frame; finish that work before blurring it.
    await twoFrames(page);
    await page.locator('.workspace-title').click();
    await expect(panel.locator('.xterm')).not.toHaveClass(/xterm-focus/);
  } },
  { id: 'error-banner', scenario: 'read-error', ready: '.error-banner', async settle(page) {
    await expect(page.locator('.error-banner')).toContainText('Projektdatei');
  } },
  { id: 'empty', scenario: 'empty', ready: '.agent-grid', async settle(page) {
    await expect(page.locator('.empty-feed')).toHaveCount(2);
    await expect(page.locator('.goal-title')).toHaveText('Ein gemeinsamer Plan');
  } },
  { id: 'missing-tools', scenario: 'missing-tools', ready: '.error-banner', async settle(page) {
    await expect(page.locator('.error-banner')).toContainText('codex');
    await expect(page.getByTestId('status-codex')).toHaveAttribute('data-state', 'missing');
  } },
  { id: 'reduced-motion', scenario: 'preview', reducedMotion: true, show: openPopover },
];

for (const viewport of viewports) {
  for (const state of states) {
    test(`glass ${state.id} ${viewport.width}x${viewport.height}`, async ({ ui }, testInfo) => {
      const page = ui.page;
      await ui.open(viewport, state);
      if (state.nav) {
        await page.getByRole('button', { name: state.nav, exact: typeof state.nav === 'string' }).click();
      }
      if (state.show) await state.show(page);
      if (state.ready) await expect(page.locator(state.ready)).toBeVisible();
      if (state.settle) await state.settle(page);
      await settleCapture(page);
      // Retain fractional text geometry for diagnosing a renderer noise floor.
      if (state.id === 'tasks') {
        const layout = await page.locator('.okt-task-meta, .okt-prio').evaluateAll(nodes =>
          nodes.map(node => {
            const style = getComputedStyle(node);
            const range = document.createRange();
            range.selectNodeContents(node);
            return { text: node.textContent, box: node.getBoundingClientRect().toJSON(),
              textBoxes: [...range.getClientRects()].map(box => box.toJSON()),
              font: style.font, opacity: style.opacity, transform: style.transform };
          }));
        await testInfo.attach('task-text-layout', {
          body: JSON.stringify(layout, null, 2), contentType: 'application/json',
        });
      }
      const filename = `${state.id}-${viewport.width}.png`;
      const path = captureRoot ? join(captureRoot, filename) : testInfo.outputPath(filename);
      mkdirSync(dirname(path), { recursive: true });
      await page.screenshot({ path, animations: 'disabled', caret: 'hide', scale: 'css' });
      await testInfo.attach(filename, { path, contentType: 'image/png' });
    });
  }
}
