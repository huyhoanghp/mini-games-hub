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
  const f = pr.f ?? 12
  const s = f / (f + Math.max(p.z, 0))
  const groundY = pr.height * 0.9
  const ppmY = pr.height / 5.2
  return {
    x: pr.width / 2 + p.x * ppm(pr) * s,
    y: groundY - p.y * ppmY * s,
    scale: s
  }
}
