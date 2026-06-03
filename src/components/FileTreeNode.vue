<template>
  <div class="file-tree-node">
    <div 
      class="node-content" 
      :class="{ selected: isSelected, draggable: node.type === 'file' }"
      @click="handleClick"
      @dragstart="handleDragStart"
      @dragend="handleDragEnd"
      :draggable="node.type === 'file'"
    >
      <span class="icon">{{ icon }}</span>
      <span class="name">{{ node.name }}</span>
      <span v-if="node.type === 'file'" class="size">{{ formatSize(node.size) }}</span>
    </div>
    <div v-if="expanded && node.children" class="children">
      <FileTreeNode
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :selected-file-node-id="selectedFileNodeId"
        @nodeSelected="$emit('nodeSelected', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { FileNode } from '@/types/file-system'

const props = defineProps<{
  node: FileNode
  selectedFileNodeId?: string
}>()

const emit = defineEmits<{
  nodeSelected: [fileNodeId: string]
  fileDragStart: [fileNode: FileNode]
  fileDragEnd: []
}>()

const expanded = ref(false)

const isSelected = computed(() => props.selectedFileNodeId === props.node.id)

const toggle = () => {
  if (props.node.type === 'folder') {
    expanded.value = !expanded.value
  }
}

const handleClick = () => {
  if (props.node.type === 'folder') {
    toggle()
  }
  emit('nodeSelected', props.node.id)
}

const handleDragStart = (event: DragEvent) => {
  if (props.node.type === 'file' && event.dataTransfer) {
    event.dataTransfer.setData('text/plain', props.node.id)
    event.dataTransfer.setData('application/json', JSON.stringify(props.node))
    event.dataTransfer.effectAllowed = 'move'
    emit('fileDragStart', props.node)
  }
}

const handleDragEnd = () => {
  emit('fileDragEnd')
}

const icon = () => {
  return props.node.type === 'folder' ? (expanded.value ? '📂' : '📁') : '📄'
}

const formatSize = (bytes?: number): string => {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
</script>

<style scoped>
.file-tree-node {
  margin-left: 20px;
}

.node-content {
  padding: 4px 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  border-radius: 4px;
}

.node-content:hover {
  background: #f0f0f0;
}

.node-content.selected {
  background: #e3f2fd;
  border: 1px solid #2196f3;
}

.node-content.draggable {
  cursor: grab;
}

.node-content.draggable:active {
  cursor: grabbing;
}

.icon {
  font-size: 16px;
}

.name {
  flex: 1;
  text-align: left;
}

.size {
  color: #666;
  font-size: 12px;
}
</style>
