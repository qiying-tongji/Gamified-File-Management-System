import fs from 'fs'
import path from 'path'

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

export class DirectoryScanner {
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }

  async scanDirectory(dirPath: string, depth: number = 0): Promise<FileNode> {
    try {
      const stats = await fs.promises.stat(dirPath)
      const name = path.basename(dirPath)
      
      const node: FileNode = {
        id: this.generateId(),
        name,
        path: dirPath,
        type: 'folder',
        modifiedAt: stats.mtime.toISOString(),
        createdAt: stats.birthtime.toISOString(),
        depth
      }

      // Read directory contents
      const entries = await fs.promises.readdir(dirPath, { withFileTypes: true })
      const children: FileNode[] = []

      for (const entry of entries) {
        const entryPath = path.join(dirPath, entry.name)
        
        try {
          const entryStats = await fs.promises.stat(entryPath)
          
          if (entry.isDirectory()) {
            // Recursively scan subdirectories (limit depth to prevent infinite recursion)
            if (depth < 3) {
              const childNode = await this.scanDirectory(entryPath, depth + 1)
              childNode.parentId = node.id
              children.push(childNode)
            }
          } else {
            // Add file
            const fileNode: FileNode = {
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
          // Skip files/directories that can't be accessed
          console.error(`Error reading ${entryPath}:`, error)
        }
      }

      node.children = children
      return node
    } catch (error) {
      throw new Error(`Failed to scan directory ${dirPath}: ${error}`)
    }
  }

  async scanDirectoryFlat(dirPath: string): Promise<FileNode[]> {
    const root = await this.scanDirectory(dirPath)
    const flatMap: FileNode[] = []
    
    const flatten = (node: FileNode) => {
      flatMap.push(node)
      if (node.children) {
        node.children.forEach(flatten)
      }
    }
    
    flatten(root)
    return flatMap
  }
}
