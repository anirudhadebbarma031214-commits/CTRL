const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ctrl', {
  openApp: (name) => ipcRenderer.invoke('ctrl:open-app', name),
  openLink: (url) => ipcRenderer.invoke('ctrl:external-link', url)
});