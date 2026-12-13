import { describe, expect, it } from 'vitest'
import { simulateShot } from '../src/games/basketball/physics/simulation'
import { ShotResolver, type ShotResolution } from '../src/games/basketball/physics/hoop'
import { DEFAULT_PHYSICS, type BallState, type Vec3 } from '../src/games/basketball/physics/types'

const CFG = DEFAULT_PHYSICS
const O = CFG.launchOrigin
const ANGLE = (CFG.launchAngleDeg * Math.PI) / 180
const RIM = CFG.rim.center

function vel(v: number, vx = 0): Vec3 {
  return { x: vx, y: v * Math.sin(ANGLE), z: v * Math.cos(ANGLE) }
}

function shoot(v: number, vx = 0): ReturnType<typeof simulateShot> {
  return simulateShot({ shotId: `pt-${v}-${vx}`, origin: O, velocity: vel(v, vx) })
}

function findAll(pred: (r: ShotResolution) => boolean): ShotResolution[] {
  const found: ShotResolution[] = []
  for (let v = 5.0; v <= 10.5; v += 0.05) {
    for (const vx of [-0.45, -0.3, -0.15, -0.08, 0, 0.08, 0.15, 0.3, 0.45]) {
      const r = shoot(v, vx).resolution
      if (pred(r)) found.push(r)
    }
  }
  return found
}

describe('GAMEPLAY LAB v2 — PASS-THROUGH (T01–T10)', () => {
  it('T01: swish chính giữa — bóng xuyên lưới, plane data đầy đủ', () => {
    let swish: ShotResolution | null = null
    for (let v = 6.0; v <= 9.0; v += 0.05) {
      const r = shoot(v).resolution
      if (r.outcome === 'swish') {
        swish = r
        break
      }
    }
    expect(swish, 'phải có cú swish trong dải chuẩn').toBeTruthy()
    expect(swish!.plane).toBeDefined()
    expect(swish!.contacts.rim).toBe(false)
    expect(swish!.contacts.board).toBe(false)
    const p = swish!.plane!
    expect(p.point.y).toBeCloseTo(RIM.y, 6)
    expect(Math.hypot(p.point.x - RIM.x, p.point.z - RIM.z)).toBeLessThan(CFG.madeRadius)
    expect(p.vel.y).toBeLessThan(0)
    expect(p.time).toBeGreaterThan(0)
    expect(p.offsetRatio).toBeLessThan(0.5)
    expect(p.sideX).toBe(0)
  })

  it('T02: lệch trái vẫn lọt — plane.x < 0, lưới biến dạng theo lệch trái', () => {
    const found = findAll(
      (r) => r.outcome !== 'miss' && r.plane !== undefined && r.plane.point.x < -0.04
    )
    expect(found.length, 'phải có cú lọt lệch trái').toBeGreaterThan(0)
    const r = found[0]
    expect(r.plane!.sideX).toBe(-1)
    expect(r.plane!.offsetRatio).toBeGreaterThan(0.1)
  })

  it('T03: lệch phải vẫn lọt — plane.x > 0, lưới biến dạng theo lệch phải', () => {
    const found = findAll(
      (r) => r.outcome !== 'miss' && r.plane !== undefined && r.plane.point.x > 0.04
    )
    expect(found.length, 'phải có cú lọt lệch phải').toBeGreaterThan(0)
    const r = found[0]
    expect(r.plane!.sideX).toBe(1)
    expect(r.plane!.offsetRatio).toBeGreaterThan(0.1)
  })

  it('T04: chạm vành rồi vào — có rim collision VÀ plane', () => {
    const found = findAll(
      (r) => r.outcome !== 'miss' && r.contacts.rim && r.plane !== undefined
    )
    expect(found.length, 'phải có cú rim-make').toBeGreaterThan(0)
    expect(found[0].plane!.vel.y).toBeLessThan(0)
  })

  it('T05: chạm bảng rồi vào — board collision xảy ra trước plane', () => {
    const found = findAll(
      (r) => r.outcome !== 'miss' && r.contacts.board && r.plane !== undefined
    )
    expect(found.length, 'phải có cú bank-make').toBeGreaterThan(0)
  })

  it('T06: chạm vành rồi bật ra — miss, KHÔNG plane, không ghi điểm', () => {
    const found = findAll((r) => r.outcome === 'miss' && r.contacts.rim)
    expect(found.length).toBeGreaterThan(0)
    for (const r of found.slice(0, 20)) {
      expect(r.plane).toBeUndefined()
    }
  })

  it('T07: bóng bay quá lệch — miss, không rim, không kích hoạt net', () => {
    const r = shoot(4.2, 0.6).resolution
    expect(r.outcome).toBe('miss')
    expect(r.contacts.rim).toBe(false)
    expect(r.plane).toBeUndefined()
  })

  it('T08: tốc độ cao — physics hợp lệ, không NaN, không xuyên bất thường', () => {
    const sim = shoot(10.5, 0.2)
    const r = sim.resolution
    expect(['swish', 'made', 'miss']).toContain(r.outcome)
    for (const p of sim.trajectory) {
      expect(Number.isFinite(p.x)).toBe(true)
      expect(Number.isFinite(p.y)).toBe(true)
      expect(Number.isFinite(p.z)).toBe(true)
    }
    if (r.outcome !== 'miss') {
      expect(r.plane).toBeDefined()
      expect(r.plane!.point.y).toBeCloseTo(RIM.y, 6)
    }
  })

  it('T09: lọt rổ sau va chạm — animation không bị ngắt (plane luôn có)', () => {
    const madeWithContact = findAll(
      (r) => r.outcome !== 'miss' && (r.contacts.rim || r.contacts.board)
    )
    expect(madeWithContact.length).toBeGreaterThan(0)
    for (const r of madeWithContact) {
      expect(r.plane).toBeDefined()
    }
  })

  it('T10: ném liên tiếp — mỗi cú resolve đúng MỘT lần', () => {
    const a = shoot(7.75, 0)
    const b = shoot(7.9, 0.1)
    expect(a.resolution.shotId).not.toBe(b.resolution.shotId)

    const resolver = new ShotResolver('inv-1', CFG)
    const state: BallState = { pos: { ...O }, vel: vel(7.75) }
    let resolveCount = 0
    for (let i = 0; i < 3000; i++) {
      const prev = { pos: { ...state.pos }, vel: { ...state.vel } }
      state.vel.y -= CFG.gravity * CFG.dt
      state.pos.x += state.vel.x * CFG.dt
      state.pos.y += state.vel.y * CFG.dt
      state.pos.z += state.vel.z * CFG.dt
      const res = resolver.onStep(prev, state, [])
      if (res) resolveCount++
      if (resolver.isResolved) break
    }
    expect(resolveCount).toBe(1)
    const after = resolver.onStep(
      { pos: { ...state.pos }, vel: { ...state.vel } },
      { pos: { ...state.pos }, vel: { ...state.vel } },
      []
    )
    expect(after).toBeNull()
  })

  it('INV: mọi cú lọt rổ đều có plane data đúng chuẩn', () => {
    const scored = findAll((r) => r.outcome !== 'miss')
    expect(scored.length).toBeGreaterThan(5)
    for (const r of scored) {
      expect(r.plane, `shot ${r.shotId} phải có plane`).toBeDefined()
      expect(r.plane!.point.y).toBeCloseTo(RIM.y, 6)
      expect(r.plane!.vel.y).toBeLessThan(0)
    }
  })

  it('INV: mọi miss KHÔNG có plane data (không kích hoạt hiệu ứng lưới)', () => {
    const misses = findAll((r) => r.outcome === 'miss').slice(0, 30)
    expect(misses.length).toBeGreaterThan(5)
    for (const r of misses) {
      expect(r.plane).toBeUndefined()
    }
  })
})
