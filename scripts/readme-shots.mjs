// Pictures for README.md, taken from the built site.
import { chromium } from 'playwright'
import sharp from 'sharp'
import { gpu, serve } from './serve.mjs'

const site = await serve()
const browser = await chromium.launch(gpu)
const save = async (page, name, width) => sharp(await page.screenshot()).resize(width).jpeg({ quality: 82 }).toFile(`docs/${name}.jpg`)
const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await desktop.goto(site.url)
await desktop.waitForTimeout(3500)
await save(desktop, 'desktop', 1440)

const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })
const show = async (selector) => {
  await phone.locator(selector).first().evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 90, behavior: 'instant' }))
  await phone.waitForTimeout(700)
}
await phone.goto(site.url)
await phone.locator('[data-tour="class-suv"]').click()
await phone.locator('[data-tour="calc-brakes"]').click()
await show('#prices fieldset')
await save(phone, 'phone-calculator', 480)
await phone.locator('[data-tour="calc-book"]').click()
await phone.locator('#make').selectOption('Toyota')
await phone.locator('#model').selectOption('RAV4')
await phone.locator('[data-tour="continue"]').click()
await phone.locator('[data-tour="first-day"]').click()
await phone.locator('[data-tour="slot"]').first().click()
await show('#booking table')
await save(phone, 'phone-booking', 480)
await phone.locator('[data-tour="continue"]').click()
await phone.locator('#contact-name').fill('Dana Demo')
await phone.locator('#contact-phone').fill('+00 000 000 000')
await phone.locator('#contact-email').fill('dana@example.com')
await phone.locator('[data-tour="continue"]').click()
await phone.locator('[data-tour="confirmation"]').waitFor()
await phone.waitForTimeout(4500)
await show('#booking h3')
await save(phone, 'phone-confirmed', 480)
await browser.close()
site.close()
