"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const isDev = !electron_1.app.isPackaged;
// DirectoryScanner implementation (inline for now to avoid module resolution issues)
class DirectoryScanner {
    generateId() {
        return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    async scanDirectory(dirPath, depth = 0) {
        try {
            const stats = await fs_1.default.promises.stat(dirPath);
            const name = path_1.default.basename(dirPath);
            const node = {
                id: this.generateId(),
                name,
                path: dirPath,
                type: 'folder',
                modifiedAt: stats.mtime.toISOString(),
                createdAt: stats.birthtime.toISOString(),
                depth,
                children: []
            };
            const entries = await fs_1.default.promises.readdir(dirPath, { withFileTypes: true });
            const children = [];
            for (const entry of entries) {
                const entryPath = path_1.default.join(dirPath, entry.name);
                try {
                    const entryStats = await fs_1.default.promises.stat(entryPath);
                    if (entry.isDirectory()) {
                        if (depth < 3) {
                            const childNode = await this.scanDirectory(entryPath, depth + 1);
                            childNode.parentId = node.id;
                            children.push(childNode);
                        }
                    }
                    else {
                        const fileNode = {
                            id: this.generateId(),
                            name: entry.name,
                            path: entryPath,
                            type: 'file',
                            size: entryStats.size,
                            modifiedAt: entryStats.mtime.toISOString(),
                            createdAt: entryStats.birthtime.toISOString(),
                            parentId: node.id,
                            depth: depth + 1
                        };
                        children.push(fileNode);
                    }
                }
                catch (error) {
                    console.error(`Error reading ${entryPath}:`, error);
                }
            }
            node.children = children;
            return node;
        }
        catch (error) {
            throw new Error(`Failed to scan directory ${dirPath}: ${error}`);
        }
    }
}
const directoryScanner = new DirectoryScanner();
function createWindow() {
    const mainWindow = new electron_1.BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            preload: path_1.default.join(__dirname, '../preload/index.js'),
            contextIsolation: true,
            nodeIntegration: false
        }
    });
    if (isDev) {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    }
    else {
        mainWindow.loadFile(path_1.default.join(__dirname, '../../dist/index.html'));
    }
}
// IPC Handlers
electron_1.ipcMain.handle('ping', async () => {
    return 'pong';
});
electron_1.ipcMain.handle('fs:scan-directory', async (event, dirPath) => {
    try {
        const result = await directoryScanner.scanDirectory(dirPath);
        return { success: true, data: result };
    }
    catch (error) {
        return { success: false, error: String(error) };
    }
});
electron_1.ipcMain.handle('fs:move-file', async (event, sourcePath, targetDirPath) => {
    try {
        const fileName = path_1.default.basename(sourcePath);
        const targetPath = path_1.default.join(targetDirPath, fileName);
        // Check if target file already exists
        if (fs_1.default.existsSync(targetPath)) {
            return { success: false, error: 'Target file already exists' };
        }
        // Move the file
        await fs_1.default.promises.rename(sourcePath, targetPath);
        return { success: true, data: { sourcePath, targetPath } };
    }
    catch (error) {
        return { success: false, error: String(error) };
    }
});
electron_1.app.whenReady().then(() => {
    createWindow();
    electron_1.app.on('activate', () => {
        if (electron_1.BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        electron_1.app.quit();
    }
});
