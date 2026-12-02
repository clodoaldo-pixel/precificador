const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  getDados: (modulo, chave) => ipcRenderer.invoke('db:get', modulo, chave),
  setDados: (modulo, chave, valor) => ipcRenderer.invoke('db:set', modulo, chave, valor),
  backup: () => ipcRenderer.invoke('db:backup'),
  restore: () => ipcRenderer.invoke('db:restore'),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  isElectron: true,
})
