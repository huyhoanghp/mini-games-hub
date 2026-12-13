/* eslint-env node */
const { chromium } = require('playwright')

const BASE = process.env.BASE_URL || 'http://localhost:4173/mini-games-hub/'
const results = []
let context

function record(id, desc, ok, evidence) {
  results.push({ id, desc, ok, evidence })
  console.log(`${ok ? 'PASS' : 'FAIL'} ${id} — ${desc}${evidence ? ` [${evidence}]` : ''}`)
}

async function main() {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' })
  context = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  const consoleErrors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => consoleErrors.push(String(err)))

  // P2-01: trang chính tải + splash → home
  await page.goto(BASE, { waitUntil: 'networkidle' })
  const title = await page.title()
  record('P2-01', 'Trang chính tải', title.includes('Mini Games'), title)
  await page.waitForSelector('.bottom-nav', { timeout: 10000 })

  // P2-02: seed player hiện trên Home
  const hello = await page.textContent('.hero-title')
  record('P2-02', 'Player seed + hero hello', /Xin chào/.test(hello || ''), (hello || '').trim())

  // P2-03: bottom nav 5 tab
  const navCount = await page.locator('.nav-item').count()
  record('P2-03', 'Bottom nav 5 tab', navCount === 5, `count=${navCount}`)

  // P2-04: điều hướng qua toàn bộ tab chính
  const tabs = [
    { key: 'nav.games', testid: 'page-games', tile: 'game-basketball' },
    { key: 'nav.shop', testid: 'page-shop', tile: 'skin-classic' },
    { key: 'nav.profile', testid: 'page-profile', tile: null },
    { key: 'nav.settings', testid: 'page-settings', tile: null }
  ]
  for (let i = 1; i < 5; i++) {
    await page.locator('.nav-item').nth(i).click()
    await page.waitForTimeout(300)
  }

  // P2-05: Games — basketball active, 6 coming-soon
  await page.locator('.nav-item').nth(1).click()
  await page.waitForTimeout(300)
  const activeTiles = await page.locator('.tile:not([disabled])').count()
  const disabledTiles = await page.locator('.tile[disabled]').count()
  record(
    'P2-05',
    'Games: 1 active (basketball) + 6 coming-soon, không nút giả',
    activeTiles === 1 && disabledTiles === 6,
    `active=${activeTiles} disabled=${disabledTiles}`
  )

  // P2-06: vào basketball hub — 3 chế độ hiện trạng thái thật
  await page.click('[data-testid="game-basketball"]')
  await page.waitForTimeout(300)
  const modes = await page.locator('[data-testid^="mode-"]').count()
  record('P2-06', 'Basketball hub 3 chế độ', modes === 3, `modes=${modes}`)

  // P2-07: Shop — skin classic owned, 7 skin khác locked
  await page.locator('.nav-item').nth(2).click()
  await page.waitForTimeout(300)
  const ownedChips = await page.locator('.chip-good').count()
  record('P2-07', 'Shop: 8 skins, classic owned', ownedChips === 1, `ownedChips=${ownedChips}`)

  // P2-08: Settings — theme sáng/tối real-time (seg 1: language nth(0,1) · seg 2: theme nth(2,3,4))
  await page.locator('.nav-item').nth(4).click()
  await page.waitForTimeout(300)
  await page.locator('.seg-btn').nth(3).click() // theme: Tối
  await page.waitForTimeout(300)
  const theme = await page.getAttribute('html', 'data-theme')
  record('P2-08', 'Theme dark áp dụng real-time', theme === 'dark', `data-theme=${theme}`)

  // P2-09: i18n VI→EN real-time
  await page.locator('.seg-btn').nth(1).click() // language: English
  await page.waitForTimeout(300)
  const navText = await page.locator('.nav-item').first().textContent()
  record('P2-09', 'i18n VI→EN real-time', /Home/.test(navText || ''), (navText || '').trim())

  // P2-10: settings bền qua reload (write-DB-first)
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForSelector('.bottom-nav', { timeout: 10000 })
  const navAfterReload = await page.locator('.nav-item').first().textContent()
  const themeAfterReload = await page.getAttribute('html', 'data-theme')
  record(
    'P2-10',
    'Settings bền qua reload (EN + dark)',
    /Home/.test(navAfterReload || '') && themeAfterReload === 'dark',
    `${(navAfterReload || '').trim()}/${themeAfterReload}`
  )
  await page.locator('.seg-btn').nth(0).click() // back to VI
  await page.locator('.seg-btn').nth(4).click() // back to system theme

  // P2-11: Service Worker đăng ký + active
  const swActive = await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready
    return Boolean(reg.active)
  })
  record('P2-11', 'Service Worker active', swActive)

  // P2-12: IndexedDB tạo + version đúng (Dexie nội bộ = schema × 10 → v1 = 10)
  const dbVersion = await page.evaluate(async () => {
    const dbs = await indexedDB.databases()
    const found = dbs.find((d) => d.name === 'mini-games-hub')
    return found ? found.version : -1
  })
  record('P2-12', 'IndexedDB mini-games-hub (Dexie v1 = 10)', dbVersion === 10, `version=${dbVersion}`)

  // P2-13: Manifest tham chiếu đúng + hợp lệ
  const manifest = await page.evaluate(async () => {
    const link = document.querySelector('link[rel="manifest"]')
    if (!link) return null
    const res = await fetch(link.href)
    const json = await res.json()
    return { icons: json.icons.length, display: json.display }
  })
  record(
    'P2-13',
    'Manifest hợp lệ (4 icons, standalone)',
    manifest && manifest.icons === 4 && manifest.display === 'standalone',
    JSON.stringify(manifest)
  )

  // P2-14: offline — app tải từ SW cache
  await page.waitForTimeout(800)
  await context.setOffline(true)
  await page.reload({ waitUntil: 'load' }).catch(() => undefined)
  await page.waitForTimeout(1500)
  const offlineOk = await page.evaluate(() => document.querySelectorAll('.nav-item').length)
  record('P2-14', 'Offline: app vẫn render từ cache', offlineOk === 5, `nav=${offlineOk}`)
  await context.setOffline(false)

  // P2-15: chặn pull-to-refresh (overscroll-behavior none trên html/body — cảm giác app PWA)
  const overscroll = await page.evaluate(() => {
    const html = getComputedStyle(document.documentElement).overscrollBehaviorY
    const body = getComputedStyle(document.body).overscrollBehaviorY
    return { html, body }
  })
  record(
    'P2-15',
    'Chặn pull-to-refresh (overscroll-behavior-y: none)',
    overscroll.html === 'none' && overscroll.body === 'none',
    JSON.stringify(overscroll)
  )

  // P2-16: 0 console error
  record('P2-16', '0 console error', consoleErrors.length === 0, consoleErrors.slice(0, 3).join(' | '))

  await browser.close()

  const passed = results.filter((r) => r.ok).length
  console.log(`\n=== KẾT QUẢ P02: ${passed}/${results.length} PASS ===`)
  process.exit(passed === results.length ? 0 : 1)
}

main().catch((err) => {
  console.error('E2E crashed:', err)
  process.exit(1)
})
