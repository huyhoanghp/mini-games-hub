import { describe, expect, it } from 'vitest'
import { simulateShot } from './simulation'
import { ShotResolver } from './hoop'
import { DEFAULT_PHYSICS, type BallState } from './types'

const CFG = DEFAULT_PHYSICS
const O = CFG.launchOrigin

function shoot(vx: number, vy: number, vz: number, shotId = 't') {
  return simulateShot({ shotId, origin: O, velocity: { x: vx, y: vy, z: vz } })
}

describe('HOOP — hoop detection state machine (độc lập verifiable)', () => {
  it('HOOP-01: cú ném chuẩn giữa rổ → MADE/SWISH', () => {
    const v = 7.7
    const angle = (CFG.launchAngleDeg * Math.PI) / 180
    const r = shoot(0, v * Math.sin(angle), v * Math.cos(angle))
    expect(['made', 'swish']).toContain(r.resolution.outcome)
  })

  it('HOOP-02: swish = vào rổ KHÔNG chạm vành/bảng', () => {
    const v = 7.7
    const angle = (CFG.launchAngleDeg * Math.PI) / 180
    const r = shoot(0, v * Math.sin(angle), v * Math.cos(angle))
    if (r.resolution.outcome === 'swish') {
      expect(r.resolution.contacts.rim).toBe(false)
      expect(r.resolution.contacts.board).toBe(false)
    } else {
      expect(r.resolution.outcome).toBe('made')
    }
  })

  it('HOOP-03: ném hụt trước rổ (chạm đất) → MISS, không điểm', () => {
    const r = shoot(0, 4.2, 3.4)
    expect(r.resolution.outcome).toBe('miss')
  })

  it('HOOP-04: ném quá strong đập bảng → MISS hoặc MADE kèm board contact', () => {
    const v = 10.5
    const angle = (CFG.launchAngleDeg * Math.PI) / 180
    const r = shoot(0, v * Math.sin(angle), v * Math.cos(angle))
    if (r.resolution.outcome === 'miss') {
      expect(['floor', 'timeout', 'past-hoop-below']).toContain(r.resolution.reason)
    } else {
      expect(r.resolution.contacts.board || r.resolution.contacts.rim).toBe(true)
    }
  })

  it('HOOP-05: chạm vành rồi bật ra → MISS kèm rim contact (rim-only không điểm)', () => {
    const results = []
    for (let v = 6.9; v <= 7.45; v += 0.05) {
      const angle = (CFG.launchAngleDeg * Math.PI) / 180
      const r = shoot(0, v * Math.sin(angle), v * Math.cos(angle))
      if (r.resolution.outcome === 'miss' && r.resolution.contacts.rim) {
        results.push(r)
        break
      }
    }
    expect(results.length).toBe(1)
  })

  it('HOOP-06: lateral lệch trái → MISS (không xuyên rổ)', () => {
    const v = 7.7
    const angle = (CFG.launchAngleDeg * Math.PI) / 180
    const r = shoot(-0.5, v * Math.sin(angle), v * Math.cos(angle))
    expect(r.resolution.outcome).toBe('miss')
  })

  it('HOOP-07: idempotent — resolver chỉ trả kết quả MỘT lần', () => {
    const resolver = new ShotResolver('s1', CFG)
    const prev: BallState = { pos: { x: 0, y: 3.06, z: 4.6 }, vel: { x: 0, y: -2, z: 0 } }
    const curr: BallState = { pos: { x: 0, y: 3.04, z: 4.6 }, vel: { x: 0, y: -2, z: 0 } }
    const first = resolver.onStep(prev, curr, [])
    expect(first?.outcome).toBe('swish')
    expect(resolver.onStep(prev, curr, [])).toBeNull()
    expect(resolver.checkMiss(curr, 10)).toBeNull()
  })

  it('HOOP-08: simulateShot determinism — 2 lần chạy cùng vận tốc', () => {
    const a = shoot(0.12, 6.1, 4.6, 'd1')
    const b = shoot(0.12, 6.1, 4.6, 'd1')
    expect(JSON.stringify(a.trajectory)).toBe(JSON.stringify(b.trajectory))
    expect(a.resolution).toEqual(b.resolution)
  })

  it('HOOP-09: mọi cú ném đều có ĐÚNG 1 kết quả trong giới hạn thời gian', () => {
    for (const v of [4.5, 5.5, 6.5, 7.5, 8.5, 9.5, 10.5]) {
      const angle = (CFG.launchAngleDeg * Math.PI) / 180
      const r = shoot(0, v * Math.sin(angle), v * Math.cos(angle))
      expect(['made', 'swish', 'miss']).toContain(r.resolution.outcome)
      expect(r.elapsed).toBeLessThan(CFG.shotTimeout * 2)
    }
  })

  it('HOOP-10: apex của cú ném vào rổ cao hơn vành (quỹ đạo hợp lý)', () => {
    const v = 7.7
    const angle = (CFG.launchAngleDeg * Math.PI) / 180
    const r = shoot(0, v * Math.sin(angle), v * Math.cos(angle))
    if (r.resolution.outcome !== 'miss') {
      const apex = Math.max(...r.trajectory.map((p) => p.y))
      expect(apex).toBeGreaterThan(CFG.rim.center.y)
    }
  })
})
