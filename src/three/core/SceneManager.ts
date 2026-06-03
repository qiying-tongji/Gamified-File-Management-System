import * as THREE from 'three'
import { BuildingSystem } from '../systems/BuildingSystem'
import { CharacterSystem } from '../systems/CharacterSystem'
import { AnimationSystem } from '../systems/AnimationSystem'

export class SceneManager {
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private renderer: THREE.WebGLRenderer
  private container: HTMLElement
  private animationId: number | null = null
  private buildingSystem: BuildingSystem
  private characterSystem: CharacterSystem
  private animationSystem: AnimationSystem
  private raycaster: THREE.Raycaster
  private mouse: THREE.Vector2

  constructor(container: HTMLElement) {
    this.container = container
    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(
      75,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    )
    this.renderer = new THREE.WebGLRenderer({ antialias: true })
    this.animationSystem = new AnimationSystem()
    this.buildingSystem = new BuildingSystem(this.scene, this.animationSystem)
    this.characterSystem = new CharacterSystem(this.scene)
    this.raycaster = new THREE.Raycaster()
    this.mouse = new THREE.Vector2()
    
    this.init()
  }

  private init(): void {
    // Setup renderer
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight)
    this.renderer.setPixelRatio(window.devicePixelRatio)
    this.renderer.shadowMap.enabled = true
    this.container.appendChild(this.renderer.domElement)

    // Setup camera position
    this.camera.position.set(0, 20, 30)
    this.camera.lookAt(0, 0, 0)

    // Setup scene background
    this.scene.background = new THREE.Color(0x87CEEB)

    // Add lighting
    this.setupLighting()

    // Add ground
    this.setupGround()

    // Handle window resize
    window.addEventListener('resize', this.onWindowResize.bind(this))
  }

  private setupLighting(): void {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    this.scene.add(ambientLight)

    // Directional light (sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
    directionalLight.position.set(50, 100, 50)
    directionalLight.castShadow = true
    directionalLight.shadow.mapSize.width = 2048
    directionalLight.shadow.mapSize.height = 2048
    this.scene.add(directionalLight)
  }

  private setupGround(): void {
    // Ground plane
    const groundGeometry = new THREE.PlaneGeometry(200, 200)
    const groundMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x90EE90,
      roughness: 0.8
    })
    const ground = new THREE.Mesh(groundGeometry, groundMaterial)
    ground.rotation.x = -Math.PI / 2
    ground.receiveShadow = true
    this.scene.add(ground)

    // Grid helper
    const gridHelper = new THREE.GridHelper(200, 50, 0x000000, 0x000000)
    gridHelper.position.y = 0.01
    this.scene.add(gridHelper)
  }

  private onWindowResize(): void {
    this.camera.aspect = this.container.clientWidth / this.container.clientHeight
    this.camera.updateProjectionMatrix()
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight)
  }

  public startAnimation(): void {
    const animate = () => {
      this.animationId = requestAnimationFrame(animate)
      this.characterSystem.update()
      this.animationSystem.update()
      this.renderer.render(this.scene, this.camera)
    }
    animate()
  }

  public stopAnimation(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId)
      this.animationId = null
    }
  }

  public getScene(): THREE.Scene {
    return this.scene
  }

  public getCamera(): THREE.PerspectiveCamera {
    return this.camera
  }

  public dispose(): void {
    this.stopAnimation()
    window.removeEventListener('resize', this.onWindowResize.bind(this))
    this.renderer.dispose()
    this.container.removeChild(this.renderer.domElement)
    this.buildingSystem.dispose()
    this.characterSystem.dispose()
    this.animationSystem.dispose()
  }

  public getBuildingSystem(): BuildingSystem {
    return this.buildingSystem
  }

  public getAnimationSystem(): AnimationSystem {
    return this.animationSystem
  }

  public getCharacterSystem(): CharacterSystem {
    return this.characterSystem
  }

  public handleMouseMove(event: MouseEvent): void {
    const rect = this.container.getBoundingClientRect()
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

    this.raycaster.setFromCamera(this.mouse, this.camera)
    const buildings = this.buildingSystem.getAllBuildings()
    const meshes = buildings.map(b => b.mesh).filter(m => m !== undefined) as THREE.Mesh[]
    const intersects = this.raycaster.intersectObjects(meshes)

    if (intersects.length > 0) {
      const intersectedMesh = intersects[0].object as THREE.Mesh
      const building = buildings.find(b => b.mesh === intersectedMesh)
      if (building) {
        this.buildingSystem.hoverBuilding(building.id)
        return
      }
    }
    this.buildingSystem.hoverBuilding(null)
  }

  public handleClick(event: MouseEvent): string | null {
    const rect = this.container.getBoundingClientRect()
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

    this.raycaster.setFromCamera(this.mouse, this.camera)
    const buildings = this.buildingSystem.getAllBuildings()
    const meshes = buildings.map(b => b.mesh).filter(m => m !== undefined) as THREE.Mesh[]
    const intersects = this.raycaster.intersectObjects(meshes)

    if (intersects.length > 0) {
      const intersectedMesh = intersects[0].object as THREE.Mesh
      const building = buildings.find(b => b.mesh === intersectedMesh)
      if (building) {
        this.buildingSystem.selectBuilding(building.id)
        return building.fileNodeId
      }
    }
    this.buildingSystem.deselectBuilding()
    return null
  }

  public getBuildingAtPosition(x: number, y: number): string | null {
    const rect = this.container.getBoundingClientRect()
    this.mouse.x = (x / rect.width) * 2 - 1
    this.mouse.y = -(y / rect.height) * 2 + 1

    this.raycaster.setFromCamera(this.mouse, this.camera)
    const buildings = this.buildingSystem.getAllBuildings()
    const meshes = buildings.map(b => b.mesh).filter(m => m !== undefined) as THREE.Mesh[]
    const intersects = this.raycaster.intersectObjects(meshes)

    if (intersects.length > 0) {
      const intersectedMesh = intersects[0].object as THREE.Mesh
      const building = buildings.find(b => b.mesh === intersectedMesh)
      if (building) {
        return building.fileNodeId
      }
    }
    return null
  }
}
