import * as THREE from 'three'
import type { FileNode } from '@/types/file-system'
import type { AnimationSystem } from './AnimationSystem'

export interface BuildingData {
  id: string
  fileNodeId: string
  position: THREE.Vector3
  rotation: THREE.Vector3
  scale: THREE.Vector3
  buildingType: 'castle' | 'tower' | 'house' | 'warehouse'
  height: number
  color: number
  mesh?: THREE.Mesh
}

export class BuildingSystem {
  private scene: THREE.Scene
  private buildings: Map<string, BuildingData> = new Map()
  private selectedBuildingId: string | null = null
  private hoveredBuildingId: string | null = null
  private animationSystem?: AnimationSystem

  constructor(scene: THREE.Scene, animationSystem?: AnimationSystem) {
    this.scene = scene
    this.animationSystem = animationSystem
  }

  public generateMap(fileSystem: FileNode): void {
    this.clearBuildings()
    
    if (fileSystem.type === 'folder' && fileSystem.children) {
      // Generate buildings for top-level folders
      const folders = fileSystem.children.filter(child => child.type === 'folder')
      
      folders.forEach((folder, index) => {
        const building = this.createBuilding(folder, index, folders.length)
        this.buildings.set(building.id, building)
        this.scene.add(building.mesh!)
        
        // Add building appear animation
        if (this.animationSystem && building.mesh) {
          const animation = this.animationSystem.createBuildingAppearAnimation(building.mesh, 0.5)
          this.animationSystem.addAnimation(animation)
        }
      })
    }
  }

  private createBuilding(folder: FileNode, index: number, total: number): BuildingData {
    // Calculate position in circular layout
    const angle = (index / total) * Math.PI * 2
    const radius = 80
    const x = Math.cos(angle) * radius
    const z = Math.sin(angle) * radius

    // Calculate building height based on folder content
    const height = this.calculateBuildingHeight(folder)
    
    // Determine building type based on folder depth
    const buildingType = this.determineBuildingType(folder.depth)
    
    // Generate color based on folder name hash
    const color = this.generateColor(folder.name)

    // Create building mesh
    const geometry = this.createBuildingGeometry(buildingType, height)
    const material = new THREE.MeshStandardMaterial({ 
      color,
      roughness: 0.7,
      metalness: 0.1
    })
    const mesh = new THREE.Mesh(geometry, material)
    
    mesh.position.set(x, height / 2, z)
    mesh.castShadow = true
    mesh.receiveShadow = true

    const building: BuildingData = {
      id: `building-${folder.id}`,
      fileNodeId: folder.id,
      position: new THREE.Vector3(x, height / 2, z),
      rotation: new THREE.Vector3(0, 0, 0),
      scale: new THREE.Vector3(1, 1, 1),
      buildingType,
      height,
      color,
      mesh
    }

    return building
  }

  private calculateBuildingHeight(folder: FileNode): number {
    const baseHeight = 5
    const childCount = folder.children?.length || 0
    const heightMultiplier = 2
    const maxHeight = 30
    
    const calculatedHeight = baseHeight + (childCount * heightMultiplier)
    return Math.min(calculatedHeight, maxHeight)
  }

  private determineBuildingType(depth: number): 'castle' | 'tower' | 'house' | 'warehouse' {
    if (depth === 0) return 'castle'
    if (depth === 1) return 'tower'
    if (depth === 2) return 'house'
    return 'warehouse'
  }

  private generateColor(name: string): number {
    let hash = 0
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash)
    }
    
    // Generate pastel colors
    const hue = Math.abs(hash % 360)
    const saturation = 70
    const lightness = 60
    
    return this.hslToHex(hue, saturation, lightness)
  }

  private hslToHex(h: number, s: number, l: number): number {
    s /= 100
    l /= 100
    
    const c = (1 - Math.abs(2 * l - 1)) * s
    const x = c * (1 - Math.abs((h / 60) % 2 - 1))
    const m = l - c / 2
    
    let r = 0, g = 0, b = 0
    
    if (0 <= h && h < 60) {
      r = c; g = x; b = 0
    } else if (60 <= h && h < 120) {
      r = x; g = c; b = 0
    } else if (120 <= h && h < 180) {
      r = 0; g = c; b = x
    } else if (180 <= h && h < 240) {
      r = 0; g = x; b = c
    } else if (240 <= h && h < 300) {
      r = x; g = 0; b = c
    } else if (300 <= h && h < 360) {
      r = c; g = 0; b = x
    }
    
    const r255 = Math.round((r + m) * 255)
    const g255 = Math.round((g + m) * 255)
    const b255 = Math.round((b + m) * 255)
    
    return (r255 << 16) | (g255 << 8) | b255
  }

  private createBuildingGeometry(type: string, height: number): THREE.BoxGeometry {
    let width = 5
    let depth = 5
    
    switch (type) {
      case 'castle':
        width = 8
        depth = 8
        break
      case 'tower':
        width = 4
        depth = 4
        break
      case 'house':
        width = 6
        depth = 6
        break
      case 'warehouse':
        width = 10
        depth = 8
        break
    }
    
    return new THREE.BoxGeometry(width, height, depth)
  }

  public clearBuildings(): void {
    this.buildings.forEach((building) => {
      if (building.mesh) {
        this.scene.remove(building.mesh)
        building.mesh.geometry.dispose()
        building.mesh.material.dispose()
      }
    })
    this.buildings.clear()
  }

  public getBuilding(id: string): BuildingData | undefined {
    return this.buildings.get(id)
  }

  public getAllBuildings(): BuildingData[] {
    return Array.from(this.buildings.values())
  }

  public dispose(): void {
    this.clearBuildings()
  }

  public selectBuilding(buildingId: string): void {
    // Deselect previous building
    if (this.selectedBuildingId) {
      const prevBuilding = this.buildings.get(this.selectedBuildingId)
      if (prevBuilding && prevBuilding.mesh) {
        prevBuilding.mesh.material.emissive.setHex(0x000000)
      }
    }

    // Select new building
    this.selectedBuildingId = buildingId
    const building = this.buildings.get(buildingId)
    if (building && building.mesh) {
      building.mesh.material.emissive.setHex(0x444444)
    }
  }

  public deselectBuilding(): void {
    if (this.selectedBuildingId) {
      const building = this.buildings.get(this.selectedBuildingId)
      if (building && building.mesh) {
        building.mesh.material.emissive.setHex(0x000000)
      }
      this.selectedBuildingId = null
    }
  }

  public hoverBuilding(buildingId: string | null): void {
    // Unhover previous building
    if (this.hoveredBuildingId && this.hoveredBuildingId !== this.selectedBuildingId) {
      const prevBuilding = this.buildings.get(this.hoveredBuildingId)
      if (prevBuilding && prevBuilding.mesh) {
        prevBuilding.mesh.material.emissive.setHex(0x000000)
      }
    }

    // Hover new building
    this.hoveredBuildingId = buildingId
    if (buildingId && buildingId !== this.selectedBuildingId) {
      const building = this.buildings.get(buildingId)
      if (building && building.mesh) {
        building.mesh.material.emissive.setHex(0x222222)
      }
    }
  }

  public getBuildingByFileNodeId(fileNodeId: string): BuildingData | undefined {
    for (const building of this.buildings.values()) {
      if (building.fileNodeId === fileNodeId) {
        return building
      }
    }
    return undefined
  }

  public getSelectedBuilding(): BuildingData | undefined {
    if (this.selectedBuildingId) {
      return this.buildings.get(this.selectedBuildingId)
    }
    return undefined
  }

  public getBuildingIdAtPosition(position: THREE.Vector3): string | null {
    for (const [id, building] of this.buildings) {
      if (building.mesh) {
        const box = new THREE.Box3().setFromObject(building.mesh)
        if (box.containsPoint(position)) {
          return id
        }
      }
    }
    return null
  }
}
