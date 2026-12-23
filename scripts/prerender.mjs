// Turns the client build into one static HTML file per page and language, plus sitemap, robots.txt and 404.html.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const { render, headTags, languages, pages, routePath, business } = await import(pathToFileURL('dist-ssr/entry-server.js').href)
const base = process.env.BASE_PATH ?? '/'
const origin = (process.env.SITE_URL ?? business.siteUrl).replace(/\/$/, '')
const template = await readFile('dist/index.html', 'utf8')
const assets = await readdir('dist/assets')

// Inline the stylesheet: it is small and would otherwise delay the first paint.
const cssName = assets.find((f) => f.startsWith('index') && f.endsWith('.css'))
const css = await readFile(`dist/assets/${cssName}`, 'utf8')
const shell = template.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
if (shell === template) throw new Error('Stylesheet link not found in dist/index.html')

const font = (name) => {
  const file = assets.find((f) => f.startsWith(name) && f.endsWith('.woff2'))
  if (!file) throw new Error(`Font not found: ${name}`)
  return `<link rel="preload" href="${base}assets/${file}" as="font" type="font/woff2" crossorigin />`
}
const fonts = (lang) => {
  // Fonts that arrive together cost one layout; fonts that trickle in cost one each.
  const subsets = { en: ['latin'], ro: ['latin', 'latin-ext'], ru: ['latin', 'cyrillic'] }[lang]
  return subsets.flatMap((s) => [font(`sofia-sans-extra-condensed-${s}-wght`), font(`onest-${s}-wght`)]).join('\n    ')
}

const write = async (path, lang, page) => {
  const html = shell
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace('<!--head-->', () => `${headTags(lang, page, origin, base)}\n    ${fonts(lang)}`)
    .replace('<!--app-->', () => render(lang, page))
  await mkdir(`dist/${path}`.replace(/\/?[^/]*$/, ''), { recursive: true })
  await writeFile(`dist/${path}`, html)
}

const urls = []
for (const page of pages) {
  for (const lang of languages) {
    const path = routePath({ lang, page })
    await write(path ? `${path}/index.html` : 'index.html', lang, page)
    urls.push(origin + base + (path && `${path}/`))
  }
}
await write('404.html', 'en', 'missing')
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`)
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${origin}${base}sitemap.xml\n`)
await writeFile('dist/.nojekyll', '')
await rm('dist-ssr', { recursive: true })
console.log(`Prerendered ${urls.length + 1} pages`)
