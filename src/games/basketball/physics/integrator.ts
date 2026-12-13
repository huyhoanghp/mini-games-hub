import type { BallState, PhysicsConfig, Vec3 } from './types'

export function stepBall(state: BallState, cfg: PhysicsConfig): void {
  state.vel.y -= cfg.gravity * cfg.dt
  state.pos.x += state.vel.x * cfg.dt
  state.pos.y += state.vel.y * cfg.dt
  state.pos.z += state.vel.z * cfg.dt
}

export interface TrajectoryPoint {
  t: number
  pos: Vec3
  vel: Vec3
}

export function simulateTrajectory(
  origin: Vec3,
  velocity: Vec3,
  cfg: PhysicsConfig,
  steps: number
): TrajectoryPoint[] {
  const state: BallState = {
    pos: { ...origin },
    vel: { ...velocity }
  }
  const points: TrajectoryPoint[] = [
    { t: 0, pos: { ...state.pos }, vel: { ...state.vel } }
  ]
  for (let i = 0; i < steps; i++) {
    stepBall(state, cfg)
    points.push({ t: (i + 1) * cfg.dt, pos: { ...state.pos }, vel: { ...state.vel } })
  }
  return points
}
