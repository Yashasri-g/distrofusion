// Generates optimized images + favicon set from /originals into /public.
import sharp from 'sharp'
import { readdirSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'public'
mkdirSync(join(OUT, 'images'), { recursive: true })

// 1. Illustrations -> WebP at 1280 and 640 wide (named without content hashes)
for (const f of readdirSync('originals').filter((f) => f.endsWith('.png'))) {
  const name = f.replace(/-[A-Za-z0-9_-]{8}\.png$/, '')
  for (const w of [1280, 640]) {
    const info = await sharp(join('originals', f))
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 78, effort: 5 })
      .toFile(join(OUT, 'images', `${name}-${w}.webp`))
    console.log(`${name}-${w}.webp`, Math.round(info.size / 1024) + 'KB', `${info.width}x${info.height}`)
  }
}

// 2. Open Graph image (existing asset, copied untouched)
copyFileSync('originals/opengraph.jpg', join(OUT, 'opengraph.jpg'))

// 3. Favicons from the existing brand symbol (favicon.svg)
const svg = readFileSync('originals/logo-mark.svg')
copyFileSync('originals/logo-mark.svg', join(OUT, 'favicon.svg'))
const png = (size) => sharp(svg, { density: 384 }).resize(size, size).png().toBuffer()
const sizes = { 'favicon-16x16.png': 16, 'favicon-32x32.png': 32, 'apple-touch-icon.png': 180, 'icon-192.png': 192, 'icon-512.png': 512 }
for (const [file, size] of Object.entries(sizes)) writeFileSync(join(OUT, file), await png(size))

// favicon.ico: PNG-compressed 16 + 32 + 48 frames
const frames = await Promise.all([16, 32, 48].map(async (s) => ({ s, data: await png(s) })))
const header = Buffer.alloc(6)
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(frames.length, 4)
let offset = 6 + frames.length * 16
const dir = Buffer.concat(frames.map(({ s, data }) => {
  const e = Buffer.alloc(16)
  e.writeUInt8(s, 0); e.writeUInt8(s, 1); e.writeUInt8(0, 2); e.writeUInt8(0, 3)
  e.writeUInt16LE(1, 4); e.writeUInt16LE(32, 6); e.writeUInt32LE(data.length, 8); e.writeUInt32LE(offset, 12)
  offset += data.length
  return e
}))
writeFileSync(join(OUT, 'favicon.ico'), Buffer.concat([header, dir, ...frames.map((f) => f.data)]))

writeFileSync(join(OUT, 'site.webmanifest'), JSON.stringify({
  name: 'DistroFusion', short_name: 'DistroFusion',
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
  theme_color: '#0B1220', background_color: '#ffffff', display: 'standalone', start_url: '/',
}, null, 2))
console.log('favicons + manifest written')
