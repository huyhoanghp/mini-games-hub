import sharp from 'sharp'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT = path.resolve(__dirname, '..', 'public', 'game')
fs.mkdirSync(OUT, { recursive: true })

function mulberry32(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

async function render(name, svg, opts = {}) {
  const img = sharp(Buffer.from(svg))
  if (opts.jpeg) await img.jpeg({ quality: 88 }).toFile(path.join(OUT, name))
  else await img.png().toFile(path.join(OUT, name))
  const kb = Math.round(fs.statSync(path.join(OUT, name)).size / 1024)
  console.log(`✓ ${name} (${kb} KB)`)
}

/* ---------- ARENA BACKGROUND ---------- */
// Chiều dọc phối cảnh: horizonY, sàn từ horizon tới đáy. Rổ gắn quanh (hoopX, boardTopY).
function arenaSvg(W, H, horizonY, hoopX, boardBottomY, floorTopExtra) {
  const rand = mulberry32(42)
  const floorTop = boardBottomY + floorTopExtra
  const vpX = W / 2
  const ledY = floorTop - Math.round((floorTop - H * 0.05) * 0.5)
  const crowdBot = ledY - 10

  // Khán giả: dãy silhouette ngay trên LED banner + điểm màu áo
  let crowd = ''
  const rows = [
    { y: crowdBot - 34, h: 30, alpha: 0.42 },
    { y: crowdBot - 52, h: 38, alpha: 0.55 },
    { y: crowdBot - 76, h: 46, alpha: 0.68 },
    { y: crowdBot - 106, h: 52, alpha: 0.8 }
  ]
  const shirtColors = ['#4a5f8f', '#8f4a4a', '#4a8f6b', '#8f7a4a', '#5f4a8f', '#3d507a']
  for (const r of rows) {
    let x = -10
    while (x < W + 10) {
      const w = 30 + rand() * 26
      crowd += `<ellipse cx="${(x + w / 2).toFixed(1)}" cy="${r.y + r.h * 0.55}" rx="${(w / 2).toFixed(1)}" ry="${(r.h * 0.62).toFixed(1)}" fill="#141d3a" opacity="${r.alpha}"/>`
      crowd += `<circle cx="${(x + w / 2 + (rand() * 6 - 3)).toFixed(1)}" cy="${r.y + 2}" r="${(r.h * 0.3).toFixed(1)}" fill="#1a2547" opacity="${Math.min(r.alpha + 0.12, 0.95)}"/>`
      if (rand() > 0.7) {
        crowd += `<rect x="${(x + w * 0.2).toFixed(1)}" y="${(r.y + r.h * 0.3).toFixed(1)}" width="${(w * 0.6).toFixed(1)}" height="${(r.h * 0.55).toFixed(1)}" rx="3" fill="${shirtColors[Math.floor(rand() * shirtColors.length)]}" opacity="0.35"/>`
      }
      x += w + 4 + rand() * 8
    }
  }

  // LED banner: dash glow trên dải tối
  let led = ''
  const dashColors = ['#37e0c8', '#ff9f43', '#37e0c8', '#5fa8ff']
  for (let x = 0; x < W; x += 34) {
    const c = dashColors[Math.floor(x / 34) % dashColors.length]
    led += `<rect x="${x + 5}" y="${ledY}" width="22" height="9" rx="4.5" fill="${c}" opacity="0.8"/>`
  }

  // Bảng quảng cáo viền sân (ngay trên đường cầu khổ xa)
  const adH = Math.round((floorTop - ledY) * 0.36)
  const adY = floorTop - adH
  let ads = `<rect x="0" y="${adY}" width="${W}" height="${adH}" fill="#101a38"/>`
  const adPanels = Math.max(6, Math.round(W / 130))
  const pw = W / adPanels
  for (let i = 0; i < adPanels; i++) {
    const px = i * pw
    const bg = i % 2 === 0 ? '#16305c' : '#0e1630'
    const mark = i % 3 === 0 ? '#ff9f43' : i % 3 === 1 ? '#37e0c8' : '#5fa8ff'
    ads += `<rect x="${px + 2}" y="${adY + 2}" width="${pw - 4}" height="${adH - 4}" fill="${bg}"/>`
    ads += `<circle cx="${px + pw * 0.5}" cy="${adY + adH * 0.5}" r="${adH * 0.26}" fill="none" stroke="${mark}" stroke-width="4" opacity="0.75"/>`
    if (i % 2 === 0) {
      ads += `<line x1="${px + pw * 0.22}" y1="${adY + adH * 0.78}" x2="${px + pw * 0.78}" y2="${adY + adH * 0.22}" stroke="${mark}" stroke-width="4" opacity="0.5"/>`
    }
    ads += `<line x1="${px}" y1="${adY}" x2="${px}" y2="${floorTop}" stroke="#050a1c" stroke-width="3" opacity="0.8"/>`
  }
  ads += `<rect x="0" y="${floorTop - 4}" width="${W}" height="4" fill="#000000" opacity="0.5"/>`

  // Sàn gỗ: các dải ngang xa→gần (cao dần), màu sáng dần; khe ván hội tụ vanishing point
  const bands = 26
  const floorH = H - floorTop
  let planks = ''
  let seams = ''
  const yAt = (t) => floorTop + floorH * Math.pow(t, 1.55)
  for (let i = 1; i <= bands; i++) {
    const t0 = (i - 1) / bands
    const t1 = i / bands
    const y0 = yAt(t0)
    const y1 = yAt(t1)
    const shade = 0.62 + 0.38 * t1
    const base = [201, 138, 78]
    const c = `rgb(${Math.round(base[0] * shade)},${Math.round(base[1] * shade)},${Math.round(base[2] * shade * 0.92)})`
    planks += `<rect x="0" y="${y0.toFixed(1)}" width="${W}" height="${(y1 - y0 + 0.6).toFixed(1)}" fill="${c}"/>`
    seams += `<line x1="0" y1="${y1.toFixed(1)}" x2="${W}" y2="${y1.toFixed(1)}" stroke="#00000030" stroke-width="1"/>`
  }
  for (let k = -6; k <= 6; k++) {
    if (k === 0) continue
    const xTop = vpX + k * (W * 0.055)
    const xBot = vpX + k * (W * 0.16)
    seams += `<line x1="${xTop.toFixed(1)}" y1="${floorTop}" x2="${xBot.toFixed(1)}" y2="${H}" stroke="#00000026" stroke-width="1.5"/>`
    seams += `<line x1="${(xTop + 6).toFixed(1)}" y1="${floorTop}" x2="${(xBot + 14).toFixed(1)}" y2="${H}" stroke="#00000012" stroke-width="2"/>`
  }

  // Vạch sân: baseline dưới rổ + key nới rộng + vòng FT + cung 3 điểm
  const lineC = '#f4f7ff'
  const baselineY = floorTop + floorH * 0.14
  const keyHalfTop = W * 0.085
  const keyHalfBot = Math.min(W * 0.30, W * 0.5 - 10)
  const keyBotY = Math.min(H - 4, floorTop + floorH * 1.05)
  const ftR = W * 0.085
  const lines = `
    <path d="M ${hoopX - keyHalfTop} ${baselineY} L ${hoopX - keyHalfBot} ${keyBotY} L ${hoopX + keyHalfBot} ${keyBotY} L ${hoopX + keyHalfTop} ${baselineY} Z" fill="#d96c2e" opacity="0.18"/>
    <line x1="${hoopX - keyHalfTop}" y1="${baselineY}" x2="${hoopX + keyHalfTop}" y2="${baselineY}" stroke="${lineC}" stroke-width="4" opacity="0.9"/>
    <path d="M ${hoopX - keyHalfTop} ${baselineY} L ${hoopX - keyHalfBot} ${keyBotY}" stroke="${lineC}" stroke-width="4" fill="none" opacity="0.9"/>
    <path d="M ${hoopX + keyHalfTop} ${baselineY} L ${hoopX + keyHalfBot} ${keyBotY}" stroke="${lineC}" stroke-width="4" fill="none" opacity="0.9"/>
    <ellipse cx="${hoopX}" cy="${baselineY}" rx="${ftR}" ry="${ftR * 0.34}" fill="none" stroke="${lineC}" stroke-width="3.5" opacity="0.85"/>
    <ellipse cx="${hoopX}" cy="${baselineY + floorH * 0.34}" rx="${W * 0.46}" ry="${floorH * 0.42}" fill="none" stroke="${lineC}" stroke-width="4" opacity="0.75"/>
    <line x1="0" y1="${floorTop}" x2="${W}" y2="${floorTop}" stroke="#0a1128" stroke-width="6" opacity="0.8"/>`

  const lights = `
    <defs>
      <radialGradient id="pool" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fff6e0" stop-opacity="0.16"/>
        <stop offset="100%" stop-color="#fff6e0" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="vig" cx="50%" cy="46%" r="72%">
        <stop offset="55%" stop-color="#000000" stop-opacity="0"/>
        <stop offset="100%" stop-color="#050a1c" stop-opacity="0.5"/>
      </radialGradient>
      <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0e1630"/>
        <stop offset="100%" stop-color="#1b2a52"/>
      </linearGradient>
      <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fff6e0" stop-opacity="0.10"/>
        <stop offset="100%" stop-color="#fff6e0" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect x="0" y="0" width="${W}" height="${floorTop}" fill="url(#wall)"/>
    <polygon points="${W * 0.24},0 ${W * 0.44},${floorTop} ${W * 0.04},${floorTop}" fill="url(#cone)"/>
    <polygon points="${W * 0.76},0 ${W * 0.96},${floorTop} ${W * 0.56},${floorTop}" fill="url(#cone)"/>
    <ellipse cx="${W * 0.30}" cy="${floorTop + floorH * 0.42}" rx="${W * 0.30}" ry="${floorH * 0.30}" fill="url(#pool)"/>
    <ellipse cx="${W * 0.72}" cy="${floorTop + floorH * 0.34}" rx="${W * 0.30}" ry="${floorH * 0.26}" fill="url(#pool)"/>
    <ellipse cx="${hoopX}" cy="${floorTop + floorH * 0.10}" rx="${W * 0.26}" ry="${floorH * 0.14}" fill="url(#pool)"/>`

  // Scoreboard treo từ nóc bằng 2 dây
  const sbW = Math.round(W * 0.34)
  const sbH = Math.round(sbW * 0.36)
  const sbX = W / 2 - sbW / 2
  const sbY = Math.round(H * 0.06)
  let sb = `
    <line x1="${sbX + sbW * 0.2}" y1="0" x2="${sbX + sbW * 0.2}" y2="${sbY}" stroke="#0a1128" stroke-width="5"/>
    <line x1="${sbX + sbW * 0.8}" y1="0" x2="${sbX + sbW * 0.8}" y2="${sbY}" stroke="#0a1128" stroke-width="5"/>
    <rect x="${sbX - 8}" y="${sbY - 8}" width="${sbW + 16}" height="${sbH + 16}" rx="12" fill="#0a1128" opacity="0.94"/>
    <rect x="${sbX - 8}" y="${sbY - 8}" width="${sbW + 16}" height="${sbH + 16}" rx="12" fill="none" stroke="#37e0c8" stroke-width="2" opacity="0.5"/>`
  for (let s = 0; s < 2; s++) {
    const segX0 = s === 0 ? sbX + sbW * 0.08 : sbX + sbW * 0.56
    sb += `<rect x="${segX0}" y="${sbY + sbH * 0.16}" width="${sbW * 0.36}" height="${sbH * 0.44}" rx="4" fill="#081226"/>`
    for (let d = 0; d < 2; d++) {
      sb += `<rect x="${segX0 + sbW * 0.05 + d * sbW * 0.16}" y="${sbY + sbH * 0.22}" width="${sbW * 0.10}" height="${sbH * 0.32}" rx="2" fill="#ff5a3c" opacity="0.9"/>`
    }
    sb += `<rect x="${segX0 + sbW * 0.02}" y="${sbY + sbH * 0.72}" width="${sbW * 0.32}" height="${sbH * 0.1}" rx="2" fill="#37e0c8" opacity="0.7"/>`
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    ${lights}
    ${sb}
    ${crowd}
    <rect x="0" y="${ledY - 4}" width="${W}" height="17" fill="#0a1128" opacity="0.85"/>
    ${led}
    ${ads}
    ${planks}
    ${seams}
    ${lines}
    <rect x="0" y="0" width="${W}" height="${H}" fill="url(#vig)"/>
  </svg>`
}

/* ---------- HOOP BACK (board + bracket; pole vẽ động trong scene) ---------- */
function hoopBackSvg() {
  const W = 460
  const H = 350
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <linearGradient id="glass" x1="0" y1="0" x2="0.4" y2="1">
        <stop offset="0%" stop-color="#f2f6fd"/>
        <stop offset="55%" stop-color="#d7e1f2"/>
        <stop offset="100%" stop-color="#b9c8e2"/>
      </linearGradient>
      <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/>
        <stop offset="45%" stop-color="#ffffff" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="M ${W / 2 - 26} 344 L ${W / 2 - 12} 300 L ${W / 2 + 12} 300 L ${W / 2 + 26} 344 Z" fill="#45526e"/>
    <rect x="40" y="20" width="380" height="272" rx="14" fill="#2c3a58"/>
    <rect x="48" y="28" width="364" height="256" rx="10" fill="url(#glass)"/>
    <rect x="150" y="92" width="160" height="120" rx="4" fill="none" stroke="#ff4444" stroke-width="9" opacity="0.92"/>
    <rect x="48" y="28" width="364" height="256" rx="10" fill="url(#sheen)"/>
    <rect x="40" y="20" width="380" height="272" rx="14" fill="none" stroke="#1d2740" stroke-width="7"/>
    <rect x="404" y="36" width="14" height="240" rx="6" fill="#9fb0cc" opacity="0.9"/>
    <circle cx="70" cy="48" r="6" fill="#3b4a63"/><circle cx="390" cy="48" r="6" fill="#3b4a63"/>
    <circle cx="70" cy="264" r="6" fill="#3b4a63"/><circle cx="390" cy="264" r="6" fill="#3b4a63"/>
  </svg>`
}

/* ---------- RIM arcs ---------- */
function rimArcSvg(front) {
  const W = 340
  const H = 190
  const cx = 170
  const cy = 95
  const rx = 148
  const ry = 58
  const stroke = front ? '#ff5a1f' : '#b23a10'
  const hi = front ? '#ffd9c2' : '#e07a54'
  const path = front
    ? `M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`
    : `M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <path d="${path}" fill="none" stroke="${stroke}" stroke-width="15" stroke-linecap="round"/>
    <path d="${path}" fill="none" stroke="${hi}" stroke-width="4" stroke-linecap="round" opacity="0.85" transform="translate(0,${front ? 3 : -3})"/>
  </svg>`
}

/* ---------- BALL ---------- */
function ballBaseSvg() {
  const S = 256
  const r = 122
  const rand = mulberry32(7)
  let grain = ''
  for (let i = 0; i < 420; i++) {
    const a = rand() * Math.PI * 2
    const rr = Math.sqrt(rand()) * (r - 6)
    const x = 128 + Math.cos(a) * rr
    const y = 128 + Math.sin(a) * rr
    const s = 0.8 + rand() * 1.6
    const dark = rand() > 0.45
    grain += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${s.toFixed(2)}" fill="${dark ? '#8a3c06' : '#ffc07f'}" opacity="${(dark ? 0.16 : 0.2).toFixed(2)}"/>`
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
    <defs>
      <radialGradient id="leather" cx="38%" cy="32%" r="80%">
        <stop offset="0%" stop-color="#ffa04d"/>
        <stop offset="42%" stop-color="#f97b28"/>
        <stop offset="78%" stop-color="#e05a10"/>
        <stop offset="100%" stop-color="#b34308"/>
      </radialGradient>
      <radialGradient id="spec" cx="34%" cy="28%" r="30%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.5"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="shade" cx="50%" cy="50%" r="50%">
        <stop offset="72%" stop-color="#000000" stop-opacity="0"/>
        <stop offset="100%" stop-color="#5c2604" stop-opacity="0.55"/>
      </radialGradient>
      <clipPath id="ballclip"><circle cx="128" cy="128" r="${r}"/></clipPath>
    </defs>
    <circle cx="128" cy="128" r="${r}" fill="url(#leather)"/>
    <g clip-path="url(#ballclip)">${grain}</g>
    <circle cx="128" cy="128" r="${r}" fill="url(#spec)"/>
    <circle cx="128" cy="128" r="${r}" fill="url(#shade)"/>
  </svg>`
}

function ballSeamsSvg() {
  const S = 256
  const ink = '#33210f'
  const w = 9
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 ${S} ${S}">
    <defs><clipPath id="ball"><circle cx="128" cy="128" r="120"/></clipPath></defs>
    <g clip-path="url(#ball)" fill="none" stroke="${ink}" stroke-width="${w}" opacity="0.92" stroke-linecap="round">
      <ellipse cx="128" cy="128" rx="46" ry="121"/>
      <path d="M 10 128 Q 128 96 246 128"/>
      <path d="M 18 42 Q 128 128 18 214"/>
      <path d="M 238 42 Q 128 128 238 214"/>
    </g>
  </svg>`
}

/* ---------- SHADOW + PARTICLE ---------- */
function shadowSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="80" viewBox="0 0 160 80">
    <defs><radialGradient id="s" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.5"/>
      <stop offset="70%" stop-color="#000000" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient></defs>
    <ellipse cx="80" cy="40" rx="76" ry="36" fill="url(#s)"/>
  </svg>`
}

function particleSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <defs><radialGradient id="p" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="1"/>
      <stop offset="55%" stop-color="#ffffff" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient></defs>
    <circle cx="16" cy="16" r="15" fill="url(#p)"/>
  </svg>`
}

/* ---------- RUN ---------- */
const portrait = arenaSvg(720, 1280, 742, 360, 620, 118)
const landscape = arenaSvg(1280, 820, 470, 640, 356, 96)

await render('arena-bg-portrait.jpeg', portrait, { jpeg: true })
await render('arena-bg-landscape.jpeg', landscape, { jpeg: true })
await render('hoop-back.png', hoopBackSvg())
await render('rim-front.png', rimArcSvg(true))
await render('rim-back.png', rimArcSvg(false))
await render('ball-base.png', ballBaseSvg())
await render('ball-seams.png', ballSeamsSvg())
await render('shadow.png', shadowSvg())
await render('particle-soft.png', particleSvg())
console.log('ASSETS DONE → public/game/')
