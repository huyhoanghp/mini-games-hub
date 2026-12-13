export interface Vec3 {
  x: number
  y: number
  z: number
}

export interface BallState {
  pos: Vec3
  vel: Vec3
}

export interface RimConfig {
  center: Vec3
  radius: number
}

export interface BoardConfig {
  z: number
  halfWidth: number
  yMin: number
  yMax: number
}

export interface PhysicsConfig {
  gravity: number
  dt: number
  ballRadius: number
  rim: RimConfig
  rimTube: number
  board: BoardConfig
  floorY: number
  restitutionRim: number
  restitutionBoard: number
  restitutionFloor: number
  shotTimeout: number
  madeRadius: number
  launchOrigin: Vec3
  launchAngleDeg: number
}

export const DEFAULT_PHYSICS: PhysicsConfig = {
  gravity: 9.81,
  dt: 1 / 240,
  ballRadius: 0.115,
  rim: { center: { x: 0, y: 3.05, z: 4.6 }, radius: 0.2286 },
  rimTube: 0.02,
  board: { z: 4.98, halfWidth: 0.9, yMin: 2.9, yMax: 3.95 },
  floorY: 0,
  restitutionRim: 0.3,
  restitutionBoard: 0.62,
  restitutionFloor: 0.55,
  shotTimeout: 6,
  madeRadius: 0.33,
  launchOrigin: { x: 0, y: 1.6, z: 0.3 },
  launchAngleDeg: 58
}

export type ContactKind = 'rim' | 'board' | 'floor'

export interface Contact {
  kind: ContactKind
  point: Vec3
  normal: Vec3
}

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v))
}

export function vec3(x: number, y: number, z: number): Vec3 {
  return { x, y, z }
}
