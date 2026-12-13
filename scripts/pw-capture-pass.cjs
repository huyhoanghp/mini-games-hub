const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const BASE = process.env.BASE_URL || 'http://localhost:4188/mini-games-hub/'
const OUT = path.join(__dirname, '..', 'docs', 'pass-through-frames')

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

async function cdpSwipe(cdp, startX, startY, endX, endY, steps, totalMs) {
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: startX, y: startY, id: 1 }]
  })
  const stepMs = totalMs / steps
  for (let i = 1; i <= steps; i++) {
    const t = i / steps
    await sleep(stepMs)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [
        { x: startX + (endX - startX) * t, y: startY + (endY - startY) * t, id: 1 }
      ]
    })
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true })
  const browser = await chromium.launch({ headless: true, channel: 'chrome' })
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })
  const page = await context.newPage()
  await page.goto(`${BASE}#/basketball/play/endless`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="game-host"] canvas', { timeout: 15000 })
  await page.waitForTimeout(1200)
  const canvas = await page.locator('[data-testid="game-host"] canvas').boundingBox()
  const cdp = await context.newCDPSession(page)
  const sx = canvas.x + canvas.width / 2
  const sy = canvas.y + canvas.height * 0.86

  async function record(tag, dx, len, attempt, wantDelta) {
    const dir = path.join(OUT, `${tag}-${attempt}`)
    fs.mkdirSync(dir, { recursive: true })
    const madeBefore = Number(await page.locator('[data-testid="hud-made"]').textContent())
    const scoreBefore = Number(await page.locator('[data-testid="hud-score"]').textContent())
    await cdpSwipe(cdp, sx, sy, sx + dx, sy - len, 8, 150)
    for (let i = 0; i < 18; i++) {
      await sleep(115)
      await page.screenshot({
        path: path.join(dir, `frame-${String(i).padStart(2, '0')}.jpeg`),
        type: 'jpeg',
        quality: 85
      })
    }
    const madeAfter = Number(await page.locator('[data-testid="hud-made"]').textContent())
    const scoreAfter = Number(await page.locator('[data-testid="hud-score"]').textContent())
    const delta = scoreAfter - scoreBefore
    const scored = madeAfter > madeBefore && delta === wantDelta
    if (!scored) {
      for (let r = 0; r < 4; r++) {
        try {
          fs.rmSync(dir, { recursive: true, force: true })
          break
        } catch {
          await sleep(250)
        }
      }
    }
    console.log(`${tag}-${attempt}: score +${delta} ${scored ? 'KEPT' : 'discarded (want +${wantDelta})'}`)
    return scored
  }

  // SWISH: hiệu chỉnh theo duration CDP thực (~296ms đo từ band) — swish ↔ len 455-462
  const swishLens = [455, 458, 461, 464, 456, 459, 462, 457]
  let swishOk = false
  for (let a = 0; a < swishLens.length && !swishOk; a++) {
    swishOk = await record('swish', 0, swishLens[a], a, 3)
    await sleep(2300)
  }

  // RIM-MAKE: ma trận (len,dx) quanh vùng made+rim từ lab — yêu cầu +2
  const rimMatrix = [
    [450, 6], [454, -12], [454, 12], [458, 6], [462, -6], [458, -12],
    [462, 12], [454, -6], [450, 12], [458, 12], [462, 6], [450, -6]
  ]
  let rimOk = false
  for (let a = 0; a < rimMatrix.length && !rimOk; a++) {
    const [len, dx] = rimMatrix[a]
    rimOk = await record('rim-make', dx, len, a, 2)
    await sleep(2300)
  }

  console.log(`RESULT swish=${swishOk} rimMake=${rimOk}`)
  await browser.close()
  process.exit(swishOk && rimOk ? 0 : 1)
}

main().catch((e) => {
  console.error('capture failed:', e)
  process.exit(1)
})
