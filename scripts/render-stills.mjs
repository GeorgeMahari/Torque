// Renders the site's images from the 3D models in scripts/stills. Usage: npm run render:stills [name ...]
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { createServer } from 'vite'

const widths = { hero: [560, 840, 1200], 'wheel-before': [640, 1100, 1600], 'wheel-after': [640, 1100, 1600] }
const wanted = process.argv.slice(2)

await mkdir('public/media', { recursive: true })
const server = await createServer({ server: { port: 5199, watch: null }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.error('page error:', e.message))
  page.on('console', (m) => m.type() === 'error' && console.error(m.text()))
  await page.goto('http://localhost:5199/scripts/stills/index.html')
  await page.waitForFunction(() => window.stills)
  const encoding = []
  const names = wanted.length ? wanted : await page.evaluate(() => window.stills)
  for (const name of names) {
    const url = await page.evaluate((n) => window.renderStill(n), name)
    const png = Buffer.from(url.split(',')[1], 'base64')
    encoding.push(...(widths[name] ?? [480, 900]).flatMap((width) => {
      const image = sharp(png).resize(width)
      return [
        image.clone().avif({ quality: 55, effort: 4 }).toFile(`public/media/${name}-${width}.avif`),
        image.clone().webp({ quality: 80 }).toFile(`public/media/${name}-${width}.webp`),
      ]
    }))
    console.log(name)
  }
  await Promise.all(encoding)
} finally {
  await browser.close()
  await server.close()
}
