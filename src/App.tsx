import { LazyMotion, MotionConfig } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { AppContext, layOutEverything, prefersReducedMotion, scrollToId, type AppState } from './app-context'
import { Footer, Header, MobileBar, Toasts } from './components/Shell'
import { seo } from './content'
import { changeBooking, emptyBooking, type Booking } from './lib/booking'
import { href, parseRoute, type Route } from './lib/routes'
import { Home } from './sections/Home'
import { Legal, Missing } from './sections/Legal'

const motionFeatures = () => import('./motion-features').then((file) => file.default)

export function App({ initial }: { initial: Route }) {
  const [route, setRoute] = useState(initial)
  const [booking, setBooking] = useState<Booking>(emptyBooking)
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([])
  const nextToast = useRef(0)
  const { lang, page } = route

  /** Swaps the page inside a view transition where the browser has one. */
  const show = useCallback((next: Route, after: () => void) => {
    const swap = () => {
      flushSync(() => setRoute(next))
      document.documentElement.lang = next.lang
      document.title = seo[next.page].title[next.lang]
      after()
    }
    if (document.startViewTransition && !prefersReducedMotion()) document.startViewTransition(swap)
    else swap()
  }, [])

  const go = useCallback((next: Route, hash = '') => {
    const samePage = next.page === page
    if (samePage && next.lang === lang) {
      if (hash) scrollToId(hash)
      else scrollTo({ top: 0 })
      return
    }
    history.pushState(null, '', href(next) + location.search + (hash && `#${hash}`))
    show(next, () => {
      if (samePage) return
      layOutEverything()
      if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' })
      else scrollTo({ top: 0, behavior: 'instant' })
    })
  }, [lang, page, show])

  useEffect(() => {
    const back = () => {
      const next = parseRoute(location.pathname)
      if (next.page !== page || next.lang !== lang) show(next, () => undefined)
    }
    addEventListener('popstate', back)
    return () => removeEventListener('popstate', back)
  }, [lang, page, show])

  // ?tour plays a guided walkthrough for screen recordings.
  useEffect(() => {
    if (new URLSearchParams(location.search).has('tour') && initial.page === 'home') void import('./tour').then((tour) => tour.start())
  }, [initial.page])

  const toast = useCallback((text: string) => {
    const id = nextToast.current++
    setToasts((all) => [...all.slice(-2), { id, text }])
    setTimeout(() => setToasts((all) => all.filter((item) => item.id !== id)), 4000)
  }, [])

  const app = useMemo<AppState>(() => ({
    lang, route, go, booking, toast,
    t: (text) => text[lang],
    update: (patch) => setBooking((b) => changeBooking(b, patch)),
    startBooking: (patch) => {
      if (patch) setBooking((b) => changeBooking(b.step === 4 ? emptyBooking : b, patch))
      if (page === 'home') scrollToId('booking')
      else go({ lang, page: 'home' }, 'booking')
    },
  }), [lang, page, route, go, booking, toast])

  return (
    <AppContext value={app}>
      <MotionConfig reducedMotion="user">
        <LazyMotion features={motionFeatures} strict>
          <Header />
          <main id="main" tabIndex={-1} className="outline-none">
            {page === 'home' ? <Home /> : page === 'missing' ? <Missing /> : <Legal page={page} />}
          </main>
          <Footer />
          <MobileBar />
          <Toasts items={toasts} />
        </LazyMotion>
      </MotionConfig>
    </AppContext>
  )
}
