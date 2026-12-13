const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const BASE = process.env.BASE_URL || 'https://huyhoanghp.github.io/mini-games-hub/'
const OUT = process.env.AUDIT_DIR ? path.resolve(process.env.AUDIT_DIR) : path.join(__dirname, '..', 'docs', 'audit-screenshots')

async function snap(page, name) {
  await page.screenshot({ path: path.join(OUT, `${name}.jpeg`), type: 'jpeg', quality: 80 })
  console.log('captured', name)
}

async function open(page, hash) {
  await page.goto(`${BASE}#${hash}`, { waitUntil: 'networkidle' })
  await page.waitForTimeout(900)
}

async function phoneSet(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })
  const page = await ctx.newPage()
  await open(page, '/home')
  await snap(page, 'phone-01-home')
  await open(page, '/games')
  await snap(page, 'phone-02-games')
  await open(page, '/basketball')
  await snap(page, 'phone-03-basketball-hub')
  await open(page, '/basketball/play/endless')
  await page.waitForSelector('[data-testid="game-host"] canvas', { timeout: 15000 })
  await page.waitForTimeout(1200)
  await snap(page, 'phone-04-gameplay-idle')
  const canvas = await page.locator('[data-testid="game-host"] canvas').boundingBox()
  const cdp = await ctx.newCDPSession(page)
  const sx = canvas.x + canvas.width / 2
  const sy = canvas.y + canvas.height * 0.86
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: sx, y: sy, id: 1 }] })
  for (let i = 1; i <= 6; i++) {
    await page.waitForTimeout(20)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: sx, y: sy - (450 * i) / 6, id: 1 }]
    })
  }
  await snap(page, 'phone-05-gameplay-aim-preview')
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForTimeout(420)
  await snap(page, 'phone-06-gameplay-flight')
  await page.waitForTimeout(1600)
  await snap(page, 'phone-07-gameplay-after')
  await open(page, '/shop')
  await snap(page, 'phone-08-shop')
  await open(page, '/rewards')
  await snap(page, 'phone-09-rewards')
  await open(page, '/achievements')
  await snap(page, 'phone-10-achievements')
  await open(page, '/settings')
  await snap(page, 'phone-11-settings')
  await ctx.close()
}

async function tabletSet(browser) {
  const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true })
  const page = await ctx.newPage()
  await open(page, '/basketball/play/endless')
  await page.waitForSelector('[data-testid="game-host"] canvas', { timeout: 15000 })
  await page.waitForTimeout(1200)
  await snap(page, 'tablet-portrait-gameplay')
  await ctx.close()

  const ctx2 = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true })
  const page2 = await ctx2.newPage()
  await open(page2, '/basketball/play/endless')
  await page2.waitForSelector('[data-testid="game-host"] canvas', { timeout: 15000 })
  await page2.waitForTimeout(1200)
  await snap(page2, 'tablet-landscape-gameplay')
  await ctx2.close()
}

async function desktopSet(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const page = await ctx.newPage()
  await open(page, '/home')
  await snap(page, 'desktop-01-home')
  await open(page, '/basketball/play/endless')
  await page.waitForSelector('[data-testid="game-host"] canvas', { timeout: 15000 })
  await page.waitForTimeout(1200)
  await snap(page, 'desktop-02-gameplay')
  await ctx.close()
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true })
  const browser = await chromium.launch({ headless: true, channel: 'chrome' })
  await phoneSet(browser)
  await tabletSet(browser)
  await desktopSet(browser)
  await browser.close()
  console.log('DONE — screenshots in docs/audit-screenshots/')
}

main().catch((e) => {
  console.error('audit capture failed:', e)
  process.exit(1)
})
