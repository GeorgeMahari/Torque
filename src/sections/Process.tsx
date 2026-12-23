import { m, useScroll, useSpring, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { useApp } from '../app-context'
import { process } from '../content'

/** A nut runs down the thread as you scroll and tightens at the last step. */
export function Process() {
  const { t } = useApp()
  const track = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: track, offset: ['start 65%', 'end 60%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 0.001 })
  const top = useTransform(progress, (v) => `${v * 100}%`)
  const turn = useTransform(progress, (v) => v * 900)
  return (
    <section id="process" className="border-y border-line bg-panel">
      <div className="wrap section grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 className="title max-w-[12ch]">{t(process.title)}</h2>
          <p className="lead mt-5 max-w-[40ch]!">{t(process.text)}</p>
        </div>
        <ol ref={track} className="relative">
          <div aria-hidden="true" className="absolute inset-y-0 left-[21px] w-[6px] bg-[repeating-linear-gradient(172deg,#4b5257_0_2px,#2a2e31_2px_5px)]">
            <m.div style={{ scaleY: progress }} className="absolute inset-0 origin-top bg-[repeating-linear-gradient(172deg,var(--color-paper)_0_2px,var(--color-steel)_2px_5px)]" />
            <m.div style={{ top }} className="absolute left-1/2 z-10 -mt-6 -ml-6 size-12">
              <m.svg viewBox="0 0 48 48" style={{ rotate: turn }} className="size-full">
                <path d="M24 3 42.2 13.5v21L24 45 5.8 34.5v-21Z" fill="var(--color-paper)" stroke="var(--color-panel)" strokeWidth="4" />
                <circle cx="24" cy="24" r="8.5" fill="var(--color-panel)" />
                <circle cx="24" cy="24" r="12.5" fill="none" stroke="var(--color-steel)" />
              </m.svg>
            </m.div>
          </div>
          {process.steps.map((step, i) => (
            <li key={step.title.en} className="grid grid-cols-[auto_1fr] gap-x-5 py-8 pl-[72px] first:pt-0 last:pb-0 md:gap-x-8 md:py-12 md:pl-24">
              <span aria-hidden="true" className="figure w-[.6em] text-[4rem] text-steel md:text-[6rem]">{i + 1}</span>
              <div className="pt-1 md:pt-2">
                <h3 className="text-[2rem] md:text-[2.6rem]">{t(step.title)}</h3>
                <p className="mt-2.5 max-w-[44ch] text-steel">{t(step.text)}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
