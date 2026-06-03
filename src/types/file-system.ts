export interface FileNode {
  id: string
  name: string
  path: string
  type: 'file' | 'folder'
  size?: number
  modifiedAt: string
  createdAt: string
  children?: FileNode[]
  parentId?: string
  depth: number
}

export interface FileSystemTree {
  root: FileNode
  flatMap: Map<string, FileNode>
  metadata: {
    totalFiles: number
    totalFolders: number
    totalSize: number
    maxDepth: number
  }
}
