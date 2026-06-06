import sharp from 'sharp'
import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const src = join(__dirname, '../Design/Logo/LAbbI.png')
const dst = join(__dirname, '../Design/Logo/LAbbI_hell.png')

const img = sharp(readFileSync(src))
const { data, info } = await img.raw().ensureAlpha().toBuffer({ resolveWithObject: true })

const { width, height, channels } = info

for (let i = 0; i < data.length; i += channels) {
  const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3]

  // Schwarze/dunkle Pixel → weiß
  if (a > 10 && r < 80 && g < 80 && b < 80) {
    data[i]     = 255
    data[i + 1] = 255
    data[i + 2] = 255
  }
  // Weiße Pixel (Hintergrund) → transparent
  else if (r > 230 && g > 230 && b > 230) {
    data[i + 3] = 0
  }
}

const result = await sharp(data, { raw: { width, height, channels } })
  .png()
  .toBuffer()

writeFileSync(dst, result)
console.log(`Gespeichert: ${dst}`)
