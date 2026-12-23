// Full-page and first-screen screenshots of the built site. Usage: npm run qa:shots [output folder] [path] [width ...]
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { gpu, serve } from './serve.mjs'

const [out = 'qa', path = '', ...only] = process.argv.slice(2)
const sizes = [[360, 740], [768, 1024], [1280, 800], [1920, 1080]].filter(([w]) => !only.length || only.includes(String(w)))
await mkdir(out, { recursive: true })
const site = await serve()
const browser = await chromium.launch(gpu)
let failed = false
await Promise.all(sizes.map(async ([width, height]) => {
  const phone = width < 700
  const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone })
  const page = await context.newPage()
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('THREE.Clock')) console.log(width, m.type(), m.text().slice(0, 300)) })
  page.on('pageerror', (e) => { failed = true; console.log(width, 'page error', e.message) })
  await page.goto(site.url + path, { waitUntil: 'networkidle' })
  await page.waitForTimeout(2200)
  const name = `${out}/${path.replace(/\W+/g, '-') || ''}${width}`
  await page.screenshot({ path: `${name}-top.png` })
  // Walk down so lazy images load and scroll animations run.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight * 0.7) {
      scrollTo({ top: y, behavior: 'instant' })
      await new Promise((r) => setTimeout(r, 90))
    }
  })
  await page.waitForTimeout(1200)
  // Bring each image that was skipped into view, as a visitor would. One that still doesn't load is a failure.
  const missing = await page.evaluate(async () => {
    const failed = []
    for (const img of document.images) {
      if (!img.complete || !img.naturalWidth) img.scrollIntoView({ behavior: 'instant', block: 'center' })
      const late = new Promise((r) => setTimeout(() => r(false), 5000))
      if (!await Promise.race([img.decode().then(() => true, () => false), late])) failed.push(img.currentSrc || img.src)
    }
    scrollTo({ top: document.body.scrollHeight, behavior: 'instant' })
    return failed
  })
  if (missing.length) { failed = true; console.log(width, 'images not loaded:', missing.join(', ')) }
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  if (wide > 0) { failed = true; 
    const culprits = await page.evaluate(() => [...document.querySelectorAll('body *')].filter((el) => el.getBoundingClientRect().right > innerWidth + 1 && !el.closest('.overflow-hidden, dialog')).slice(0, 4).map((el) => `${el.tagName}.${el.className}`.slice(0, 90)))
    console.log(width, `overflows by ${wide}px:`, culprits.join(' | ')) }
  await page.screenshot({ path: `${name}-full.png`, fullPage: true })
  await context.close()
}))
await browser.close()
await site.close()
console.log(failed ? 'Problems found' : 'No overflow, no page errors')
process.exit(failed ? 1 : 0)
