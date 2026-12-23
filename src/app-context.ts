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

export function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}
