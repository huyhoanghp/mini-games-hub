const sharp = require('sharp')
const fs = require('fs')
const path = require('path')

const FRAMES = path.join(__dirname, '..', 'docs', 'pass-through-frames')

async function strip(tag, nums, outName) {
  const dir = path.join(FRAMES, tag)
  const width = 195
  const height = 422
  const tiles = []
  for (const n of nums) {
    const src = path.join(dir, `frame-${String(n).padStart(2, '0')}.jpeg`)
    tiles.push(await sharp(src).resize(width, height).toBuffer())
  }
  await sharp({
    create: { width: width * nums.length + 8 * (nums.length - 1), height, channels: 3, background: '#0a1128' }
  })
    .composite(tiles.map((input, i) => ({ input, left: i * (width + 8), top: 0 })))
    .jpeg({ quality: 88 })
    .toFile(path.join(FRAMES, outName))
  console.log('created', outName)
}

async function main() {
  await strip('swish-1', [3, 4, 5, 6, 7, 8], 'swish-filmstrip.jpeg')
  await strip('rim-make-3', [3, 4, 5, 6, 7, 8], 'rim-make-filmstrip.jpeg')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
