/**
 * Oktober Desktop - main process entry.
 *
 * Owns the app lifecycle and the one frameless window. Every file and process
 * access lives in the main process (src/core/); the renderer (ui/) is
 * sandboxed and only sees `window.oktober` from preload.cjs.
 */
import { app, BrowserWindow, dialog, net, protocol, session } from 'electron';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolveServedPath } from '../core/serve.mjs';
import { CONTRACT_VERSION } from '../core/state.mjs';
import { createController } from './controller.mjs';
import { registerIpc } from './ipc.mjs';

const require = createRequire(import.meta.url);

const HERE = dirname(fileURLToPath(import.meta.url));
export const APP_ROOT = join(HERE, '..', '..');

const BACKGROUND = '#070707';

// Tests and a second profile can point the app at another settings folder.
if (process.env.OKTOBER_USER_DATA) app.setPath('userData', process.env.OKTOBER_USER_DATA);

function vendoredVersion() {
  try {
    const v = JSON.parse(readFileSync(join(HERE, '..', 'vendor', 'oktober-lib', 'VERSION.json'), 'utf8'));
    return `hub ${v.commit ?? 'unbekannt'}`;
  } catch {
    return 'unbekannt';
  }
}

// The renderer is served from oktober://app/<path> so the CSP below applies
// (file:// pages get no response headers). Served folders: src/core/serve.mjs.
const SCHEME = 'oktober';
// OKTOBER_ENTRY=ui/dev/<page>.html loads a dev preview page instead (must be below ui/dev/).
const DEV_ENTRY = /^ui\/dev\/[\w-]+\.html$/.test(process.env.OKTOBER_ENTRY || '') ? process.env.OKTOBER_ENTRY : null;
const UI_ENTRY = DEV_ENTRY || (existsSync(join(APP_ROOT, 'ui', 'index.html')) ? 'ui/index.html' : 'src/main/static/placeholder.html');

protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

// The renderer only loads local files; nothing may reach the network.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ');

let mainWindow = null;
let controller = null;
let quitting = false;
let pendingProject = null;

const send = (channel, ...args) => {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send(channel, ...args);
};

/** Ask before ending running agents; then stop their process trees and quit. */
async function confirmAndQuit(event) {
  if (quitting) return;
  const running = controller?.sessions.running() ?? [];
  event?.preventDefault();
  if (running.length) {
    const names = running.map((a) => (a === 'claude' ? 'Claude' : 'Codex')).join(' und ');
    const { response } = await dialog.showMessageBox(mainWindow, {
      type: 'question',
      buttons: ['Beenden', 'Abbrechen'],
      defaultId: 1,
      cancelId: 1,
      title: 'Oktober beenden',
      message: `${names} ${running.length > 1 ? 'arbeiten' : 'arbeitet'} noch.`,
      detail: 'Beim Beenden werden die Agenten gestoppt. Ihr Stand bleibt in .oktober/ erhalten.',
    });
    if (response !== 0) return;
  }
  quitting = true;
  await controller?.shutdown();
  app.exit(0);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 700,
    frame: false,
    show: false,
    backgroundColor: BACKGROUND,
    title: 'Oktober',
    webPreferences: {
      preload: join(HERE, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      spellcheck: false,
    },
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('close', (event) => {
    if (!quitting) confirmAndQuit(event);
  });
  mainWindow.on('maximize', () => send('window:maximized', true));
  mainWindow.on('unmaximize', () => send('window:maximized', false));
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // No in-app navigation and no popups; links are opened by the main process.
  mainWindow.webContents.on('will-navigate', (event) => event.preventDefault());
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  // OKTOBER_MOCK=1 renders against ui/mock-api.mjs (screenshots, UI work without agents).
  mainWindow.loadURL(`${SCHEME}://app/${UI_ENTRY}${process.env.OKTOBER_MOCK ? '?mock' : ''}`);
  return mainWindow;
}

function serveApp(request) {
  const file = resolveServedPath(request.url, APP_ROOT);
  if (!file || !existsSync(file)) return new Response('Not found', { status: 404 });
  return net.fetch(pathToFileURL(file).toString()).then((res) => {
    const headers = new Headers(res.headers);
    headers.set('Content-Security-Policy', CSP);
    headers.set('X-Content-Type-Options', 'nosniff');
    return new Response(res.body, { status: res.status, headers });
  });
}

/** `Oktober.exe --project "<folder>"` (used by the hub's start.bat): the folder to open, or null. */
export function projectArg(argv) {
  const i = argv.indexOf('--project');
  // Electron can insert its own --*-schemes switches between a switch and
  // its value when forwarding a Windows second-instance command line.
  const value = argv.find((a) => a.startsWith('--project='))?.slice('--project='.length)
    ?? (i >= 0 ? argv.slice(i + 1).find(a => !a.startsWith('--')) : null);
  return value ? value.replace(/[\\/]+$/, '') : null;
}

export function getMainWindow() {
  return mainWindow;
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', (_event, argv) => {
    const project = projectArg(argv);
    if (!mainWindow || !controller) { if (project) pendingProject = project; return; }
    if (project && controller) {
      // Not an Oktober folder: the current project stays open; the state event updates the window otherwise.
      controller.openProject(project).catch(error => dialog.showErrorBox('Projekt konnte nicht geöffnet werden', error.message));
    }
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    protocol.handle(SCHEME, serveApp);
    session.defaultSession.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
    controller = createController({
      userDataDir: app.getPath('userData'),
      spawn: require('node-pty').spawn,
      emit: send,
      supported: vendoredVersion(),
    });
    registerIpc({ getWindow: getMainWindow, controller, contract: CONTRACT_VERSION });
    // The hub's start.bat finds the installed app through this file (any install folder).
    if (app.isPackaged) {
      try {
        writeFileSync(join(app.getPath('userData'), 'exe-path.txt'), app.getPath('exe'));
      } catch {
        // start.bat falls back to the default install folder
      }
    }
    // The renderer opens the most recent project on start; --project puts that folder first.
    const project = pendingProject || projectArg(process.argv);
    if (project) {
      try {
        controller.settings.touchRecent(resolve(project));
      } catch {
        // invalid path: the app starts with the project picker
      }
    }
    createWindow();
  });

  app.on('before-quit', (event) => {
    if (!quitting) confirmAndQuit(event);
  });
  app.on('window-all-closed', () => app.quit());
  // Safety net for hard exits (crash, app.exit, installer update): no agent tree may outlive the app.
  process.on('exit', () => controller?.sessions.killAllSync());
}
