/**
 * Preload: exposes `window.oktober`, the renderer's whole API.
 * Shapes and channels: src/contract.md. Keep this file thin - no logic,
 * only typed forwarding to ipcRenderer. Sandboxed preload: CommonJS,
 * only `electron` may be required.
 */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('oktober', {
  app: {
    info: () => ipcRenderer.invoke('app:info'),
  },
  window: {
    minimize: () => ipcRenderer.invoke('window:action', 'minimize'),
    toggleMaximize: () => ipcRenderer.invoke('window:action', 'toggleMaximize'),
    close: () => ipcRenderer.invoke('window:action', 'close'),
  },
});
