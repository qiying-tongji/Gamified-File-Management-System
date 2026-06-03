export interface ElectronAPI {
  ping: () => Promise<string>
  scanDirectory: (path: string) => Promise<any>
  moveFile: (sourcePath: string, targetDirPath: string) => Promise<any>
  on: (channel: string, callback: (...args: any[]) => void) => void
  off: (channel: string, callback: (...args: any[]) => void) => void
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
