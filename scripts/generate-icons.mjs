import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const outDir = join(root, 'public', 'icons')
await mkdir(outDir, { recursive: true })

function iconSvg({ size, pad = 0 }) {
  const cx = size / 2
  const r = (size / 2) * (1 - pad)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1e293b"/>
      <stop offset="1" stop-color="#0b1020"/>
    </linearGradient>
    <radialGradient id="ball" cx="0.35" cy="0.3" r="1">
      <stop offset="0" stop-color="#fb923c"/>
      <stop offset="1" stop-color="#c2410c"/>
    </radialGradient>
  </defs>
  <rect width="${size}" height="${size}" rx="${size * 0.22}" fill="url(#bg)"/>
  <circle cx="${cx}" cy="${cx}" r="${r}" fill="url(#ball)"/>
  <path d="M${cx - r} ${cx}h${r * 2}M${cx} ${cx - r}v${r * 2}M${cx - r * 0.72} ${cx - r * 0.72}c${r * 0.4} ${r * 0.4} ${r} ${r * 0.4} ${r * 1.44} 0M${cx - r * 0.72} ${cx + r * 0.72}c${r * 0.4} -${r * 0.4} ${r} -${r * 0.4} ${r * 1.44} 0" fill="none" stroke="#7c2d12" stroke-width="${Math.max(2, size * 0.038)}" stroke-linecap="round"/>
</svg>`
}

const targets = [
  { file: 'icon-192.png', size: 192, pad: 0.09 },
  { file: 'icon-512.png', size: 512, pad: 0.09 },
  { file: 'icon-maskable-192.png', size: 192, pad: 0.22 },
  { file: 'icon-maskable-512.png', size: 512, pad: 0.22 },
  { file: 'apple-touch-icon.png', size: 180, pad: 0.09 }
]

for (const t of targets) {
  await sharp(Buffer.from(iconSvg({ size: 512, pad: t.pad })))
    .resize(t.size, t.size)
    .png()
    .toFile(join(outDir, t.file))
  console.log('generated', t.file)
}
