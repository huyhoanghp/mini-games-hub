import type { Vec3 } from './physics/types'
import { DEFAULT_PHYSICS, clamp } from './physics/types'

export interface SwipeVector {
  dx: number
  dy: number
  duration: number
  length: number
  speed: number
}

export interface ViewportSize {
  width: number
  height: number
}

export interface LaunchResult {
  velocity: Vec3
  power: number
}

export function computeLaunch(
  swipe: SwipeVector,
  viewport: ViewportSize,
  cfg = DEFAULT_PHYSICS
): LaunchResult {
  const lenN = swipe.length / viewport.height
  const speedN = (swipe.speed / viewport.height) * 1000
  const raw = 1.6 + lenN * 11.2 + speedN * 0.05
  const v = clamp(raw, 4.0, 10.5)
  const angle = (cfg.launchAngleDeg * Math.PI) / 180
  const lateral = clamp(swipe.dx / viewport.width, -0.3, 0.3) * 6.5
  return {
    velocity: {
      x: lateral,
      y: v * Math.sin(angle),
      z: v * Math.cos(angle)
    },
    power: v
  }
}
