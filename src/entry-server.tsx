import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './App'
import type { Lang } from './content'
import { business, languages } from './content'
import { headTags } from './lib/head'
import { pages, routePath, type Page } from './lib/routes'

export const render = (lang: Lang, page: Page) => renderToString(<StrictMode><App initial={{ lang, page }} /></StrictMode>)
export { business, headTags, languages, pages, routePath }
