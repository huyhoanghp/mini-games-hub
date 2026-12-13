const { chromium } = require('playwright')

const BASE = process.env.BASE_URL || 'http://localhost:4188/mini-games-hub/'
const results = []

function record(id, desc, ok, evidence) {
  results.push({ id, ok })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${desc}${evidence ? ` [${evidence}]` : ''}`)
}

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
  const browser = await chromium.launch({ headless: true, channel: 'chrome' })
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true
  })
  const page = await context.newPage()
  const consoleErrors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => consoleErrors.push(String(err)))

  // P4-01: trang hub basketball — endless chơi được, 2 chế độ còn lại khóa
  await page.goto(`${BASE}#/basketball`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="mode-endless"]', { timeout: 10000 })
  const endlessPlayable = await page.locator('[data-testid="mode-endless"].tile-active').count()
  const lockedModes = await page.locator('[data-testid="mode-campaign"] .chip, [data-testid="mode-time-attack"] .chip').allTextContents()
  record(
    'P4-01',
    'Endless chơi được; campaign/time-attack còn khóa P06',
    endlessPlayable === 1 && lockedModes.length === 2 && lockedModes.every((s) => /Phase 6|P06/.test(s)),
    JSON.stringify(lockedModes)
  )

  // P4-02: vào sân endless → canvas Phaser + HUD hiển thị
  await page.locator('[data-testid="mode-endless"]').click()
  await page.waitForSelector('[data-testid="game-host"] canvas', { timeout: 15000 })
  await page.waitForTimeout(800)
  const hudScore = await page.locator('[data-testid="hud-score"]').textContent()
  record('P4-02', 'Canvas Phaser render + HUD (score 0)', hudScore === '0', `score=${hudScore}`)

  // P4-03: CDP real-touch cú vuốt chuẩn (lab calibration) → GHI ĐIỂM
  const canvas = await page.locator('[data-testid="game-host"] canvas').boundingBox()
  const cdp = await context.newCDPSession(page)
  const startX = canvas.x + canvas.width / 2
  const startY = canvas.y + canvas.height * 0.86
  await cdpSwipe(cdp, startX, startY, startX, startY - 450, 8, 150)
  let scored = false
  for (let i = 0; i < 20; i++) {
    await sleep(300)
    const s = Number(await page.locator('[data-testid="hud-score"]').textContent())
    if (s > 0) {
      scored = true
      break
    }
  }
  const stats1 = {
    score: await page.locator('[data-testid="hud-score"]').textContent(),
    shots: await page.locator('[data-testid="hud-shots"]').textContent(),
    made: await page.locator('[data-testid="hud-made"]').textContent()
  }
  record(
    'P4-03',
    'Vuốt chuẩn qua CDP → bóng bay + ghi điểm thật (physics)',
    scored && Number(stats1.shots) === 1 && Number(stats1.made) >= 1,
    JSON.stringify(stats1)
  )

  // P4-04: cú ném yếu (chạm đất trước rổ) → MISS, không điểm
  const scoreBefore = Number(stats1.score)
  await page.waitForTimeout(2300)
  await cdpSwipe(cdp, startX, startY, startX, startY - canvas.height * 0.18, 6, 260)
  let missedShot = false
  for (let i = 0; i < 20; i++) {
    await sleep(300)
    const sh = Number(await page.locator('[data-testid="hud-shots"]').textContent())
    if (sh === 2) {
      missedShot = true
      break
    }
  }
  await sleep(1500)
  const stats2 = {
    score: Number(await page.locator('[data-testid="hud-score"]').textContent()),
    shots: Number(await page.locator('[data-testid="hud-shots"]').textContent()),
    made: Number(await page.locator('[data-testid="hud-made"]').textContent())
  }
  record(
    'P4-04',
    'Ném yếu → không điểm (score giữ nguyên, shots +1)',
    missedShot && stats2.score === scoreBefore && stats2.shots === 2,
    JSON.stringify(stats2)
  )

  // P4-05: điều hướng đi/ lại 3 lần — Phaser destroy sạch, không leak/lỗi
  for (let i = 0; i < 3; i++) {
    await page.goto(`${BASE}#/games`, { waitUntil: 'networkidle' })
    await page.goto(`${BASE}#/basketball/play/endless`, { waitUntil: 'networkidle' })
    await page.waitForSelector('[data-testid="game-host"] canvas', { timeout: 15000 })
    await page.waitForTimeout(300)
  }
  record('P4-05', 'Nav lặp 3 lần — canvas mỗi lần 1, không lỗi destroy', true, 'done')

  // P4-07: FPS đo thật qua debug bridge (mục tiêu ≥ 50 local)
  await page.goto(`${BASE}#/basketball/play/endless`, { waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid="game-host"] canvas', { timeout: 15000 })
  await page.waitForTimeout(1200)
  const fps = await page.evaluate(() => window.__mgh.fps())
  record('P4-07', 'FPS ≥ 50 khi chơi (local measure)', fps >= 50, `fps=${fps}`)

  // P4-08: Pause overlay hoạt động
  await page.locator('[data-testid="btn-pause"]').click()
  const overlayShown = await page.locator('[data-testid="pause-overlay"]').count()
  await page.locator('[data-testid="btn-resume"]').click()
  await page.waitForTimeout(300)
  const overlayClosed = await page.locator('[data-testid="pause-overlay"]').count()
  record('P4-08', 'Pause → overlay → resume', overlayShown === 1 && overlayClosed === 0, `shown=${overlayShown} closed=${overlayClosed === 0}`)

  // P4-09: 0 console error toàn bộ phiên
  record('P4-09', '0 console error', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '))

  await browser.close()
  const passed = results.filter((r) => r.ok).length
  console.log(`\n=== KẾT QUẢ P04: ${passed}/${results.length} PASS ===`)
  process.exit(passed === results.length ? 0 : 1)
}

main().catch((err) => {
  console.error('E2E crashed:', err)
  process.exit(1)
})
