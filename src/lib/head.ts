import { brand, business, languages, seo, services, type Lang } from '../content'
import { href, type Page } from './routes'

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Head tags for one prerendered page. `origin` has no trailing slash and `base` starts and ends with one. */
export function headTags(lang: Lang, page: Page, origin: string, base: string) {
  const { title, description } = seo[page]
  const url = (l: Lang) => origin + href({ lang: l, page }, base)
  const image = `${origin}${base}og.jpg`
  const tags = [
    `<title>${escape(title[lang])}</title>`,
    `<meta name="description" content="${escape(description[lang])}" />`,
  ]
  if (page === 'missing') return [...tags, '<meta name="robots" content="noindex" />'].join('\n    ')
  tags.push(
    `<link rel="canonical" href="${url(lang)}" />`,
    ...languages.map((l) => `<link rel="alternate" hreflang="${l}" href="${url(l)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${url('en')}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${escape(brand.name)}" />`,
    `<meta property="og:title" content="${escape(title[lang])}" />`,
    `<meta property="og:description" content="${escape(description[lang])}" />`,
    `<meta property="og:url" content="${url(lang)}" />`,
    `<meta property="og:locale" content="${business.locales[lang].replace('-', '_')}" />`,
    `<meta property="og:image" content="${image}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
  )
  // Search engines should not learn about a business that does not exist.
  if (!business.demo && page === 'home') {
    const data = {
      '@context': 'https://schema.org', '@type': 'AutoRepair', name: brand.name, url: url(lang), image,
      telephone: business.phone, email: business.email, address: business.address[lang],
      makesOffer: services.map((s) => ({ '@type': 'Offer', name: s.name[lang], price: s.price, priceCurrency: business.currency.code })),
    }
    tags.push(`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`)
  }
  return tags.join('\n    ')
}
