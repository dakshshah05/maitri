// Cuts the Maitri badge out of its light background (flood fill from the edges)
// and writes transparent logo sizes + favicons into public/.
import sharp from 'sharp'
const src = process.argv[2] ?? 'brand/maitri-logo-original.webp'
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const { width: w, height: h } = info
const bg = [data[0], data[1], data[2]]
const near = i => Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]) < 40
const seen = new Uint8Array(w * h)
const stack = []
for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x)
for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1)
while (stack.length) {
  const p = stack.pop()
  if (seen[p]) continue
  seen[p] = 1
  if (!near(p * 4)) continue
  data[p * 4 + 3] = 0
  const x = p % w, y = (p / w) | 0
  if (x > 0) stack.push(p - 1); if (x < w - 1) stack.push(p + 1)
  if (y > 0) stack.push(p - w); if (y < h - 1) stack.push(p + w)
}
const cut = sharp(data, { raw: { width: w, height: h, channels: 4 } }).png()
const buf = await cut.toBuffer()
const trimmed = await sharp(buf).trim().toBuffer()
for (const size of [160, 320, 640]) await sharp(trimmed).resize({ width: size }).webp({ quality: 90 }).toFile(`public/images/logo-${size}.webp`)
await sharp(trimmed).resize({ width: 512 }).png().toFile('public/images/logo-512.png')
await sharp(trimmed).resize(512, 512, { fit: 'contain', background: '#FBF2E2' }).png().toFile('public/icon-512.png')
await sharp(trimmed).resize(180, 180, { fit: 'contain', background: '#FBF2E2' }).png().toFile('public/apple-touch-icon.png')
await sharp(trimmed).resize(64, 64, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toFile('public/favicon.png')
await sharp(trimmed).resize(1200, 630, { fit: 'contain', background: '#FBF2E2' }).jpeg({ quality: 86 }).toFile('public/images/og-image.jpg')
console.log('logo ready', w, h, bg)
