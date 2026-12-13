import type { Vec3 } from './types'

export interface ProjectionParams {
  width: number
  height: number
  f?: number
}

export interface ScreenPoint {
  x: number
  y: number
  scale: number
}

export function ppm(pr: ProjectionParams): number {
  return pr.height / 7
}

export function project(p: Vec3, pr: ProjectionParams): ScreenPoint {
  const f = pr.f ?? 6
  const s = f / (f + Math.max(p.z, 0))
  const groundY = pr.height * 0.86
  return {
    x: pr.width / 2 + p.x * ppm(pr) * s,
    y: groundY - p.y * ppm(pr) * s,
    scale: s
  }
}
