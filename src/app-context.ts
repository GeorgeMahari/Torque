import { createContext, use, useEffect, useState } from 'react'
import type { Lang, Text } from './content'
import type { Booking } from './lib/booking'
import type { Route } from './lib/routes'
import { workshopTime, type LocalTime } from './lib/schedule'

export interface AppState {
  lang: Lang
  route: Route
  t: (text: Text) => string
  go: (route: Route, hash?: string) => void
  booking: Booking
  update: (patch: Partial<Booking>) => void
  /** Prefills the booking form and scrolls to it. */
  startBooking: (patch?: Partial<Booking>) => void
  toast: (message: string) => void
}

export const AppContext = createContext<AppState | null>(null)

export function useApp() {
  const app = use(AppContext)
  if (!app) throw new Error('useApp needs AppContext')
  return app
}

/** Workshop time, or null until the page runs in a browser. */
export function useNow(): LocalTime | null {
  const [now, setNow] = useState<LocalTime | null>(null)
  useEffect(() => {
    const tick = () => setNow(workshopTime(new Date()))
    tick()
    const timer = setInterval(tick, 30_000)
    return () => clearInterval(timer)
  }, [])
  return now
}

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Lays out one waiting section. Returns false when none is left. */
function revealNext() {
  const section = document.querySelector('.later')
  section?.classList.remove('later')
  return Boolean(section)
}

/** Lays out the off-screen sections one by one while the browser is idle. */
export function revealSections() {
  const idle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 60))
  const step = () => { if (revealNext()) idle(step) }
  idle(step)
}

/** Heights must be real before scrolling somewhere, or the page would stop in the wrong place. */
export function layOutEverything() {
  document.querySelectorAll('.later').forEach((el) => el.classList.remove('later'))
}

export function scrollToId(id: string) {
  layOutEverything()
  document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}
