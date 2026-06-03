<template>
  <div 
    ref="container" 
    class="scene-container" 
    @mousemove="handleMouseMove" 
    @click="handleClick"
    @dragover="handleDragOver"
    @drop="handleDrop"
  ></div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { SceneManager } from '@/three/core/SceneManager'

const container = ref<HTMLElement>()
let sceneManager: SceneManager | null = null

const emit = defineEmits<{
  buildingSelected: [fileNodeId: string | null]
  fileDroppedOnBuilding: [fileNodeId: string, targetFileNodeId: string]
}>()

const generateMap = (fileSystem: any) => {
  if (sceneManager) {
    const buildingSystem = sceneManager.getBuildingSystem()
    buildingSystem.generateMap(fileSystem)
  }
}

const selectBuildingByFileNodeId = (fileNodeId: string) => {
  if (sceneManager) {
    const buildingSystem = sceneManager.getBuildingSystem()
    const building = buildingSystem.getBuildingByFileNodeId(fileNodeId)
    if (building) {
      buildingSystem.selectBuilding(building.id)
    }
  }
}

const moveCharacterToBuilding = (fileNodeId: string) => {
  if (sceneManager) {
    const buildingSystem = sceneManager.getBuildingSystem()
    const building = buildingSystem.getBuildingByFileNodeId(fileNodeId)
    const characterSystem = sceneManager.getCharacterSystem()
    const animationSystem = sceneManager.getAnimationSystem()
    
    if (building && characterSystem && animationSystem) {
      const targetPosition = new THREE.Vector3(
        building.position.x - 5,
        1,
        building.position.z
      )
      const animation = animationSystem.createCharacterMoveAnimation(
        characterSystem.getCharacter(),
        targetPosition,
        1
      )
      animationSystem.addAnimation(animation)
    }
  }
}

const handleMouseMove = (event: MouseEvent) => {
  if (sceneManager) {
    sceneManager.handleMouseMove(event)
  }
}

const handleClick = (event: MouseEvent) => {
  if (sceneManager) {
    const fileNodeId = sceneManager.handleClick(event)
    emit('buildingSelected', fileNodeId)
  }
}

const handleDragOver = (event: DragEvent) => {
  event.preventDefault()
  event.dataTransfer!.dropEffect = 'move'
}

const handleDrop = (event: DragEvent) => {
  event.preventDefault()
  
  const fileNodeId = event.dataTransfer?.getData('text/plain')
  if (!fileNodeId) return

  if (sceneManager) {
    const rect = container.value!.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    
    const targetFileNodeId = sceneManager.getBuildingAtPosition(x, y)
    if (targetFileNodeId) {
      emit('fileDroppedOnBuilding', fileNodeId, targetFileNodeId)
    }
  }
}

onMounted(() => {
  if (container.value) {
    sceneManager = new SceneManager(container.value)
    sceneManager.startAnimation()
  }
})

onUnmounted(() => {
  if (sceneManager) {
    sceneManager.dispose()
  }
})

defineExpose({
  generateMap,
  selectBuildingByFileNodeId,
  moveCharacterToBuilding
})
</script>

<style scoped>
.scene-container {
  width: 100%;
  height: 600px;
  border: 2px solid #ccc;
  border-radius: 8px;
  overflow: hidden;
}
</style>
