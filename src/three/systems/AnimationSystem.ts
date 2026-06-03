import * as THREE from 'three'

export interface Animation {
  id: string
  duration: number
  startTime: number
  update: (progress: number) => void
  onComplete?: () => void
}

export class AnimationSystem {
  private animations: Map<string, Animation> = new Map()
  private clock: THREE.Clock

  constructor() {
    this.clock = new THREE.Clock()
  }

  public addAnimation(animation: Animation): void {
    this.animations.set(animation.id, animation)
  }

  public removeAnimation(id: string): void {
    const animation = this.animations.get(id)
    if (animation && animation.onComplete) {
      animation.onComplete()
    }
    this.animations.delete(id)
  }

  public update(): void {
    const currentTime = this.clock.getElapsedTime()
    const completedAnimations: string[] = []

    this.animations.forEach((animation) => {
      const elapsed = currentTime - animation.startTime
      const progress = Math.min(elapsed / animation.duration, 1)

      animation.update(progress)

      if (progress >= 1) {
        completedAnimations.push(animation.id)
      }
    })

    completedAnimations.forEach(id => this.removeAnimation(id))
  }

  public createBuildingAppearAnimation(
    mesh: THREE.Mesh,
    duration: number = 1
  ): Animation {
    const id = `building-appear-${Date.now()}-${Math.random()}`
    const originalScale = mesh.scale.clone()
    const originalPosition = mesh.position.clone()
    
    mesh.scale.set(0, 0, 0)
    mesh.position.y = 0

    return {
      id,
      duration,
      startTime: this.clock.getElapsedTime(),
      update: (progress: number) => {
        const easedProgress = this.easeOutElastic(progress)
        mesh.scale.set(
          originalScale.x * easedProgress,
          originalScale.y * easedProgress,
          originalScale.z * easedProgress
        )
        mesh.position.y = originalPosition.y * easedProgress
      }
    }
  }

  public createCharacterMoveAnimation(
    character: THREE.Group,
    targetPosition: THREE.Vector3,
    duration: number = 1
  ): Animation {
    const id = `character-move-${Date.now()}-${Math.random()}`
    const startPosition = character.position.clone()
    const startRotation = character.rotation.y

    return {
      id,
      duration,
      startTime: this.clock.getElapsedTime(),
      update: (progress: number) => {
        const easedProgress = this.easeInOutQuad(progress)
        character.position.lerpVectors(startPosition, targetPosition, easedProgress)
        
        const direction = new THREE.Vector3().subVectors(targetPosition, startPosition)
        if (direction.length() > 0.01) {
          const targetRotation = Math.atan2(direction.x, direction.z)
          character.rotation.y = startRotation + (targetRotation - startRotation) * easedProgress
        }
      }
    }
  }

  public createFileCarryAnimation(
    character: THREE.Group,
    duration: number = 1
  ): Animation {
    const id = `file-carry-${Date.now()}-${Math.random()}`
    const time = this.clock.getElapsedTime()

    return {
      id,
      duration,
      startTime: time,
      update: (progress: number) => {
        const bounceHeight = Math.sin(progress * Math.PI * 4) * 0.1
        character.position.y = 1 + bounceHeight
      }
    }
  }

  private easeOutElastic(t: number): number {
    const c4 = (2 * Math.PI) / 3
    return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1
  }

  private easeInOutQuad(t: number): number {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
  }

  public dispose(): void {
    this.animations.clear()
  }
}
