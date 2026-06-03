import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'path'
import fs from 'fs'

const isDev = !app.isPackaged

// DirectoryScanner implementation (inline for now to avoid module resolution issues)
class DirectoryScanner {
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  async scanDirectory(dirPath: string, depth: number = 0): Promise<any> {
    try {
      const stats = await fs.promises.stat(dirPath)
      const name = path.basename(dirPath)
      
      const node: any = {
        id: this.generateId(),
        name,
        path: dirPath,
        type: 'folder',
        modifiedAt: stats.mtime.toISOString(),
        createdAt: stats.birthtime.toISOString(),
        depth,
        children: []
      }

      const entries = await fs.promises.readdir(dirPath, { withFileTypes: true })
      const children = []

      for (const entry of entries) {
        const entryPath = path.join(dirPath, entry.name)
        
        try {
          const entryStats = await fs.promises.stat(entryPath)
          
          if (entry.isDirectory()) {
            if (depth < 3) {
              const childNode = await this.scanDirectory(entryPath, depth + 1)
              childNode.parentId = node.id
              children.push(childNode)
            }
          } else {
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
            }
            children.push(fileNode)
          }
        } catch (error) {
          console.error(`Error reading ${entryPath}:`, error)
        }
      }

      (node as any).children = children
      return node
    } catch (error) {
      throw new Error(`Failed to scan directory ${dirPath}: ${error}`)
    }
  }
}

const directoryScanner = new DirectoryScanner()

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'))
  }
}

// IPC Handlers
ipcMain.handle('ping', async () => {
  return 'pong'
})

ipcMain.handle('fs:scan-directory', async (event, dirPath: string) => {
  try {
    const result = await directoryScanner.scanDirectory(dirPath)
    return { success: true, data: result }
  } catch (error) {
    return { success: false, error: String(error) }
  }
})

ipcMain.handle('fs:move-file', async (event, sourcePath: string, targetDirPath: string) => {
  try {
    const fileName = path.basename(sourcePath)
    const targetPath = path.join(targetDirPath, fileName)
    
    // Check if target file already exists
    if (fs.existsSync(targetPath)) {
      return { success: false, error: 'Target file already exists' }
    }
    
    // Move the file
    await fs.promises.rename(sourcePath, targetPath)
    
    return { success: true, data: { sourcePath, targetPath } }
  } catch (error) {
    return { success: false, error: String(error) }
  }
})

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
