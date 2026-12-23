import { animate, useInView } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { prefersReducedMotion, useApp } from '../app-context'
import { DemoLabel } from '../components/DemoLabel'
import { trust } from '../content'
import { number } from '../lib/format'

function CountUp({ value, decimals, suffix }: { value: number; decimals: number; suffix: string }) {
  const { lang } = useApp()
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const final = number(value, lang, decimals) + suffix
  useEffect(() => {
    const el = ref.current
    if (!el || !seen || prefersReducedMotion()) return
    const run = animate(0, value, {
      duration: 1.4, ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => { el.textContent = number(v, lang, decimals) + suffix },
    })
    return () => { run.stop(); el.textContent = final }
  }, [seen, value, decimals, suffix, lang, final])
  // The hidden copy holds the final width, so nothing shifts while counting.
  return (
    <span className="figure relative block text-[clamp(2.75rem,2rem+2.4vw,4.25rem)]">
      <span aria-hidden="true" className="invisible">{final}</span>
      <span aria-hidden="true" ref={ref} className="absolute inset-y-0 left-0">{final}</span>
      <span className="sr-only">{final}</span>
    </span>
  )
}

export function Trust() {
  const { t } = useApp()
  return (
    <section aria-label={t(trust.title)} className="relative z-10 border-y border-line bg-ink">
      <div className="wrap relative py-8 md:py-10">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-7 md:grid-cols-4">
          {trust.items.map((item) => (
            <li key={item.label.en}>
              <CountUp {...item} />
              <span className="mt-1.5 block text-[0.9375rem] leading-snug text-steel">{t(item.label)}</span>
            </li>
          ))}
        </ul>
        <DemoLabel text={trust.demoNote} className="mt-6 md:absolute md:-top-3.5 md:right-[clamp(16px,4vw,56px)] md:mt-0 md:bg-ink" />
      </div>
    </section>
  )
}
