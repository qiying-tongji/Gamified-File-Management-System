"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    // Test communication
    ping: () => electron_1.ipcRenderer.invoke('ping'),
    // File system operations (will be implemented in Step3)
    scanDirectory: (path) => electron_1.ipcRenderer.invoke('fs:scan-directory', path),
    moveFile: (sourcePath, targetDirPath) => electron_1.ipcRenderer.invoke('fs:move-file', sourcePath, targetDirPath),
    // Listen to events
    on: (channel, callback) => {
        electron_1.ipcRenderer.on(channel, (event, ...args) => callback(...args));
    },
    // Remove listener
    off: (channel, callback) => {
        electron_1.ipcRenderer.removeListener(channel, callback);
    }
});
