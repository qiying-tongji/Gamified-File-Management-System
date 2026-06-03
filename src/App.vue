<template>
  <div id="app">
    <h1>GameSpace File Manager</h1>
    <p>IPC Status: {{ status }}</p>
    
    <div class="controls">
      <button @click="testPing">Test IPC Communication</button>
      <button @click="selectDirectory">Select Directory</button>
    </div>
    
    <div v-if="selectedPath" class="selected-path">
      <p>Selected: {{ selectedPath }}</p>
    </div>
    
    <div v-if="logs.length > 0" class="log-section">
      <h3>Event Log</h3>
      <div class="log-container">
        <div v-for="(log, index) in logs" :key="index" class="log-entry">
          {{ log }}
        </div>
      </div>
    </div>
    
    <div v-if="fileSystem" class="file-system">
      <h2>File System Structure</h2>
      <div class="tree">
        <FileTreeNode 
          :node="fileSystem" 
          :selected-file-node-id="selectedFileNodeId"
          @nodeSelected="handleNodeSelected"
          @fileDragStart="handleFileDragStart"
          @fileDragEnd="handleFileDragEnd"
        />
      </div>
    </div>
    
    <div class="scene-section">
      <h2>3D Scene</h2>
      <SceneContainer 
        ref="sceneContainerRef" 
        @buildingSelected="handleBuildingSelected"
        @fileDroppedOnBuilding="handleFileDroppedOnBuilding"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { ipcService } from '@/services/ipc.service'
import type { FileNode } from '@/types/file-system'
import FileTreeNode from './components/FileTreeNode.vue'
import SceneContainer from './components/SceneContainer.vue'

const status = ref('Not connected')
const selectedPath = ref('')
const fileSystem = ref<FileNode | null>(null)
const selectedFileNodeId = ref<string>('')
const sceneContainerRef = ref<InstanceType<typeof SceneContainer> | null>(null)
const logs = ref<string[]>([])

const addLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString()
  logs.value.unshift(`[${timestamp}] ${message}`)
  if (logs.value.length > 50) {
    logs.value.pop()
  }
}

const testPing = async () => {
  try {
    const result = await ipcService.ping()
    status.value = `Connected! Ping result: ${result}`
  } catch (error) {
    status.value = `Error: ${error}`
  }
}

const selectDirectory = async () => {
  try {
    // For testing, use a default path. In production, use Electron's dialog
    const testPath = 'D:\\Users\\LEGION\\Desktop\\作业'
    selectedPath.value = testPath
    
    const result = await ipcService.scanDirectory(testPath)
    
    if (result.success) {
      fileSystem.value = result.data
      status.value = `Successfully scanned directory`
    } else {
      status.value = `Error: ${result.error}`
    }
  } catch (error) {
    status.value = `Error: ${error}`
  }
}

onMounted(() => {
  status.value = 'Ready to test'
})

watch(fileSystem, (newFileSystem) => {
  if (newFileSystem && sceneContainerRef.value) {
    sceneContainerRef.value.generateMap(newFileSystem)
  }
})

const handleNodeSelected = (fileNodeId: string) => {
  selectedFileNodeId.value = fileNodeId
  if (sceneContainerRef.value) {
    sceneContainerRef.value.selectBuildingByFileNodeId(fileNodeId)
  }
}

const handleBuildingSelected = (fileNodeId: string | null) => {
  selectedFileNodeId.value = fileNodeId || ''
}

const handleFileDragStart = (fileNode: FileNode) => {
  addLog(`File drag started: ${fileNode.name}`)
}

const handleFileDragEnd = () => {
  addLog('File drag ended')
}

const handleFileDroppedOnBuilding = async (fileNodeId: string, targetFileNodeId: string) => {
  addLog(`File dropped: ${fileNodeId} on building: ${targetFileNodeId}`)
  
  // Find the file node and target folder node
  const sourceNode = findFileNodeById(fileSystem.value, fileNodeId)
  const targetNode = findFileNodeById(fileSystem.value, targetFileNodeId)
  
  if (!sourceNode || !targetNode) {
    addLog('Error: Could not find file nodes')
    status.value = 'Error: Could not find file nodes'
    return
  }
  
  if (sourceNode.type !== 'file' || targetNode.type !== 'folder') {
    addLog('Error: Source must be a file and target must be a folder')
    status.value = 'Error: Invalid file/folder types'
    return
  }
  
  // Trigger character move animation
  if (sceneContainerRef.value) {
    sceneContainerRef.value.moveCharacterToBuilding(targetFileNodeId)
  }
  
  try {
    addLog(`Moving file: ${sourceNode.path} to ${targetNode.path}`)
    const result = await ipcService.moveFile(sourceNode.path, targetNode.path)
    
    addLog(`Move result: ${JSON.stringify(result)}`)
    
    if (result.success) {
      addLog(`File moved successfully`)
      status.value = 'File moved successfully'
      
      // Refresh the file system
      if (selectedPath.value) {
        addLog(`Refreshing file system from: ${selectedPath.value}`)
        const refreshResult = await ipcService.scanDirectory(selectedPath.value)
        addLog(`Refresh result: ${JSON.stringify(refreshResult)}`)
        
        if (refreshResult.success) {
          fileSystem.value = refreshResult.data
          addLog('File system refreshed')
        } else {
          addLog(`Error refreshing file system: ${refreshResult.error}`)
        }
      }
    } else {
      addLog(`Error moving file: ${result.error}`)
      status.value = `Error: ${result.error}`
    }
  } catch (error) {
    addLog(`Error: ${error}`)
    status.value = `Error: ${error}`
  }
}

const findFileNodeById = (node: FileNode | null, id: string): FileNode | null => {
  if (!node) return null
  if (node.id === id) return node
  
  if (node.children) {
    for (const child of node.children) {
      const found = findFileNodeById(child, id)
      if (found) return found
    }
  }
  
  return null
}
</script>

<style scoped>
#app {
  font-family: Arial, sans-serif;
  text-align: center;
  padding: 20px;
}

.controls {
  margin: 20px 0;
}

.controls button {
  margin: 0 10px;
  padding: 10px 20px;
  font-size: 16px;
  cursor: pointer;
}

.selected-path {
  margin: 20px 0;
  padding: 10px;
  background: #f0f0f0;
  border-radius: 4px;
}

.file-system {
  margin-top: 20px;
  text-align: left;
}

.tree {
  margin-left: 20px;
}

.scene-section {
  margin-top: 40px;
}

.log-section {
  margin: 20px 0;
  padding: 10px;
  background: #f5f5f5;
  border: 1px solid #ccc;
  border-radius: 4px;
  max-height: 200px;
  overflow-y: auto;
}

.log-container {
  text-align: left;
  font-family: monospace;
  font-size: 12px;
}

.log-entry {
  padding: 2px 0;
  border-bottom: 1px solid #e0e0e0;
}
</style>
