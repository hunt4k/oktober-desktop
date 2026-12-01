/**
 * IPC handlers: the only door between the renderer and the main process.
 * Channel names and payload shapes are specified in src/contract.md.
 * Every handler validates its input; the renderer is treated as untrusted
 * because it displays text written by agents.
 */
import { app, ipcMain, shell } from 'electron';

const WINDOW_ACTIONS = new Set(['minimize', 'toggleMaximize', 'close']);
const AGENT_IDS = new Set(['claude', 'codex']);

const agentArg = (agent) => {
  if (!AGENT_IDS.has(agent)) throw new Error(`Unbekannter Agent „${agent}“.`);
  return agent;
};
const plainObject = (v, what) => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error(`${what} fehlt.`);
  return v;
};

/**
 * Results travel as { ok, value } / { ok: false, error } so the renderer gets
 * the plain German message (a thrown error would arrive with Electron's
 * "Error invoking remote method" prefix). preload.cjs unwraps it.
 */
function handle(channel, fn) {
  ipcMain.handle(channel, async (event, ...args) => {
    try {
      if (!event.senderFrame?.url?.startsWith('oktober://app/')) throw new Error('Nicht erlaubt.');
      return { ok: true, value: await fn(...args) };
    } catch (err) {
      return { ok: false, error: err?.message || String(err) };
    }
  });
}

export function registerIpc({ getWindow, controller, contract }) {
  handle('app:info', () => ({ version: app.getVersion(), platform: process.platform, contract }));

  handle('window:action', (action) => {
    if (!WINDOW_ACTIONS.has(action)) throw new Error(`Unbekannte Fensteraktion „${action}“.`);
    const win = getWindow();
    if (!win) return false;
    if (action === 'minimize') win.minimize();
    else if (action === 'toggleMaximize') (win.isMaximized() ? win.unmaximize() : win.maximize());
    else win.close(); // main.mjs asks before ending running agents
    return true;
  });

  handle('tools:check', () => controller.toolsCheck());
  handle('settings:get', () => controller.settings.get());
  handle('settings:set', (patch) => controller.settings.set(plainObject(patch, 'Einstellung')));

  handle('projects:list', () => controller.listProjects());
  handle('projects:open', (path) => {
    if (typeof path !== 'string' || !path) throw new Error('Projektpfad fehlt.');
    return controller.openProject(path);
  });
  handle('projects:current', () => controller.current());
  handle('projects:create', (input) => {
    const { name, idea } = plainObject(input, 'Projektangaben');
    return controller.createProject({ name: String(name ?? ''), idea: String(idea ?? '') });
  });

  handle('sessions:list', () => controller.sessions.list());
  handle('sessions:start', (agent) => controller.startAgent(agentArg(agent)));
  handle('sessions:stop', (agent) => controller.stopAgent(agentArg(agent)));
  handle('sessions:restart', (agent) => controller.restartAgent(agentArg(agent)));
  handle('sessions:write', (agent, data) => {
    if (typeof data !== 'string' || data.length > 100_000) throw new Error('Ungültige Eingabe.');
    return controller.sessions.write(agentArg(agent), data);
  });
  handle('sessions:resize', (agent, cols, rows) => controller.sessions.resize(agentArg(agent), cols, rows));
  handle('sessions:buffer', (agent) => controller.sessions.buffer(agentArg(agent)));
  handle('sessions:snapshot', (agent) => controller.sessions.snapshot(agentArg(agent)));

  handle('composer:send', (msg) => {
    const { to, text } = plainObject(msg, 'Nachricht');
    if (typeof text !== 'string') throw new Error('Die Nachricht ist leer.');
    return controller.send({ to, text });
  });

  handle('approvals:answer', (id, text) => controller.answerApproval(String(id ?? ''), String(text ?? '')));
  handle('tasks:setStatus', (id, status) => controller.setTaskStatus(String(id ?? ''), String(status ?? '')));
  handle('tasks:dispatch', () => controller.dispatchTasks());

  handle('files:read', (name) => controller.readProjectFile(String(name ?? '')));
  handle('files:reveal', (name) => {
    const target = controller.projectFilePath(name ? String(name) : undefined);
    if (name) shell.showItemInFolder(target);
    else shell.openPath(target);
    return true;
  });

  handle('shell:openExternal', (url) => {
    let u;
    try {
      u = new URL(String(url));
    } catch {
      throw new Error('Ungültiger Link.');
    }
    if (u.protocol !== 'https:') throw new Error('Nur https-Links werden geöffnet.');
    shell.openExternal(u.toString());
    return true;
  });
}
