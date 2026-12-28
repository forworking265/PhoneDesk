const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('phoneDesk', {
  scanAndroid: () => ipcRenderer.invoke('android:scan'),
  connectWifi: (address) => ipcRenderer.invoke('android:connect-wifi', address),
  launchAndroid: (serial) => ipcRenderer.invoke('android:launch', serial),
  openExternal: (url) => ipcRenderer.invoke('app:open-external', url)
});
