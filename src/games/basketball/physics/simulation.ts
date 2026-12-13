import { stepBall } from './integrator'
import { resolveCollisions } from './collisions'
import { ShotResolver, type ShotResolution } from './hoop'
import type { BallState, Contact, PhysicsConfig, Vec3 } from './types'
import { DEFAULT_PHYSICS } from './types'

export interface ShotInput {
  shotId: string
  origin: Vec3
  velocity: Vec3
}

export interface ShotSimResult {
  resolution: ShotResolution
  trajectory: Vec3[]
  elapsed: number
}

export function simulateShot(
  input: ShotInput,
  cfg: PhysicsConfig = DEFAULT_PHYSICS
): ShotSimResult {
  const state: BallState = {
    pos: { ...input.origin },
    vel: { ...input.velocity }
  }
  const resolver = new ShotResolver(input.shotId, cfg)
  const trajectory: Vec3[] = [{ ...state.pos }]
  let elapsed = 0
  const maxSteps = Math.ceil((cfg.shotTimeout * 2) / cfg.dt)
  for (let i = 0; i < maxSteps; i++) {
    const prev: BallState = {
      pos: { ...state.pos },
      vel: { ...state.vel }
    }
    stepBall(state, cfg)
    const contacts: Contact[] = []
    resolveCollisions(state, cfg, (c) => contacts.push(c))
    elapsed += cfg.dt
    trajectory.push({ ...state.pos })
    const res = resolver.onStep(prev, state, contacts) ?? resolver.checkMiss(state, elapsed)
    if (res) {
      return { resolution: res, trajectory, elapsed }
    }
  }
  return {
    resolution: {
      shotId: input.shotId,
      outcome: 'miss',
      contacts: { rim: false, board: false },
      reason: 'timeout'
    },
    trajectory,
    elapsed
  }
}
