// End-to-end checks on the built site: booking, calculator, keyboard, languages, tour, reduced motion, accessibility.
import AxeBuilder from '@axe-core/playwright'
import { mkdir, readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { gpu, serve } from './serve.mjs'

const out = process.argv[2]
if (out) await mkdir(out, { recursive: true })
const site = await serve()
// Only the 3D test gets the GPU. Without it the site keeps the still image, so the other tests don't compete for frames.
const [browser, gpuBrowser] = await Promise.all([chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] }), chromium.launch(gpu)])
const results = []
const ok = (value, message) => { if (!value) throw new Error(message) }

async function test(name, { with3D, ...options }, run) {
  const context = await (with3D ? gpuBrowser : browser).newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true, ...options })
  const page = await context.newPage()
  page.setDefaultTimeout(9000)
  const problems = []
  page.on('pageerror', (e) => problems.push(e.message))
  page.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && problems.push(m.text()))
  const shot = (label) => out && page.screenshot({ path: `${out}/${label}.png` })
  const axe = async (label) => {
    await page.waitForTimeout(500)
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
    ok(!violations.length, `axe ${label}: ${violations.map((v) => `${v.id} (${v.nodes[0].target} ${v.nodes[0].failureSummary?.split('\n')[1]?.trim()})`).join('; ')}`)
  }
  try {
    await run({ page, shot, axe })
    ok(!problems.length, `console: ${problems.join(' | ').slice(0, 400)}`)
    results.push([true, name])
  } catch (error) {
    await shot(`failed-${name.replace(/\W+/g, '-')}`)
    results.push([false, name, error.message.slice(0, 900)])
  }
  await context.close()
}

const phone = { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }
const next = (page) => page.locator('[data-tour="continue"]').click()
const pickTime = async (page) => {
  await page.locator('[data-tour="first-day"]').click()
  await page.locator('[data-tour="slot"]').first().click()
}

await Promise.all([
  test('calculator to confirmed booking, language kept, calendar file', {}, async ({ page, shot, axe }) => {
    await page.goto(site.url)
    await page.locator('[data-tour="class-suv"] input').check()
    await page.locator('[data-tour="calc-brakes"] input').check()
    await page.waitForTimeout(600)
    ok((await page.locator('[data-tour="total"] .figure').first().innerText()).includes('€325'), 'total should be 325')
    await page.locator('[data-tour="calc-book"]').click()
    await page.locator('#make').selectOption('Toyota')
    await page.locator('#model').selectOption('RAV4')
    await axe('car step')
    await shot('booking-car')
    await next(page)
    await pickTime(page)
    await shot('booking-time')
    await axe('time step')
    await page.locator('a[hreflang="ro"]').first().click()
    await page.waitForURL('**/ro/')
    ok(await page.locator('[aria-pressed="true"]').count() === 2, 'day and time should survive a language change')
    ok(await page.evaluate(() => document.documentElement.lang) === 'ro', 'html lang')
    await page.goBack()
    await page.waitForFunction(() => document.documentElement.lang === 'en')
    await next(page)
    await page.locator('#contact-name').fill('Dana Demo')
    await page.locator('#contact-phone').fill('+00 000 000 000')
    await page.locator('#contact-email').fill('dana@example.com')
    await next(page)
    await page.locator('[data-tour="confirmation"]').waitFor()
    await axe('confirmation')
    await shot('booking-done')
    ok((await page.locator('[data-tour="confirmation"]').innerText()).includes('€325'), 'confirmation keeps the calculator total')
    const [file] = await Promise.all([page.waitForEvent('download'), page.locator('[data-tour="calendar"]').click()])
    ok(/DTSTART:\d{8}T\d{6}Z/.test(await readFile(await file.path(), 'utf8')), 'calendar file has a start')
  }),

  test('phone booking with validation and a car not in the list', phone, async ({ page, shot, axe }) => {
    await page.goto(`${site.url}ru/`)
    await page.locator('#booking').scrollIntoViewIfNeeded()
    await next(page)
    ok(await page.locator('#service-error').innerText(), 'service error shown')
    await page.locator('#booking .option').first().click()
    ok(!(await page.locator('#service-error').innerText()), 'service error clears')
    await next(page)
    await next(page)
    ok(await page.evaluate(() => document.activeElement?.id) === 'make', 'focus moves to the first invalid field')
    await page.locator('#make').selectOption('other')
    await page.locator('#other-car').fill('Fiat Tipo')
    await shot('phone-car')
    await next(page)
    await pickTime(page)
    await shot('phone-time')
    await next(page)
    await next(page)
    ok(await page.locator('[aria-invalid="true"]').count() === 3, 'three contact errors')
    await axe('contact errors')
    await shot('phone-contact')
    await page.locator('#contact-name').fill('Дана Демо')
    await page.locator('#contact-phone').fill('0000000')
    await page.locator('#contact-email').fill('dana@example.com')
    await next(page)
    await page.locator('[data-tour="confirmation"]').waitFor()
    await page.waitForTimeout(500)
    await shot('phone-done')
  }),

  test('keyboard: skip link, drawer, focus return, calendar arrows', {}, async ({ page, shot, axe }) => {
    await page.goto(site.url)
    await page.waitForTimeout(400)
    await page.keyboard.press('Tab')
    ok(await page.evaluate(() => document.activeElement?.getAttribute('href')) === '#main', 'skip link first')
    const details = page.locator('#services button[aria-haspopup]').nth(2)
    await details.focus()
    await page.keyboard.press('Enter')
    await page.locator('dialog[open]').waitFor()
    await page.waitForTimeout(500)
    await axe('drawer')
    await shot('drawer')
    await page.keyboard.press('Escape')
    ok(await details.evaluate((el) => el === document.activeElement), 'focus returns to the card')
    await page.keyboard.press('Enter')
    await page.locator('dialog[open] .btn-primary').click()
    await page.locator('#make').selectOption('BMW')
    await page.locator('#model').selectOption('X3')
    await next(page)
    await page.locator('[data-tour="first-day"]').focus()
    const before = await page.evaluate(() => document.activeElement?.dataset.date)
    await page.keyboard.press('ArrowRight')
    const after = await page.evaluate(() => document.activeElement?.dataset.date)
    ok(after > before, `arrow should move the day (${before} to ${after})`)
  }),

  test('all pages pass axe, 404 works', {}, async ({ page, axe }) => {
    for (const path of ['', 'ro/', 'ru/', 'privacy/', 'ru/terms/', 'nothing-here/']) {
      const response = await page.goto(site.url + path)
      ok(response.status() === (path === 'nothing-here/' ? 404 : 200), `${path} status`)
      await axe(path || 'home')
    }
  }),

  test('phone: page passes axe, menu, sticky bar, demo call', phone, async ({ page, shot, axe }) => {
    await page.goto(site.url)
    await axe('phone home')
    ok(await page.locator('canvas').count() === 0, 'no 3D before the first interaction')
    await page.locator('[popovertarget="menu"]').click()
    await page.waitForTimeout(350)
    await shot('phone-menu')
    await page.locator('#menu a').nth(1).click()
    await page.waitForTimeout(1500)
    const bar = page.locator('nav.fixed')
    ok(await bar.evaluate((el) => !el.inert && el.getBoundingClientRect().bottom <= innerHeight + 1), 'sticky bar visible')
    await bar.locator('a').first().click()
    await page.getByRole('status').filter({ hasText: 'Demo' }).first().waitFor()
    await shot('phone-bar')
  }),

  test('3D loads on desktop, stays off with reduced motion', { with3D: true }, async ({ page }) => {
    await page.goto(site.url)
    await page.locator('#top canvas').waitFor()
    await page.waitForFunction(() => document.querySelector('#top img').classList.contains('opacity-0'))
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload()
    await page.waitForTimeout(2000)
    ok(await page.locator('canvas').count() === 0, 'reduced motion keeps the still')
  }),

  test('tour reaches the confirmation by itself', {}, async ({ page, shot }) => {
    await page.goto(`${site.url}?tour`)
    await page.waitForTimeout(8000)
    await shot('tour')
    await page.locator('[data-tour="confirmation"]').waitFor({ timeout: 45000 })
    await page.waitForTimeout(2500)
    await shot('tour-end')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(400)
    ok(await page.locator('[data-tour-layer]').count() === 0, 'Escape ends the tour')
  }),
])

await Promise.all([browser.close(), gpuBrowser.close()])
site.close()
for (const [passed, name, reason] of results) console.log(passed ? 'PASS' : 'FAIL', name, reason ? `\n     ${reason}` : '')
process.exit(results.every(([passed]) => passed) ? 0 : 1)
