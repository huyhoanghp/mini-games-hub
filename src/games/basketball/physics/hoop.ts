import type { BallState, Contact, PhysicsConfig } from './types'

export type ShotOutcome = 'swish' | 'made' | 'miss'

export interface ShotResolution {
  shotId: string
  outcome: ShotOutcome
  contacts: { rim: boolean; board: boolean }
  reason: 'rim-plane' | 'floor' | 'timeout' | 'past-hoop-below'
}

export class ShotResolver {
  private resolved = false
  private rimContact = false
  private boardContact = false

  constructor(
    public readonly shotId: string,
    private readonly cfg: PhysicsConfig
  ) {}

  get isResolved(): boolean {
    return this.resolved
  }

  onStep(
    prev: BallState,
    curr: BallState,
    contacts: Contact[]
  ): ShotResolution | null {
    if (this.resolved) return null
    for (const c of contacts) {
      if (c.kind === 'rim') this.rimContact = true
      else if (c.kind === 'board') this.boardContact = true
      else if (c.kind === 'floor') return this.finish('miss', 'floor')
    }
    const rimY = this.cfg.rim.center.y
    if (prev.pos.y > rimY && curr.pos.y <= rimY && curr.vel.y < 0) {
      const dx = curr.pos.x - this.cfg.rim.center.x
      const dz = curr.pos.z - this.cfg.rim.center.z
      const radial = Math.hypot(dx, dz)
      if (radial < this.cfg.madeRadius) {
        return this.finish(
          this.rimContact || this.boardContact ? 'made' : 'swish',
          'rim-plane'
        )
      }
    }
    return null
  }

  checkMiss(curr: BallState, elapsed: number): ShotResolution | null {
    if (this.resolved) return null
    if (elapsed > this.cfg.shotTimeout) return this.finish('miss', 'timeout')
    const rim = this.cfg.rim.center
    if (curr.pos.y < rim.y - 0.3 && curr.pos.z > rim.z + 0.5) {
      return this.finish('miss', 'past-hoop-below')
    }
    return null
  }

  private finish(
    outcome: ShotOutcome,
    reason: ShotResolution['reason']
  ): ShotResolution {
    this.resolved = true
    return {
      shotId: this.shotId,
      outcome,
      contacts: { rim: this.rimContact, board: this.boardContact },
      reason
    }
  }
}
