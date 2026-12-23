import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion, useApp } from '../app-context'
import { DemoLabel } from '../components/DemoLabel'
import { Arrow, Back, Star } from '../components/icons'
import { reviews as copy } from '../content'
import { fill } from '../lib/format'

export function Reviews() {
  const { t } = useApp()
  const list = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState<'start' | 'end' | null>('start')
  useEffect(() => {
    const el = list.current
    if (!el) return
    const check = () => setEdge(el.scrollLeft < 8 ? 'start' : el.scrollLeft + el.clientWidth > el.scrollWidth - 8 ? 'end' : null)
    // No check on mount: it would force a layout while the page is starting, and the list always starts at the start.
    el.addEventListener('scroll', check, { passive: true })
    return () => el.removeEventListener('scroll', check)
  }, [])
  const step = (direction: number) => {
    const width = list.current?.firstElementChild?.getBoundingClientRect().width ?? 0
    list.current?.scrollBy({ left: direction * (width + 20), behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }
  return (
    <section id="reviews" className="section overflow-hidden">
      <div className="wrap">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 lg:mb-12">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <h2 className="title">{t(copy.title)}</h2>
            <DemoLabel text={copy.demoNote} />
          </div>
          <div className="flex gap-2">
            <button type="button" className="icon-btn border border-steel" disabled={edge === 'start'} onClick={() => step(-1)} aria-label={t(copy.previous)}><Back /></button>
            <button type="button" className="icon-btn border border-steel" disabled={edge === 'end'} onClick={() => step(1)} aria-label={t(copy.next)}><Arrow /></button>
          </div>
        </div>
        <ul ref={list} tabIndex={0} aria-label={t(copy.title)} className="-mr-[clamp(16px,4vw,56px)] flex snap-x snap-mandatory gap-5 overflow-x-auto pr-[clamp(16px,4vw,56px)] pb-4 [scrollbar-width:none]">
          {copy.items.map((review) => (
            <li key={review.name.en} className="flex w-[min(86%,34rem)] shrink-0 snap-start flex-col rounded-panel bg-panel p-6 md:p-9">
              <p className="flex gap-1 text-paper" role="img" aria-label={fill(t(copy.rating), { n: review.rating })}>
                {[1, 2, 3, 4, 5].map((n) => <Star key={n} filled={n <= review.rating} />)}
              </p>
              <blockquote className="mt-5 mb-8 font-display text-[1.9rem] leading-[1.08] font-bold text-balance md:text-[2.4rem]">{t(review.text)}</blockquote>
              <p className="mt-auto"><span className="block font-semibold">{t(review.name)}</span><span className="text-steel">{review.car}</span></p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
