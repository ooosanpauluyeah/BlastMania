// The only things the game can ask the program for
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('BMDESK', { load: () => ipcRenderer.sendSync('load'), save: s => ipcRenderer.send('save', s), folder: () => ipcRenderer.send('folder'), full: () => ipcRenderer.send('full'), quit: () => ipcRenderer.send('quit') });
