import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  // Test communication
  ping: () => ipcRenderer.invoke('ping'),
  
  // File system operations (will be implemented in Step3)
  scanDirectory: (path: string) => ipcRenderer.invoke('fs:scan-directory', path),
  moveFile: (sourcePath: string, targetDirPath: string) => ipcRenderer.invoke('fs:move-file', sourcePath, targetDirPath),
  
  // Listen to events
  on: (channel: string, callback: (...args: any[]) => void) => {
    ipcRenderer.on(channel, (event, ...args) => callback(...args))
  },
  
  // Remove listener
  off: (channel: string, callback: (...args: any[]) => void) => {
    ipcRenderer.removeListener(channel, callback)
  }
})
