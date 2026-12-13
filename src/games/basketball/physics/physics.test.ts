import { describe, expect, it } from 'vitest'
import { stepBall, simulateTrajectory } from './integrator'
import { project } from './projection'
import { DEFAULT_PHYSICS, type BallState } from './types'

const CFG = DEFAULT_PHYSICS

describe('INTEG — integrator fixed timestep', () => {
  it('INTEG-01: deterministic — cùng input cho cùng trajectory', () => {
    const a = simulateTrajectory(CFG.launchOrigin, { x: 0, y: 6.3, z: 4.2 }, CFG, 120)
    const b = simulateTrajectory(CFG.launchOrigin, { x: 0, y: 6.3, z: 4.2 }, CFG, 120)
    expect(JSON.stringify(a)).toBe(JSON.stringify(b))
  })

  it('INTEG-02: gravity giảm vy đúng g*dt mỗi bước', () => {
    const state: BallState = { pos: { ...CFG.launchOrigin }, vel: { x: 0, y: 5, z: 4 } }
    const vy0 = state.vel.y
    stepBall(state, CFG)
    expect(state.vel.y).toBeCloseTo(vy0 - CFG.gravity * CFG.dt, 12)
  })

  it('INTEG-03: không phụ thuộc frame rate — dt lớn hơn vẫn hội tụ về cùng quỹ đạo', () => {
    const fine = simulateTrajectory(CFG.launchOrigin, { x: 0, y: 6.3, z: 4.2 }, CFG, 240)
    const coarseCfg = { ...CFG, dt: 1 / 60 }
    const coarse = simulateTrajectory(CFG.launchOrigin, { x: 0, y: 6.3, z: 4.2 }, coarseCfg, 60)
    const lastFine = fine[fine.length - 1].pos
    const lastCoarse = coarse[coarse.length - 1].pos
    expect(Math.abs(lastCoarse.y - lastFine.y)).toBeLessThan(0.1)
    expect(Math.abs(lastCoarse.z - lastFine.z)).toBeLessThan(0.1)
  })
})

describe('PROJ — projection 2.5D', () => {
  const vp = { width: 390, height: 557 }

  it('PROJ-01: scale giảm dần theo z (xa nhỏ hơn)', () => {
    const near = project({ x: 0, y: 1, z: 0 }, vp)
    const far = project({ x: 0, y: 1, z: 4.6 }, vp)
    expect(far.scale).toBeLessThan(near.scale)
    expect(far.scale).toBeGreaterThan(0)
  })

  it('PROJ-02: x thế giới → x màn hình đơn điệu, tâm = giữa', () => {
    const left = project({ x: -1, y: 1, z: 0 }, vp)
    const center = project({ x: 0, y: 1, z: 0 }, vp)
    const right = project({ x: 1, y: 1, z: 0 }, vp)
    expect(left.x).toBeLessThan(center.x)
    expect(center.x).toBeCloseTo(vp.width / 2, 6)
    expect(right.x).toBeGreaterThan(center.x)
  })

  it('PROJ-03: y thế giới tăng → y màn hình giảm (lên cao)', () => {
    const low = project({ x: 0, y: 0.5, z: 2 }, vp)
    const high = project({ x: 0, y: 3.5, z: 2 }, vp)
    expect(high.y).toBeLessThan(low.y)
  })
})
