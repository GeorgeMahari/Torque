// Draws the social sharing image (public/og.jpg) from the brand and the hero still.
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true, watch: null }, appType: 'custom', logLevel: 'error' })
const { brand, hero } = await server.ssrLoadModule('/src/content.ts')
await server.close()
const file = async (path, type) => `data:${type};base64,${(await readFile(path)).toString('base64')}`
const font = await file('node_modules/@fontsource-variable/sofia-sans-extra-condensed/files/sofia-sans-extra-condensed-latin-wght-normal.woff2', 'font/woff2')
const image = await file('public/media/hero-1200.webp', 'image/webp')
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(`<style>@font-face{font-family:S;src:url(${font});font-weight:1 1000}
body{margin:0;width:1200px;height:630px;overflow:hidden;position:relative;background:${brand.colors.ink};color:${brand.colors.paper};font-family:S;font-weight:800}
h1{position:absolute;left:64px;top:150px;width:600px;margin:0;font-size:112px;line-height:.92;text-wrap:balance}
p{position:absolute;left:64px;top:52px;margin:0;font-size:44px;letter-spacing:.03em}
b{position:absolute;left:64px;bottom:56px;background:${brand.colors.accent};color:${brand.colors.onAccent};font-size:34px;padding:10px 20px;border-radius:4px}
img{position:absolute;width:760px;right:-130px;top:-20px}</style><img src="${image}"><p>${brand.name}</p><h1>${hero.title.en}</h1><b>${brand.descriptor.en}</b>`)
await page.evaluate(() => document.fonts.ready)
await sharp(await page.screenshot()).jpeg({ quality: 86 }).toFile('public/og.jpg')
await browser.close()
