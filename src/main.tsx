import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { parseRoute } from './lib/routes'
import './styles/index.css'

const root = document.getElementById('root')
if (!root) throw new Error('No #root element')
const route = parseRoute(location.pathname)
const app = <StrictMode><App initial={route} /></StrictMode>

// Built pages arrive prerendered; the dev server sends an empty root.
if (root.firstElementChild) hydrateRoot(root, app)
else {
  document.documentElement.lang = route.lang
  createRoot(root).render(app)
}
