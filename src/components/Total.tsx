import { animate } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { prefersReducedMotion, useApp } from '../app-context'
import { money } from '../lib/format'

/** A price that rolls to its new value. */
export function Total({ value, className = '' }: { value: number; className?: string }) {
  const { lang } = useApp()
  const ref = useRef<HTMLSpanElement>(null)
  const shown = useRef(value)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const run = animate(shown.current, value, {
      duration: prefersReducedMotion() ? 0 : 0.4, ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => { shown.current = v; el.textContent = money(Math.round(v), lang) },
    })
    return () => run.stop()
  }, [value, lang])
  return (
    <span className={`figure ${className}`}>
      <span className="sr-only">{money(value, lang)}</span>
      <span ref={ref} aria-hidden="true" suppressHydrationWarning>{money(value, lang)}</span>
    </span>
  )
}
