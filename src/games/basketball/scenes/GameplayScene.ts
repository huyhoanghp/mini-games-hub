import Phaser from 'phaser'
import { stepBall } from '../physics/integrator'
import { resolveCollisions } from '../physics/collisions'
import { ShotResolver, type ShotResolution } from '../physics/hoop'
import { simulateTrajectory } from '../physics/integrator'
import { project, ppm } from '../physics/projection'
import { DEFAULT_PHYSICS, type PhysicsConfig, type Vec3 } from '../physics/types'
import { computeLaunch, type SwipeVector } from '../launch'

export interface GameplaySceneData {
  mode: string
  viewport: { width: number; height: number }
  labels: Record<string, string>
  onResolved: (res: ShotResolution, points: number) => void
  onStats: (stats: { score: number; shots: number; made: number }) => void
}

export function scoreShot(res: ShotResolution): number {
  if (res.outcome === 'swish') return 3
  if (res.outcome === 'made') return 2
  return 0
}

export class GameplayScene extends Phaser.Scene {
  private cfgData!: GameplaySceneData
  private cfg: PhysicsConfig = DEFAULT_PHYSICS
  private ball!: Phaser.GameObjects.Arc
  private courtGfx!: Phaser.GameObjects.Graphics
  private hoopBackGfx!: Phaser.GameObjects.Graphics
  private previewGfx!: Phaser.GameObjects.Graphics
  private rimFrontGfx!: Phaser.GameObjects.Graphics
  private flashText!: Phaser.GameObjects.Text

  private state: 'ready' | 'flying' | 'resetting' = 'ready'
  private simPos: Vec3 = { ...this.cfg.launchOrigin }
  private simVel: Vec3 = { x: 0, y: 0, z: 0 }
  private resolver: ShotResolver = new ShotResolver('live', this.cfg)
  private accumulator = 0
  private score = 0
  private shots = 0
  private made = 0
  private launchVp = { width: window.innerWidth, height: window.innerHeight }
  private detachInput: (() => void) | null = null

  constructor(sceneData: GameplaySceneData) {
    super({ key: 'GameplayScene', active: true })
    this.cfgData = sceneData
  }

  create(): void {
    const { width, height } = this.cfgData.viewport
    this.cameras.main.setBackgroundColor('#101a33')

    this.courtGfx = this.add.graphics().setDepth(0)
    this.hoopBackGfx = this.add.graphics().setDepth(1)
    this.previewGfx = this.add.graphics().setDepth(2)
    this.ball = this.add.circle(0, 0, 10, 0xf97316).setDepth(2.5)
    this.rimFrontGfx = this.add.graphics().setDepth(3)
    this.flashText = this.add
      .text(width / 2, height * 0.3, '', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#fde047'
      })
      .setOrigin(0.5)
      .setDepth(5)
      .setAlpha(0)

    this.drawCourt()
    this.drawHoopBack()
    this.drawRimFront()
    this.syncBall()

    this.detachInput = this.attachInput(this.game.canvas)
    this.events.once('shutdown', () => {
      this.detachInput?.()
      this.detachInput = null
    })
  }

  private attachInput(canvas: HTMLCanvasElement): () => void {
    let startX = 0
    let startY = 0
    let startT = 0
    let active = false

    const toLocal = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: e.clientX - rect.left, y: e.clientY - rect.top }
    }

    const vector = (x: number, y: number, t: number) => {
      const dx = x - startX
      const dy = y - startY
      const duration = Math.max(t - startT, 1)
      const length = Math.hypot(dx, dy)
      return { dx, dy, duration, length, speed: length / duration }
    }

    const down = (e: PointerEvent) => {
      if (this.state !== 'ready') return
      const p = toLocal(e)
      startX = p.x
      startY = p.y
      startT = performance.now()
      active = true
    }

    const move = (e: PointerEvent) => {
      if (!active || this.state !== 'ready') return
      const p = toLocal(e)
      const v = vector(p.x, p.y, performance.now())
      if (v.dy < 0 && v.length >= 40) this.drawPreview(v)
      else this.previewGfx.clear()
    }

    const up = (e: PointerEvent) => {
      if (!active) return
      active = false
      this.previewGfx.clear()
      const p = toLocal(e)
      const v = vector(p.x, p.y, performance.now())
      if (v.dy < 0 && v.length >= 40) this.launch(v)
    }

    const cancel = () => {
      active = false
      this.previewGfx.clear()
    }

    canvas.addEventListener('pointerdown', down)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', cancel)
    canvas.style.touchAction = 'none'

    return () => {
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', cancel)
    }
  }

  private launch(swipe: SwipeVector): void {
    if (this.state !== 'ready') return
    const { velocity } = computeLaunch(swipe, this.launchVp, this.cfg)
    this.simVel = { ...velocity }
    this.simPos = { ...this.cfg.launchOrigin }
    this.resolver = new ShotResolver(`live-${this.shots}`, this.cfg)
    this.accumulator = 0
    this.state = 'flying'
    this.shots++
    this.emitStats()
  }

  private emitStats(): void {
    this.cfgData.onStats({ score: this.score, shots: this.shots, made: this.made })
  }

  override update(_time: number, delta: number): void {
    if (this.state !== 'flying') return
    this.accumulator += Math.min(delta, 100) / 1000
    let resolution: ShotResolution | null = null
    let guard = 0
    while (this.accumulator >= this.cfg.dt && guard < 24) {
      this.accumulator -= this.cfg.dt
      guard++
      const prev = { pos: { ...this.simPos }, vel: { ...this.simVel } }
      stepBall({ pos: this.simPos, vel: this.simVel }, this.cfg)
      const contacts: import('../physics/types').Contact[] = []
      resolveCollisions({ pos: this.simPos, vel: this.simVel }, this.cfg, (c) =>
        contacts.push(c)
      )
      const res = this.resolver.onStep(prev, { pos: this.simPos, vel: this.simVel }, contacts)
      if (res) {
        resolution = res
        break
      }
    }
    this.syncBall()
    if (resolution) this.finishShot(resolution)
  }

  private finishShot(res: ShotResolution): void {
    const points = scoreShot(res)
    this.score += points
    if (res.outcome !== 'miss') this.made++
    this.state = 'resetting'
    this.emitStats()
    this.showFlash(res)
    this.time.delayedCall(700, () => {
      this.simPos = { ...this.cfg.launchOrigin }
      this.simVel = { x: 0, y: 0, z: 0 }
      this.state = 'ready'
      this.syncBall()
    })
    this.cfgData.onResolved(res, points)
  }

  private showFlash(res: ShotResolution): void {
    const labels = this.cfgData.labels
    const text =
      res.outcome === 'swish'
        ? labels.swish
        : res.outcome === 'made'
          ? labels.made
          : labels.miss
    this.flashText.setText(text)
    this.flashText.setAlpha(1)
    this.flashText.y = this.cfgData.viewport.height * 0.3
    this.tweens.add({
      targets: this.flashText,
      alpha: 0,
      y: this.cfgData.viewport.height * 0.26,
      duration: 800,
      ease: 'Power1'
    })
  }

  private syncBall(): void {
    const p = project(this.simPos, this.cfgData.viewport)
    this.ball.setPosition(p.x, p.y)
    this.ball.setRadius(this.cfg.ballRadius * ppm(this.cfgData.viewport) * p.scale * 1.15)
  }

  private drawCourt(): void {
    const { width, height } = this.cfgData.viewport
    const g = this.courtGfx
    g.fillStyle(0x16305c, 1)
    g.fillRect(0, 0, width, height)
    const groundY = height * 0.86
    g.fillStyle(0x1e3a6e, 1)
    g.fillRect(0, groundY - 2, width, height - groundY + 2)
    g.lineStyle(2, 0x2c4f8f, 1)
    g.strokeLineShape(new Phaser.Geom.Line(0, groundY, width, groundY))
    g.lineStyle(2, 0x2c4f8f, 0.8)
    g.strokeLineShape(new Phaser.Geom.Line(width * 0.12, height, width * 0.5, groundY))
    g.strokeLineShape(new Phaser.Geom.Line(width * 0.88, height, width * 0.5, groundY))
  }

  private drawHoopBack(): void {
    const g = this.hoopBackGfx
    const vp = this.cfgData.viewport
    const board = this.cfg.board
    const tl = project({ x: -board.halfWidth, y: board.yMax, z: board.z }, vp)
    const br = project({ x: board.halfWidth, y: board.yMin, z: board.z }, vp)
    g.fillStyle(0xdbe6f5, 0.9)
    g.fillRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y)
    g.lineStyle(2, 0x94a3b8, 1)
    g.strokeRect(tl.x, tl.y, br.x - tl.x, br.y - tl.y)
    const inTop = project({ x: -0.3, y: 3.55, z: board.z }, vp)
    const inBottom = project({ x: 0.3, y: 3.2, z: board.z }, vp)
    g.lineStyle(2, 0xef4444, 0.9)
    g.strokeRect(inTop.x, inTop.y, inBottom.x - inTop.x, inBottom.y - inTop.y)
    const poleTop = project({ x: 0, y: 3.4, z: board.z + 0.1 }, vp)
    const poleBottom = project({ x: 0, y: 0, z: board.z + 0.35 }, vp)
    g.lineStyle(5, 0x475569, 1)
    g.strokeLineShape(new Phaser.Geom.Line(poleTop.x, poleTop.y, poleBottom.x, poleBottom.y))
  }

  private drawRimFront(): void {
    const g = this.rimFrontGfx
    const vp = this.cfgData.viewport
    const rim = this.cfg.rim
    const c = project(rim.center, vp)
    const rx = rim.radius * ppm(vp) * c.scale
    const ry = rx * 0.35
    g.lineStyle(3, 0xf97316, 1)
    g.strokeEllipse(c.x, c.y, rx * 2, ry * 2)
    const front = project({ x: 0, y: rim.center.y, z: rim.center.z - rim.radius }, vp)
    const netBottom = project({ x: 0, y: rim.center.y - 0.42, z: rim.center.z + 0.05 }, vp)
    g.lineStyle(1.5, 0xe2e8f0, 0.85)
    for (let i = -2; i <= 2; i++) {
      const topX = front.x + i * (rx / 2.4)
      const spread = 1 - Math.abs(i) * 0.12
      g.strokeLineShape(
        new Phaser.Geom.Line(
          topX,
          front.y,
          netBottom.x + i * rx * 0.35 * spread,
          netBottom.y
        )
      )
    }
  }

  private drawPreview(swipe: SwipeVector): void {
    const { velocity } = computeLaunch(swipe, this.launchVp, this.cfg)
    const pts = simulateTrajectory(this.cfg.launchOrigin, velocity, this.cfg, 70)
    const g = this.previewGfx
    g.clear()
    g.fillStyle(0xfde047, 0.7)
    for (let i = 0; i < pts.length; i += 6) {
      const p = project(pts[i].pos, this.cfgData.viewport)
      g.fillCircle(p.x, p.y, 2.2)
    }
  }
}
