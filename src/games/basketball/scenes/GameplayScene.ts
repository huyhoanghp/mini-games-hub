import Phaser from 'phaser'
import { stepBall, simulateTrajectory } from '../physics/integrator'
import { resolveCollisions } from '../physics/collisions'
import { ShotResolver, type ShotResolution } from '../physics/hoop'
import { project, ppm } from '../physics/projection'
import { DEFAULT_PHYSICS, type PhysicsConfig, type Vec3 } from '../physics/types'
import { computeLaunch, type SwipeVector } from '../launch'
import { ensureAudio, playSfx, refreshVolumes } from '../audio/sfx'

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

const CONFETTI_COLORS = [0xfde047, 0xff5a1f, 0x37e0c8, 0x5fa8ff, 0xffffff]

interface NetPoint {
  x: number
  y: number
  px: number
  py: number
  pinned: boolean
}

interface Particle {
  img: Phaser.GameObjects.Image
  vx: number
  vy: number
  life: number
  ttl: number
  spin: number
}

export class GameplayScene extends Phaser.Scene {
  private cfgData!: GameplaySceneData
  private cfg: PhysicsConfig = DEFAULT_PHYSICS
  private ballBase!: Phaser.GameObjects.Image
  private ballSeams!: Phaser.GameObjects.Image
  private shadowImg!: Phaser.GameObjects.Image
  private bgImg!: Phaser.GameObjects.Image
  private hoopBackImg!: Phaser.GameObjects.Image
  private rimBackImg!: Phaser.GameObjects.Image
  private rimFrontImg!: Phaser.GameObjects.Image
  private poleGfx!: Phaser.GameObjects.Graphics
  private netGfx!: Phaser.GameObjects.Graphics
  private previewGfx!: Phaser.GameObjects.Graphics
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

  private net: NetPoint[] = []
  private rimShakeT = 0
  private boardShakeT = 0
  private spin = 0
  private trail: { img: Phaser.GameObjects.Image; ttl: number }[] = []
  private trailClock = 0
  private particles: Particle[] = []
  private cameraFramed = false

  constructor(sceneData: GameplaySceneData) {
    super({ key: 'GameplayScene', active: true })
    this.cfgData = sceneData
  }

  preload(): void {
    const base = import.meta.env.BASE_URL
    const vp = this.cfgData.viewport
    const portrait = vp.height >= vp.width
    this.load.image('bg', base + (portrait ? 'game/arena-bg-portrait.jpeg' : 'game/arena-bg-landscape.jpeg'))
    this.load.image('hoop-back', base + 'game/hoop-back.png')
    this.load.image('rim-front', base + 'game/rim-front.png')
    this.load.image('rim-back', base + 'game/rim-back.png')
    this.load.image('ball-base', base + 'game/ball-base.png')
    this.load.image('ball-seams', base + 'game/ball-seams.png')
    this.load.image('shadow', base + 'game/shadow.png')
    this.load.image('particle', base + 'game/particle-soft.png')
  }

  create(): void {
    const { width, height } = this.cfgData.viewport
    this.cameras.main.setBackgroundColor('#0e1630')

    this.bgImg = this.add.image(width / 2, height / 2, 'bg').setDepth(0)
    const cover = Math.max(width / this.bgImg.width, height / this.bgImg.height)
    this.bgImg.setScale(cover)

    this.poleGfx = this.add.graphics().setDepth(1)
    this.hoopBackImg = this.add.image(0, 0, 'hoop-back').setOrigin(0, 0).setDepth(1.2)
    this.rimBackImg = this.add.image(0, 0, 'rim-back').setOrigin(0.5, 0.5).setDepth(1.6)
    this.shadowImg = this.add.image(0, 0, 'shadow').setDepth(1.8)
    this.ballBase = this.add.image(0, 0, 'ball-base').setDepth(2.5)
    this.ballSeams = this.add.image(0, 0, 'ball-seams').setDepth(2.6)
    this.rimFrontImg = this.add.image(0, 0, 'rim-front').setOrigin(0.5, 0.5).setDepth(3)
    this.netGfx = this.add.graphics().setDepth(3.1)
    this.previewGfx = this.add.graphics().setDepth(2.8)
    this.flashText = this.add
      .text(width / 2, height * 0.34, '', {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '34px',
        fontStyle: 'bold',
        color: '#fde047',
        stroke: '#0a1128',
        strokeThickness: 6
      })
      .setOrigin(0.5)
      .setDepth(5)
      .setAlpha(0)

    this.layoutHoop()
    this.initNet()
    this.syncBall()
    this.drawNet()

    this.detachInput = this.attachInput(this.game.canvas)
    this.events.once('shutdown', () => {
      this.detachInput?.()
      this.detachInput = null
    })

    void refreshVolumes(true)

    if (!this.cameraFramed) {
      this.cameraFramed = true
      this.cameras.main.setZoom(1.15)
      this.cameras.main.centerOn(width / 2, height * 0.62)
    }
  }

  /* ---------- HOOP LAYOUT ---------- */

  private layoutHoop(): void {
    const vp = this.cfgData.viewport
    const board = this.cfg.board
    const tl = project({ x: -board.halfWidth, y: board.yMax, z: board.z }, vp)
    const br = project({ x: board.halfWidth, y: board.yMin, z: board.z }, vp)
    const boardW = br.x - tl.x
    const scale = boardW / 380
    this.hoopBackImg.setDisplaySize(460 * scale, 350 * scale)
    this.hoopBackImg.setPosition(tl.x - 40 * scale, tl.y - 20 * scale)

    const poleTopX = (tl.x + br.x) / 2
    const poleTopY = tl.y + 292 * scale
    const poleBase = project({ x: 0, y: 0, z: board.z + 0.12 }, vp)
    const g = this.poleGfx
    g.clear()
    const pw = Math.max(10, 22 * scale)
    g.fillStyle(0x39445c, 1)
    g.fillRect(poleTopX - pw / 2, poleTopY, pw, poleBase.y - poleTopY)
    g.fillStyle(0x5a6a8c, 1)
    g.fillRect(poleTopX - pw / 2 + pw * 0.18, poleTopY, pw * 0.3, poleBase.y - poleTopY)
    g.fillStyle(0x101a33, 0.85)
    g.fillEllipse(poleTopX, poleBase.y, pw * 4.4, 12 * scale)
    g.fillStyle(0x45526e, 1)
    g.fillRect(poleTopX - pw * 1.1, poleTopY, pw * 2.2, 8 * scale)

    const rim = this.cfg.rim
    const c = project(rim.center, vp)
    const rx = rim.radius * ppm(vp) * c.scale
    const k = rx / 148
    const imgW = 340 * k
    const imgH = 190 * k
    this.rimBackImg.setDisplaySize(imgW, imgH).setPosition(c.x, c.y)
    this.rimFrontImg.setDisplaySize(imgW, imgH).setPosition(c.x, c.y)
    this.rimRx = rx
    this.rimCy = c.y
    this.rimCx = c.x
  }

  private rimRx = 40
  private rimCy = 0
  private rimCx = 0

  /* ---------- NET (verlet) ---------- */

  private initNet(): void {
    const COLS = 8
    const ROWS = 5
    this.net = []
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const p = this.netAnchor(c, r, COLS)
        this.net.push({ x: p.x, y: p.y, px: p.x, py: p.y, pinned: r === 0 })
      }
    }
  }

  private netAnchor(c: number, r: number, COLS: number): { x: number; y: number } {
    const ang = (c / COLS) * Math.PI * 2 + Math.PI / COLS
    const shrink = 1 - r * 0.085
    const seg = this.rimRx * 0.34
    return {
      x: this.rimCx + Math.cos(ang) * this.rimRx * 0.94 * shrink,
      y: this.rimCy + Math.sin(ang) * this.rimRx * 0.30 * shrink + r * seg
    }
  }

  private stepNet(dt: number): void {
    const COLS = 8
    const ROWS = 5
    const gravity = 900
    const damping = 0.985
    const bx = this.ballBase.x
    const by = this.ballBase.y
    const br = this.ballBase.displayWidth / 2
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const p = this.net[r * COLS + c]
        if (p.pinned) {
          const a = this.netAnchor(c, r, COLS)
          p.x = a.x
          p.y = a.y
          continue
        }
        const vx = (p.x - p.px) * damping
        const vy = (p.y - p.py) * damping
        p.px = p.x
        p.py = p.y
        p.x += vx
        p.y += vy + gravity * dt * dt
        const dx = p.x - bx
        const dy = p.y - by
        const d = Math.hypot(dx, dy)
        const minD = br + 4
        if (d < minD && d > 0.001) {
          const push = (minD - d) * 0.6
          p.x += (dx / d) * push
          p.y += (dy / d) * push + Math.min(Math.abs(this.simVel.y) * 0.12, 3)
        }
      }
    }
    for (let iter = 0; iter < 3; iter++) {
      for (let r = 0; r < ROWS - 1; r++) {
        for (let c = 0; c < COLS; c++) {
          const a = this.net[r * COLS + c]
          const b = this.net[(r + 1) * COLS + c]
          this.constrain(a, b, this.rimRx * 0.34)
          const b2 = this.net[(r + 1) * COLS + ((c + 1) % COLS)]
          this.constrain(a, b2, this.rimRx * 0.36)
        }
      }
      for (let c = 0; c < COLS; c++) {
        for (let r = 1; r < ROWS; r++) {
          const a = this.net[r * COLS + c]
          const b = this.net[r * COLS + ((c + 1) % COLS)]
          this.constrain(a, b, this.rimRx * 0.3)
        }
      }
    }
  }

  private constrain(a: NetPoint, b: NetPoint, rest: number): void {
    const dx = b.x - a.x
    const dy = b.y - a.y
    const d = Math.hypot(dx, dy) || 0.0001
    const diff = (d - rest) / d
    if (a.pinned && b.pinned) return
    if (a.pinned) {
      b.x -= dx * diff
      b.y -= dy * diff
    } else if (b.pinned) {
      a.x += dx * diff
      a.y += dy * diff
    } else {
      a.x += dx * diff * 0.5
      a.y += dy * diff * 0.5
      b.x -= dx * diff * 0.5
      b.y -= dy * diff * 0.5
    }
  }

  private drawNet(): void {
    const COLS = 8
    const ROWS = 5
    const g = this.netGfx
    g.clear()
    g.lineStyle(2, 0xf4f7ff, 0.85)
    for (let r = 0; r < ROWS - 1; r++) {
      for (let c = 0; c < COLS; c++) {
        const a = this.net[r * COLS + c]
        const b = this.net[(r + 1) * COLS + c]
        const b2 = this.net[(r + 1) * COLS + ((c + 1) % COLS)]
        g.lineBetween(a.x, a.y, b.x, b.y)
        g.lineBetween(a.x, a.y, b2.x, b2.y)
      }
    }
    g.lineStyle(1.5, 0xf4f7ff, 0.5)
    for (let r = 1; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const a = this.net[r * COLS + c]
        const b = this.net[r * COLS + ((c + 1) % COLS)]
        g.lineBetween(a.x, a.y, b.x, b.y)
      }
    }
  }

  /* ---------- INPUT ---------- */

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
      ensureAudio()
      void refreshVolumes()
      if (this.state !== 'ready') return
      const p = toLocal(e)
      startX = p.x
      startY = p.y
      startT = performance.now()
      active = true
      this.zoomTo(1.22, 200)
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

  private zoomTo(z: number, ms: number): void {
    this.cameras.main.zoomTo(z, ms, 'Sine.easeOut')
    const cy = z >= 1.2 ? this.cfgData.viewport.height * 0.62 : this.cfgData.viewport.height * 0.5
    this.cameras.main.pan(this.cfgData.viewport.width / 2, cy, ms, 'Sine.easeOut')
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
    this.spin = 0
    this.emitStats()
    playSfx('throw')
    this.zoomTo(1.0, 320)
  }

  private emitStats(): void {
    this.cfgData.onStats({ score: this.score, shots: this.shots, made: this.made })
  }

  /* ---------- UPDATE ---------- */

  override update(_time: number, delta: number): void {
    const dt = Math.min(delta, 100) / 1000
    if (this.state === 'flying') {
      this.accumulator += dt
      let resolution: ShotResolution | null = null
      let guard = 0
      while (this.accumulator >= this.cfg.dt && guard < 48) {
        this.accumulator -= this.cfg.dt
        guard++
        const prev = { pos: { ...this.simPos }, vel: { ...this.simVel } }
        stepBall({ pos: this.simPos, vel: this.simVel }, this.cfg)
        const contacts: import('../physics/types').Contact[] = []
        resolveCollisions({ pos: this.simPos, vel: this.simVel }, this.cfg, (c) => {
          contacts.push(c)
          this.onContactFx(c.kind)
        })
        const res = this.resolver.onStep(prev, { pos: this.simPos, vel: this.simVel }, contacts)
        if (res) {
          resolution = res
          break
        }
      }
      this.spin -= dt * 9
      this.updateTrail(dt)
      this.syncBall()
      if (resolution) this.finishShot(resolution)
    }
    this.rimShakeT = Math.max(0, this.rimShakeT - dt)
    this.boardShakeT = Math.max(0, this.boardShakeT - dt)
    this.applyShake()
    this.stepNet(Math.min(dt, 1 / 30))
    this.drawNet()
    this.updateParticles(dt)
  }

  private onContactFx(kind: 'rim' | 'board' | 'floor'): void {
    if (kind === 'rim') {
      this.rimShakeT = 0.16
      playSfx('rim')
      this.spawnParticles(this.rimCx, this.rimCy + 4, 6, 0xfff3c4, 130)
      this.cameras.main.shake(110, 0.0035)
    } else if (kind === 'board') {
      this.boardShakeT = 0.14
      playSfx('board')
      this.spawnParticles(this.rimCx, this.rimCy - 40, 5, 0xdbe6f5, 110)
    } else {
      playSfx('bounce')
      this.ballBase.setScale(this.ballBase.scaleX * 1.0, this.ballBase.scaleY * 0.82)
      this.time.delayedCall(90, () => this.ballBase.setScale(1, 1))
      this.ballSeams.setScale(this.ballSeams.scaleX * 1.0, this.ballSeams.scaleY * 0.82)
      this.time.delayedCall(90, () => this.ballSeams.setScale(1, 1))
    }
  }

  private finishShot(res: ShotResolution): void {
    const points = scoreShot(res)
    this.score += points
    if (res.outcome !== 'miss') {
      this.made++
      playSfx('net')
      this.spawnParticles(this.rimCx, this.rimCy + this.rimRx * 0.4, 16, 0, 210)
      if (res.outcome === 'swish') {
        playSfx('perfect')
        this.cameras.main.shake(60, 0.002)
      }
    }
    this.state = 'resetting'
    this.emitStats()
    this.showFlash(res)
    this.time.delayedCall(760, () => {
      this.simPos = { ...this.cfg.launchOrigin }
      this.simVel = { x: 0, y: 0, z: 0 }
      this.state = 'ready'
      this.syncBall()
      this.zoomTo(1.15, 300)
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
    this.flashText.setScale(1.35)
    this.flashText.y = this.cfgData.viewport.height * 0.34
    this.tweens.add({
      targets: this.flashText,
      alpha: 0,
      scale: 1,
      y: this.cfgData.viewport.height * 0.3,
      duration: 850,
      ease: 'Power2'
    })
  }

  /* ---------- RENDER SYNC ---------- */

  private syncBall(): void {
    const vp = this.cfgData.viewport
    const p = project(this.simPos, vp)
    const r = this.cfg.ballRadius * ppm(vp) * p.scale * 1.2
    this.ballBase.setPosition(p.x, p.y).setDisplaySize(r * 2, r * 2)
    this.ballSeams.setPosition(p.x, p.y).setDisplaySize(r * 2, r * 2)
    this.ballSeams.setRotation(this.spin)
    const sp = project({ x: this.simPos.x, y: 0, z: this.simPos.z }, vp)
    const shadowW = r * 2 * Phaser.Math.Clamp(1.7 - this.simPos.y * 0.16, 0.7, 1.7)
    this.shadowImg
      .setPosition(sp.x, sp.y)
      .setDisplaySize(shadowW, shadowW * 0.36)
      .setAlpha(Phaser.Math.Clamp(0.5 - this.simPos.y * 0.08, 0.1, 0.5))
  }

  private updateTrail(dt: number): void {
    this.trailClock += dt
    const speed = Math.hypot(this.simVel.x, this.simVel.y, this.simVel.z)
    if (this.trailClock > 0.028 && speed > 4.5) {
      this.trailClock = 0
      const ghost = this.add
        .image(this.ballBase.x, this.ballBase.y, 'ball-base')
        .setDisplaySize(this.ballBase.displayWidth * 0.92, this.ballBase.displayHeight * 0.92)
        .setDepth(2.3)
        .setAlpha(0.22)
        .setTint(0xffa04d)
      this.trail.push({ img: ghost, ttl: 0.22 })
    }
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const t = this.trail[i]
      t.ttl -= dt
      t.img.setAlpha(Math.max(t.ttl / 0.22, 0) * 0.22)
      if (t.ttl <= 0) {
        t.img.destroy()
        this.trail.splice(i, 1)
      }
    }
  }

  private spawnParticles(x: number, y: number, count: number, tint: number, speed: number): void {
    for (let i = 0; i < count; i++) {
      const img = this.add.image(x, y, 'particle').setDepth(4).setDisplaySize(10, 10)
      if (tint === 0) img.setTint(CONFETTI_COLORS[i % CONFETTI_COLORS.length])
      else img.setTint(tint)
      const ang = Math.random() * Math.PI * 2
      const v = speed * (0.5 + Math.random() * 0.7)
      this.particles.push({
        img,
        vx: Math.cos(ang) * v,
        vy: Math.sin(ang) * v - speed * 0.5,
        life: 0,
        ttl: 0.55 + Math.random() * 0.35,
        spin: (Math.random() - 0.5) * 10
      })
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i]
      p.life += dt
      p.vy += 620 * dt
      p.img.x += p.vx * dt
      p.img.y += p.vy * dt
      p.img.rotation += p.spin * dt
      p.img.setAlpha(Math.max(0, 1 - p.life / p.ttl))
      if (p.life >= p.ttl) {
        p.img.destroy()
        this.particles.splice(i, 1)
      }
    }
  }

  private applyShake(): void {
    const rimOff = this.rimShakeT > 0 ? Math.sin(this.rimShakeT * 70) * 3.2 : 0
    const boardOff = this.boardShakeT > 0 ? Math.sin(this.boardShakeT * 60) * 2.2 : 0
    this.rimFrontImg.y = this.rimCy + rimOff
    this.rimBackImg.y = this.rimCy + rimOff * 0.8
    this.hoopBackImg.x = this.hoopBackImg.x + boardOff * 0.06
  }

  private drawPreview(swipe: SwipeVector): void {
    const { velocity } = computeLaunch(swipe, this.launchVp, this.cfg)
    const pts = simulateTrajectory(this.cfg.launchOrigin, velocity, this.cfg, 90)
    const g = this.previewGfx
    g.clear()
    g.fillStyle(0xfde047, 0.75)
    for (let i = 0; i < pts.length; i += 7) {
      const p = project(pts[i].pos, this.cfgData.viewport)
      g.fillCircle(p.x, p.y, 2.6)
    }
    const end = project(pts[pts.length - 1].pos, this.cfgData.viewport)
    g.fillStyle(0xfde047, 0.95)
    g.fillCircle(end.x, end.y, 4.5)
    g.lineStyle(2, 0xfde047, 0.9)
    g.strokeCircle(end.x, end.y, 8)
  }

  /* ---------- PAUSE ---------- */

  pauseGame(): void {
    if (!this.scene.isPaused()) this.scene.pause()
  }

  resumeGame(): void {
    if (this.scene.isPaused()) this.scene.resume()
  }

  applyViewport(w: number, h: number): void {
    if (!this.bgImg) return
    this.cfgData.viewport.width = w
    this.cfgData.viewport.height = h
    this.scale.resize(w, h)
    this.bgImg.setPosition(w / 2, h / 2)
    const cover = Math.max(w / this.bgImg.width, h / this.bgImg.height)
    this.bgImg.setScale(cover)
    this.flashText.setPosition(w / 2, h * 0.34)
    this.layoutHoop()
    this.initNet()
    this.syncBall()
  }
}
