import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
// Optional source directory containing hero.png, brownie.png, etc.
// Optimized assets are committed; this is only needed when replacing photos.
const source = process.argv[2]
if (!source) throw new Error('Usage: node scripts/prepare-images.mjs <source-directory>')
await mkdir('public/images', { recursive: true })
for (const name of ['hero', 'brownie', 'sabzi', 'theple', 'cake', 'khamni', 'paratha', 'mathri']) {
  for (const width of [480, 800, 1280]) {
    await sharp(resolve(source, `${name}.png`)).resize({ width }).webp({ quality: 82 }).toFile(`public/images/${name}-${width}.webp`)
  }
}
await sharp('Maitri Homemade Bakes & Bites.png').resize({ width: 700 }).webp({ quality: 85 }).toFile('public/images/brand.webp')
