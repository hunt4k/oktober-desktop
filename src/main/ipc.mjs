/**
 * IPC handlers: the only door between the renderer and the main process.
 * Channel names and payload shapes are specified in src/contract.md.
 * Every handler validates its input; the renderer is treated as untrusted
 * because it displays text written by agents.
 */
import { ipcMain } from 'electron';

const WINDOW_ACTIONS = new Set(['minimize', 'toggleMaximize', 'close']);

export function registerIpc({ getWindow }) {
  ipcMain.handle('app:info', () => ({
    version: process.env.npm_package_version || null,
    platform: process.platform,
  }));

  ipcMain.handle('window:action', (_event, action) => {
    if (!WINDOW_ACTIONS.has(action)) throw new Error(`Unknown window action: ${action}`);
    const win = getWindow();
    if (!win) return false;
    if (action === 'minimize') win.minimize();
    else if (action === 'toggleMaximize') win.isMaximized() ? win.unmaximize() : win.maximize();
    else win.close();
    return true;
  });
}
