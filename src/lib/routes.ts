import { languages, type Lang } from '../content'

export const pages = ['home', 'privacy', 'terms'] as const
export type Page = (typeof pages)[number] | 'missing'
export interface Route { lang: Lang; page: Page }

/** Path below the base, without slashes at the ends: "", "ro", "ro/privacy". */
export const routePath = ({ lang, page }: Route) =>
  [lang === 'en' ? '' : lang, page === 'home' ? '' : page].filter(Boolean).join('/')

export function href(route: Route, base = import.meta.env.BASE_URL) {
  const path = routePath(route)
  return base + (path && `${path}/`)
}

export function parseRoute(pathname: string, base = import.meta.env.BASE_URL): Route {
  const path = (pathname.startsWith(base) ? pathname.slice(base.length) : pathname).replace(/^\/|\/$|\/?index\.html$/g, '')
  for (const lang of languages) for (const page of pages) if (routePath({ lang, page }) === path) return { lang, page }
  return { lang: 'en', page: 'missing' }
}
