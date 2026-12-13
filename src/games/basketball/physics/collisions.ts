import type { BallState, Contact, PhysicsConfig } from './types'

export function resolveCollisions(
  state: BallState,
  cfg: PhysicsConfig,
  onContact: (c: Contact) => void
): void {
  resolveRim(state, cfg, onContact)
  resolveBoard(state, cfg, onContact)
  resolveFloor(state, cfg, onContact)
}

function resolveRim(
  state: BallState,
  cfg: PhysicsConfig,
  onContact: (c: Contact) => void
): void {
  const { center, radius } = cfg.rim
  const R = cfg.rimTube + cfg.ballRadius
  const hx = state.pos.x - center.x
  const hz = state.pos.z - center.z
  const radial = Math.hypot(hx, hz)
  let cx: number
  let cz: number
  if (radial < 1e-6) {
    cx = center.x
    cz = center.z - radius
  } else {
    cx = center.x + (hx / radial) * radius
    cz = center.z + (hz / radial) * radius
  }
  const dx = state.pos.x - cx
  const dy = state.pos.y - center.y
  const dz = state.pos.z - cz
  const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)
  if (dist >= R || dist < 1e-9) return
  const nx = dx / dist
  const ny = dy / dist
  const nz = dz / dist
  state.pos.x = cx + nx * R
  state.pos.y = center.y + ny * R
  state.pos.z = cz + nz * R
  const vDotN = state.vel.x * nx + state.vel.y * ny + state.vel.z * nz
  if (vDotN < 0) {
    const e = cfg.restitutionRim
    state.vel.x -= (1 + e) * vDotN * nx
    state.vel.y -= (1 + e) * vDotN * ny
    state.vel.z -= (1 + e) * vDotN * nz
    state.vel.x *= 0.95
    state.vel.z *= 0.95
  }
  onContact({
    kind: 'rim',
    point: { x: cx, y: center.y, z: cz },
    normal: { x: nx, y: ny, z: nz }
  })
}

function resolveBoard(
  state: BallState,
  cfg: PhysicsConfig,
  onContact: (c: Contact) => void
): void {
  const { z, halfWidth, yMin, yMax } = cfg.board
  const r = cfg.ballRadius
  const withinX = Math.abs(state.pos.x) <= halfWidth + r * 0.5
  const withinY = state.pos.y >= yMin - r * 0.5 && state.pos.y <= yMax + r * 0.5
  if (!withinX || !withinY) return
  if (state.pos.z + r > z && state.pos.z - r < z && state.vel.z > 0) {
    state.pos.z = z - r
    state.vel.z = -state.vel.z * cfg.restitutionBoard
    state.vel.x *= 0.92
    state.vel.y *= 0.92
    onContact({
      kind: 'board',
      point: { x: state.pos.x, y: state.pos.y, z },
      normal: { x: 0, y: 0, z: -1 }
    })
  }
}

function resolveFloor(
  state: BallState,
  cfg: PhysicsConfig,
  onContact: (c: Contact) => void
): void {
  const r = cfg.ballRadius
  if (state.pos.y - r <= cfg.floorY && state.vel.y < 0) {
    state.pos.y = cfg.floorY + r
    state.vel.y = -state.vel.y * cfg.restitutionFloor
    if (state.vel.y < 0.4) state.vel.y = 0
    state.vel.x *= 0.99
    state.vel.z *= 0.99
    onContact({
      kind: 'floor',
      point: { x: state.pos.x, y: cfg.floorY, z: state.pos.z },
      normal: { x: 0, y: 1, z: 0 }
    })
  }
}
