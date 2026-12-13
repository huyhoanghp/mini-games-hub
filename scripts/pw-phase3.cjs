const { chromium } = require('playwright')

const BASE = process.env.BASE_URL || 'http://localhost:4188/mini-games-hub/'
const results = []

function record(id, desc, ok, evidence) {
  results.push({ id, ok })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${desc}${evidence ? ` [${evidence}]` : ''}`)
}

async function main() {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' })
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  const consoleErrors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => consoleErrors.push(String(err)))

  await page.goto(BASE, { waitUntil: 'networkidle' })
  await page.waitForSelector('.bottom-nav', { timeout: 10000 })
  await page.evaluate(() => window.__mgh)
  const hasBridge = await page.evaluate(() => typeof window.__mgh?.endSession === 'function')
  record('P3-01', 'Debug bridge __mgh sẵn sàng', hasBridge)

  // P3-02: ban đầu — coins 0, chưa có thành tích, wallet trống
  const coins0 = await page.evaluate(() => window.__mgh.getBalance())
  record('P3-02', 'Ban đầu coins = 0', coins0 === 0, `coins=${coins0}`)

  // P3-03: mô phỏng 1 lượt chơi qua session lifecycle (cùng code path như game thật P04+)
  const summary = await page.evaluate(() => {
    return window.__mgh.startSession('basketball', 'endless').then((sessionId) =>
      window.__mgh.endSession(sessionId, {
        gameId: 'basketball',
        mode: 'endless',
        score: 55,
        shotsTaken: 12,
        shotsMade: 5,
        swishes: 2,
        durationSeconds: 90,
        coinsEarned: 45,
        xpEarned: 250
      })
    )
  })
  record(
    'P3-03',
    'Session end → +45 xu game, unlock 3 thành tích, level up',
    summary && summary.coinsAdded === 45 && summary.unlockedAchievements.length === 3 && summary.leveledUp === true && summary.newLevel === 2,
    JSON.stringify({
      coins: summary?.coinsAdded,
      ach: summary?.unlockedAchievements?.map((a) => a.id),
      level: summary?.newLevel
    })
  )

  // P3-04: Home hiển thị coins liên kết (45 game + 10+15+20 thưởng = 90)
  await page.goto(`${BASE}#/home`, { waitUntil: 'networkidle' })
  await page.waitForSelector('.hero-title', { timeout: 5000 })
  await page.waitForTimeout(500)
  const heroText = await page.textContent('.hero-title')
  const homeCoins = await page.locator('.stat-value').first().textContent()
  record(
    'P3-04',
    'Home liên kết: hello + coins 90 + level 2',
    /Player/.test(heroText || '') && /90/.test(homeCoins || ''),
    `hero=${(heroText || '').trim()} coins=${(homeCoins || '').trim()}`
  )

  // P3-05: Rewards — balance 90 + lịch sử ≥ 4 giao dịch (1 earn game + 3 thưởng)
  await page.goto(`${BASE}#/rewards`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  const balance = await page.locator('.stat-value').first().textContent()
  const txCount = await page.locator('.tile').count()
  record(
    'P3-05',
    'Rewards: balance 90 + lịch sử 4 dòng',
    /90/.test(balance || '') && txCount >= 4,
    `balance=${(balance || '').trim()} tx=${txCount}`
  )

  // P3-06: Achievements — 3 unlocked hiển thị
  await page.goto(`${BASE}#/achievements`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  const unlockedChips = await page.locator('.chip-good').count()
  record('P3-06', 'Achievements: 3 unlocked', unlockedChips === 3, `unlocked=${unlockedChips}`)

  // P3-07: Profile — stats liên kết (12 cú ném, 5 trúng, level 2)
  await page.goto(`${BASE}#/profile`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  const stats = await page.locator('.stat-value').allTextContents()
  record(
    'P3-07',
    'Profile stats: 1 lượt chơi / 90s / 12 ném / 5 trúng',
    stats.length >= 4 && stats[0] === '1' && stats[1] === '1m' && stats[2] === '12' && stats[3] === '5',
    JSON.stringify(stats)
  )

  // P3-08: idempotency — endSession cùng sessionId lần 2 → không cộng dồn
  const idem = await page.evaluate(async () => {
    const sid = await window.__mgh.startSession('basketball', 'endless')
    const result = {
      gameId: 'basketball',
      mode: 'endless',
      shotsTaken: 2,
      shotsMade: 1,
      coinsEarned: 6,
      xpEarned: 5,
      durationSeconds: 10
    }
    const first = await window.__mgh.endSession(sid, result)
    const second = await window.__mgh.endSession(sid, result)
    return {
      firstCoins: first.coinsAdded,
      secondAlreadyDone: second.alreadyDone,
      secondCoins: second.coinsAdded,
      balance: await window.__mgh.getBalance()
    }
  })
  record(
    'P3-08',
    'Idempotency: replay cùng session → +6 xu 1 lần duy nhất',
    idem.firstCoins === 6 && idem.secondAlreadyDone === true && idem.secondCoins === 0 && idem.balance === 96,
    JSON.stringify(idem)
  )

  // P3-09: persistence — reload giữ nguyên toàn bộ dữ liệu liên kết
  await page.goto(`${BASE}#/home`, { waitUntil: 'networkidle' })
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForSelector('.hero-sub', { timeout: 10000 })
  await page.waitForTimeout(600)
  const coinsAfterReload = await page.evaluate(() => window.__mgh.getBalance())
  const heroSub = await page.locator('.hero-sub').textContent()
  record(
    'P3-09',
    'Persist sau reload: coins 96 + level 2',
    coinsAfterReload === 96 && /Cấp độ 2|Level 2/.test(heroSub || ''),
    `coins=${coinsAfterReload} hero=${(heroSub || '').trim()}`
  )

  // P3-10: progress campaign — save qua bridge + load lại
  const prog = await page.evaluate(async () => {
    await window.__mgh.saveProgress('basketball', 'level:7', { stars: 3, bestScore: 250 })
    return window.__mgh.loadProgress('basketball', 'level:7')
  })
  record(
    'P3-10',
    'Progress service: save/load round-trip',
    prog && prog.stars === 3 && prog.bestScore === 250,
    JSON.stringify(prog)
  )

  // P3-11: games 02–07 vẫn coming-soon (không gameplay giả)
  await page.goto(`${BASE}#/games`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(400)
  const disabledTiles = await page.locator('.tile[disabled]').count()
  record('P3-11', 'Games 02–07 coming-soon', disabledTiles === 6, `disabled=${disabledTiles}`)

  // P3-13: Settings hiển thị đúng phiên bản app (khớp package.json)
  const pkgVersion = require('../package.json').version
  await page.goto(`${BASE}#/settings`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(500)
  const versionText = await page.locator('[data-testid="app-version"]').textContent()
  record(
    'P3-13',
    'Settings hiển thị version ' + pkgVersion,
    (versionText || '').includes(pkgVersion),
    (versionText || '').trim()
  )

  // P3-14: chưa có bản mới → banner cập nhật KHÔNG hiển thị
  const bannerCount = await page.locator('[data-testid="update-banner"]').count()
  record('P3-14', 'Không có banner cập nhật khi chưa có bản mới', bannerCount === 0, `count=${bannerCount}`)

  // P3-15: 0 console error
  record('P3-15', '0 console error', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '))

  await browser.close()
  const passed = results.filter((r) => r.ok).length
  console.log(`\n=== KẾT QUẢ P03: ${passed}/${results.length} PASS ===`)
  process.exit(passed === results.length ? 0 : 1)
}

main().catch((err) => {
  console.error('E2E crashed:', err)
  process.exit(1)
})
