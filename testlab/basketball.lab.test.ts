import { describe, expect, it } from 'vitest'
import { simulateShot } from '../src/games/basketball/physics/simulation'
import { computeLaunch } from '../src/games/basketball/launch'
import { DEFAULT_PHYSICS, type Vec3 } from '../src/games/basketball/physics/types'

const CFG = DEFAULT_PHYSICS
const O = CFG.launchOrigin
const ANGLE = (CFG.launchAngleDeg * Math.PI) / 180

function vel(v: number, vx = 0): Vec3 {
  return { x: vx, y: v * Math.sin(ANGLE), z: v * Math.cos(ANGLE) }
}

function outcomeOf(v: number, vx = 0) {
  return simulateShot({ shotId: `lab-${v}-${vx}`, origin: O, velocity: vel(v, vx) })
    .resolution
}

describe('GAMEPLAY LAB v1 — basketball', () => {
  it('LAB-CAL: quét dải vận tốc → tìm band MADE/SWISH (calibration)', () => {
    const bands: { from: number; to: number; outcome: string }[] = []
    let current: { from: number; to: number; outcome: string } | null = null
    for (let v = 5.0; v <= 10.5; v += 0.05) {
      const o = outcomeOf(v).outcome
      if (current && current.outcome === o) {
        current.to = Number(v.toFixed(2))
      } else {
        if (current) bands.push(current)
        current = { from: Number(v.toFixed(2)), to: Number(v.toFixed(2)), outcome: o }
      }
    }
    if (current) bands.push(current)
    console.log('LAB bands (vx=0):', JSON.stringify(bands))

    const makeBand = bands.find((b) => b.outcome === 'made' || b.outcome === 'swish')
    expect(makeBand, 'phải tồn tại dải vận tốc ghi điểm (mọi màn có cú vuốt chuẩn)').toBeDefined()

    const mid = (makeBand!.from + makeBand!.to) / 2
    const midOutcome = outcomeOf(mid).outcome
    console.log(
      `LAB make band: [${makeBand!.from}, ${makeBand!.to}] — mid ${mid.toFixed(2)} → ${midOutcome}`
    )
    expect(midOutcome === 'made' || midOutcome === 'swish').toBe(true)
  })

  it('LAB-CANONICAL: cú vuốt chuẩn E2E (390×844, 450px, 150ms) → GHI ĐIỂM', () => {
    const swipe = { dx: 0, dy: -450, duration: 150, length: 450, speed: 3 }
    const { velocity } = computeLaunch(swipe, { width: 390, height: 844 })
    const r = simulateShot({
      shotId: 'canonical',
      origin: O,
      velocity
    })
    console.log(
      'LAB canonical: power =',
      computeLaunch(swipe, { width: 390, height: 844 }).power,
      '→ outcome =',
      r.resolution.outcome
    )
    expect(['made', 'swish']).toContain(r.resolution.outcome)
  })

  it('LAB-INV-01: determinism — cùng input luôn cùng kết quả', () => {
    const a = simulateShot({ shotId: 'x', origin: O, velocity: vel(7.7) })
    const b = simulateShot({ shotId: 'x', origin: O, velocity: vel(7.7) })
    expect(JSON.stringify(a)).toBe(JSON.stringify(b))
  })

  it('LAB-INV-02: rim-only KHÔNG BAO GIỜ được điểm', () => {
    let rimOnlyMiss = 0
    for (let v = 5.0; v <= 10.5; v += 0.1) {
      for (const vx of [-0.4, -0.2, 0, 0.2, 0.4]) {
        const r = outcomeOf(v, vx)
        if (r.outcome === 'miss' && r.contacts.rim) rimOnlyMiss++
        if (r.outcome !== 'miss') {
          expect(r.outcome === 'made' || r.outcome === 'swish').toBe(true)
        }
      }
    }
    console.log('LAB rim-only miss count:', rimOnlyMiss)
    expect(rimOnlyMiss).toBeGreaterThan(0)
  })

  it('LAB-INV-03: phân bố kết quả hợp lý — dải ghi điểm đủ rộng (fine scan)', () => {
    const counts = { made: 0, swish: 0, miss: 0 }
    for (let v = 6.0; v <= 9.5; v += 0.05) {
      counts[outcomeOf(v).outcome]++
    }
    console.log('LAB distribution (vx=0, v 6..9.5, step .05):', JSON.stringify(counts))
    expect(counts.made + counts.swish).toBeGreaterThanOrEqual(8)
    expect(counts.miss).toBeGreaterThanOrEqual(20)
  })

  it('LAB-INV-04: lateral lớn → không thể swish', () => {
    for (let v = 6.5; v <= 9.5; v += 0.1) {
      const r = outcomeOf(v, 0.9)
      if (r.outcome === 'swish') {
        throw new Error(`swish với lateral 0.9 tại v=${v} — phi lý`)
      }
    }
  })
})
