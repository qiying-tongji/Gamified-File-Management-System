import * as THREE from 'three'

export class CharacterSystem {
  private scene: THREE.Scene
  private character: THREE.Group
  private position: THREE.Vector3
  private velocity: THREE.Vector3
  private speed: number = 0.5
  private rotationSpeed: number = 0.05
  private isMoving: boolean = false
  private keys: { [key: string]: boolean } = {}

  constructor(scene: THREE.Scene) {
    this.scene = scene
    this.position = new THREE.Vector3(0, 1, 0)
    this.velocity = new THREE.Vector3(0, 0, 0)
    this.character = this.createCharacter()
    this.scene.add(this.character)
    this.setupKeyboardListeners()
  }

  private createCharacter(): THREE.Group {
    const group = new THREE.Group()

    // Body (cylinder)
    const bodyGeometry = new THREE.CylinderGeometry(0.5, 0.5, 1.5, 8)
    const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x4169E1 })
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
    body.position.y = 0.75
    body.castShadow = true
    group.add(body)

    // Head (sphere)
    const headGeometry = new THREE.SphereGeometry(0.4, 16, 16)
    const headMaterial = new THREE.MeshStandardMaterial({ color: 0xFFDBB4 })
    const head = new THREE.Mesh(headGeometry, headMaterial)
    head.position.y = 1.9
    head.castShadow = true
    group.add(head)

    // Arms (cylinders)
    const armGeometry = new THREE.CylinderGeometry(0.15, 0.15, 1, 8)
    const armMaterial = new THREE.MeshStandardMaterial({ color: 0x4169E1 })
    
    const leftArm = new THREE.Mesh(armGeometry, armMaterial)
    leftArm.position.set(-0.7, 1, 0)
    leftArm.rotation.z = Math.PI / 4
    leftArm.castShadow = true
    group.add(leftArm)

    const rightArm = new THREE.Mesh(armGeometry, armMaterial)
    rightArm.position.set(0.7, 1, 0)
    rightArm.rotation.z = -Math.PI / 4
    rightArm.castShadow = true
    group.add(rightArm)

    // Legs (cylinders)
    const legGeometry = new THREE.CylinderGeometry(0.2, 0.2, 1, 8)
    const legMaterial = new THREE.MeshStandardMaterial({ color: 0x2F4F4F })
    
    const leftLeg = new THREE.Mesh(legGeometry, legMaterial)
    leftLeg.position.set(-0.25, -0.5, 0)
    leftLeg.castShadow = true
    group.add(leftLeg)

    const rightLeg = new THREE.Mesh(legGeometry, legMaterial)
    rightLeg.position.set(0.25, -0.5, 0)
    rightLeg.castShadow = true
    group.add(rightLeg)

    group.position.copy(this.position)
    return group
  }

  private setupKeyboardListeners(): void {
    window.addEventListener('keydown', (event) => {
      this.keys[event.key.toLowerCase()] = true
    })

    window.addEventListener('keyup', (event) => {
      this.keys[event.key.toLowerCase()] = false
    })
  }

  public update(): void {
    this.isMoving = false
    this.velocity.set(0, 0, 0)

    // Movement controls
    if (this.keys['w'] || this.keys['arrowup']) {
      this.velocity.z = -this.speed
      this.isMoving = true
    }
    if (this.keys['s'] || this.keys['arrowdown']) {
      this.velocity.z = this.speed
      this.isMoving = true
    }
    if (this.keys['a'] || this.keys['arrowleft']) {
      this.velocity.x = -this.speed
      this.isMoving = true
    }
    if (this.keys['d'] || this.keys['arrowright']) {
      this.velocity.x = this.speed
      this.isMoving = true
    }

    // Apply movement
    if (this.isMoving) {
      this.position.add(this.velocity)
      
      // Rotate character to face movement direction
      const angle = Math.atan2(this.velocity.x, this.velocity.z)
      this.character.rotation.y = angle

      // Simple walking animation
      const time = Date.now() * 0.01
      const leftLeg = this.character.children[3] as THREE.Mesh
      const rightLeg = this.character.children[4] as THREE.Mesh
      const leftArm = this.character.children[1] as THREE.Mesh
      const rightArm = this.character.children[2] as THREE.Mesh

      if (leftLeg && rightLeg && leftArm && rightArm) {
        leftLeg.rotation.x = Math.sin(time) * 0.5
        rightLeg.rotation.x = Math.sin(time + Math.PI) * 0.5
        leftArm.rotation.x = Math.sin(time + Math.PI) * 0.3
        rightArm.rotation.x = Math.sin(time) * 0.3
      }
    }

    // Clamp position to ground level
    this.position.y = 1

    // Update character position
    this.character.position.copy(this.position)
  }

  public setPosition(x: number, z: number): void {
    this.position.set(x, 1, z)
    this.character.position.copy(this.position)
  }

  public getPosition(): THREE.Vector3 {
    return this.position.clone()
  }

  public getCharacter(): THREE.Group {
    return this.character
  }

  public dispose(): void {
    window.removeEventListener('keydown', () => {})
    window.removeEventListener('keyup', () => {})
    this.scene.remove(this.character)
    
    this.character.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose()
        if (child.material instanceof THREE.Material) {
          child.material.dispose()
        }
      }
    })
  }
}
