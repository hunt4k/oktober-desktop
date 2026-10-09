/**
 * Oktober Desktop - main process entry.
 *
 * Owns the app lifecycle and the one frameless window. Every file and process
 * access lives in the main process (src/core/); the renderer (ui/) is
 * sandboxed and only sees `window.oktober` from preload.cjs.
 */
import { app, BrowserWindow, net, protocol, session } from 'electron';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolveServedPath } from '../core/serve.mjs';
import { registerIpc } from './ipc.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const APP_ROOT = join(HERE, '..', '..');

const BACKGROUND = '#0b0b0c';

// The renderer is served from oktober://app/<path> so the CSP below applies
// (file:// pages get no response headers). Served folders: src/core/serve.mjs.
const SCHEME = 'oktober';
const UI_ENTRY = existsSync(join(APP_ROOT, 'ui', 'index.html')) ? 'ui/index.html' : 'src/main/static/placeholder.html';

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
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // No in-app navigation and no popups; links are opened by the main process.
  mainWindow.webContents.on('will-navigate', (event) => event.preventDefault());
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));

  mainWindow.loadURL(`${SCHEME}://app/${UI_ENTRY}`);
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

export function getMainWindow() {
  return mainWindow;
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    protocol.handle(SCHEME, serveApp);
    session.defaultSession.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
    registerIpc({ getWindow: getMainWindow });
    createWindow();
  });

  app.on('window-all-closed', () => app.quit());
}
