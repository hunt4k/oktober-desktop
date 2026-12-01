/**
 * Preload: exposes `window.oktober`, the renderer's whole API (contract v1,
 * src/contract.md). Thin typed forwarding only. Sandboxed preload: CommonJS,
 * only `electron` may be required.
 */
const { contextBridge, ipcRenderer } = require('electron');

/** Invoke and unwrap { ok, value | error } from ipc.mjs into a value or a plain Error. */
const call = (channel, ...fixed) => async (...args) => {
  const res = await ipcRenderer.invoke(channel, ...fixed, ...args);
  if (!res || res.ok !== true) throw new Error(res?.error || 'Unbekannter Fehler.');
  return res.value;
};

/** Subscribe to a main → renderer event; returns unsubscribe(). */
const subscribe = (channel) => (cb) => {
  if (typeof cb !== 'function') throw new TypeError('callback required');
  const listener = (_event, ...args) => cb(...args);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
};

contextBridge.exposeInMainWorld('oktober', {
  app: { info: call('app:info') },
  window: {
    minimize: call('window:action', 'minimize'),
    toggleMaximize: call('window:action', 'toggleMaximize'),
    close: call('window:action', 'close'),
    onMaximizedChange: subscribe('window:maximized'),
  },
  tools: { check: call('tools:check') },
  settings: { get: call('settings:get'), set: call('settings:set') },
  projects: {
    list: call('projects:list'),
    open: call('projects:open'),
    current: call('projects:current'),
    create: call('projects:create'),
    onState: subscribe('projects:state'),
  },
  sessions: {
    list: call('sessions:list'),
    start: call('sessions:start'),
    stop: call('sessions:stop'),
    restart: call('sessions:restart'),
    write: call('sessions:write'),
    resize: call('sessions:resize'),
    buffer: call('sessions:buffer'),
    snapshot: call('sessions:snapshot'),
    onData: subscribe('sessions:data'),
    onStatus: subscribe('sessions:status'),
  },
  composer: { send: call('composer:send') },
  approvals: { answer: call('approvals:answer') },
  tasks: { setStatus: call('tasks:setStatus'), dispatch: call('tasks:dispatch') },
  files: { read: call('files:read'), reveal: call('files:reveal') },
  shell: { openExternal: call('shell:openExternal') },
});
