import { useState, type CSSProperties } from 'react'
import { useApp } from '../app-context'
import { DemoLabel } from '../components/DemoLabel'
import { Picture } from '../components/Picture'
import { beforeAfter as copy } from '../content'

export function BeforeAfter() {
  const { t, startBooking } = useApp()
  const [pos, setPos] = useState(50)
  const image = { widths: [640, 1100, 1600], sizes: '(min-width: 1024px) 860px, 100vw', width: 1600, height: 1200, className: 'absolute inset-0 size-full object-cover' } as const
  return (
    <section id="detailing" className="section">
      <div className="wrap grid items-center gap-8 lg:grid-cols-[1.75fr_1fr] lg:gap-16">
        <div className="compare relative aspect-square overflow-hidden rounded-panel sm:aspect-[4/3]" style={{ '--pos': `${pos}%` } as CSSProperties}>
          <Picture {...image} name={copy.beforeImage} alt={t(copy.beforeAlt)} />
          <div className="after absolute inset-0"><Picture {...image} name={copy.afterImage} alt={t(copy.afterAlt)} /></div>
          <span className={`absolute bottom-4 left-4 rounded-control bg-ink px-3 py-1.5 text-sm font-medium transition-opacity ${pos < 18 ? 'opacity-0' : ''}`}>{t(copy.before)}</span>
          <span className={`absolute right-4 bottom-4 rounded-control bg-ink px-3 py-1.5 text-sm font-medium transition-opacity ${pos > 82 ? 'opacity-0' : ''}`}>{t(copy.after)}</span>
          <DemoLabel text={copy.demoNote} className="absolute top-4 left-4 bg-ink" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-(--pos) w-0.5 -translate-x-1/2 bg-paper">
            <span className="absolute top-1/2 left-1/2 grid size-14 -translate-1/2 place-items-center rounded-full bg-paper text-ink">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5" /></svg>
            </span>
          </div>
          <input
            type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label={t(copy.slider)} aria-valuetext={`${t(copy.after)}: ${100 - pos}%`}
            className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
          />
        </div>
        <div>
          <h2 className="title max-w-[11ch]">{t(copy.title)}</h2>
          <p className="lead mt-5">{t(copy.text)}</p>
          <button type="button" onClick={() => startBooking({ services: ['detailing'], step: 1 })} className="btn btn-ghost mt-8">{t(copy.cta)}</button>
        </div>
      </div>
    </section>
  )
}
