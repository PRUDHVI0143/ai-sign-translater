const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopAPI', {
  platform: process.platform,
  sendEmergencyStop: () => ipcRenderer.send('emergency-stop'),
  onShortcutTriggered: (callback) => ipcRenderer.on('shortcut-emergency-stop', callback)
});
