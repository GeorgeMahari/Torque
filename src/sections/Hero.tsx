import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useApp } from '../app-context'
import { ContactLink } from '../components/ContactLink'
import { Phone } from '../components/icons'
import { Picture } from '../components/Picture'
import { common, hero } from '../content'

const HeroScene = lazy(() => import('../three/HeroScene'))

/** Reduced motion, data saver, few cores or software rendering all keep the still image. */
function canRun3D() {
  const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || device.connection?.saveData) return false
  if (device.hardwareConcurrency < 4 || (device.deviceMemory ?? 8) < 4) return false
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true })
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return Boolean(gl)
}

export function Hero() {
  const { t, startBooking } = useApp()
  const stage = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(true)
  const onReady = useCallback(() => setReady(true), [])

  useEffect(() => {
    const load = () => { if (canRun3D()) setMounted(true) }
    // Phones wait for the first touch or scroll, so the 3D never competes with loading the page.
    if (matchMedia('(pointer: coarse), (max-width: 767px)').matches) {
      const events = ['pointerdown', 'scroll', 'keydown'] as const
      const first = () => {
        events.forEach((e) => removeEventListener(e, first))
        load()
      }
      events.forEach((e) => addEventListener(e, first, { passive: true }))
      return () => events.forEach((e) => removeEventListener(e, first))
    }
    const timer = setTimeout(load, 600)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!stage.current) return
    let inView = true
    const sync = () => setActive(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => { inView = Boolean(entry?.isIntersecting); sync() })
    observer.observe(stage.current)
    document.addEventListener('visibilitychange', sync)
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', sync) }
  }, [])

  return (
    <section id="top" className="relative overflow-hidden">
      <div className="wrap relative flex min-h-[max(600px,calc(100svh-7rem))] flex-col pt-24 md:justify-center md:py-28">
        <div className="relative z-10 md:max-w-[54%]">
          <h1 className="max-w-[13ch] text-[clamp(3.4rem,1.6rem+6.2vw,7.5rem)] leading-[.9]">{t(hero.title)}</h1>
          <p className="lead mt-5 max-w-[42ch]! text-paper! md:mt-7">{t(hero.text)}</p>
          <div data-hides-bar className="mt-7 flex flex-wrap gap-3 md:mt-9">
            <button type="button" data-tour="hero-book" onClick={() => startBooking()} className="btn btn-primary">{t(common.book)}</button>
            <ContactLink channel="phone" className="btn btn-ghost"><Phone />{t(common.call)}</ContactLink>
          </div>
        </div>
        <div
          ref={stage}
          className="relative mt-4 -mb-[34vw] aspect-square w-[118vw] self-center md:absolute md:top-1/2 md:right-[max(-9vw,-130px)] md:m-0 md:-translate-y-1/2 lg:top-[4.5rem] lg:translate-y-0 2xl:-right-56 md:w-[min(60vw,1000px)]"
        >
          <Picture
            name="hero" widths={[560, 840, 1200]} sizes="(min-width: 768px) min(60vw, 1000px), 118vw" alt={t(hero.imageAlt)} width={1200} height={1200} priority
            className={`absolute inset-0 size-full transition-opacity duration-500 ${ready ? 'opacity-0' : ''}`}
          />
          {mounted && (
            <div className={`absolute inset-0 transition-opacity duration-300 ${ready ? '' : 'opacity-0'}`}>
              <Suspense fallback={null}><HeroScene active={active} onReady={onReady} /></Suspense>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
