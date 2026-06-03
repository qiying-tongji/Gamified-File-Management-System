import type { ElectronAPI } from '@/types/electron'

export class IPCService {
  private api: ElectronAPI

  constructor() {
    if (!window.electronAPI) {
      throw new Error('electronAPI is not available')
    }
    this.api = window.electronAPI
  }

  async ping(): Promise<string> {
    return await this.api.ping()
  }

  async scanDirectory(path: string): Promise<any> {
    return await this.api.scanDirectory(path)
  }

  async moveFile(sourcePath: string, targetDirPath: string): Promise<any> {
    return await this.api.moveFile(sourcePath, targetDirPath)
  }

  on(channel: string, callback: (...args: any[]) => void): void {
    this.api.on(channel, callback)
  }

  off(channel: string, callback: (...args: any[]) => void): void {
    this.api.off(channel, callback)
  }
}

export const ipcService = new IPCService()
