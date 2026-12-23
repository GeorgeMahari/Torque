import { AnimatePresence, m } from 'framer-motion'
import { useState } from 'react'
import { useApp } from '../app-context'
import { Clock } from '../components/icons'
import { ClassOptions, ServiceOptions } from '../components/Options'
import { Total } from '../components/Total'
import { calculator as copy, type CarClassId } from '../content'
import { duration, money } from '../lib/format'
import { estimate } from '../lib/pricing'

export function Calculator() {
  const { t, lang, startBooking, toast } = useApp()
  const [carClass, setCarClass] = useState<CarClassId>('compact')
  const [selected, setSelected] = useState<string[]>(['oil'])
  const { lines, total, minutes } = estimate(selected, carClass)
  return (
    <section id="prices" className="section border-t border-line">
      <div className="wrap">
        <h2 className="title">{t(copy.title)}</h2>
        <p className="lead mt-4">{t(copy.text)}</p>
        <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[1.7fr_1fr] lg:gap-16">
          <div className="grid content-start gap-8">
            <fieldset>
              <legend className="mb-3 font-semibold">{t(copy.carClass)}</legend>
              <ClassOptions name="calc-class" value={carClass} onChange={setCarClass} tour="class" />
            </fieldset>
            <fieldset>
              <legend className="mb-3 font-semibold">{t(copy.services)}</legend>
              <ServiceOptions selected={selected} carClass={carClass} onChange={setSelected} tour="calc" />
            </fieldset>
          </div>
          <div className="flex flex-col border-t-2 border-paper pt-6 lg:min-h-[25rem]" data-tour="total">
            <p className="font-semibold">{t(copy.total)}</p>
            <Total value={total} className="mt-2 text-[clamp(5rem,4rem+4vw,8rem)]" />
            <div aria-live="polite" className="sr-only">{`${t(copy.total)}: ${money(total, lang)}`}</div>
            {lines.length === 0 ? (
              <p className="mt-4 text-steel">{t(copy.empty)}</p>
            ) : (
              <>
                <p className="mt-3 flex items-center gap-2 text-steel"><Clock size={18} />{t(copy.time)}: {duration(minutes, lang)}</p>
                <ul className="mt-5">
                  <AnimatePresence initial={false}>
                    {lines.map(({ service, price }) => (
                      <m.li
                        key={service.id} layout="position" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="flex justify-between gap-4 border-b border-line py-2.5"
                      >
                        <span>{t(service.name)}</span><span className="tabular-nums">{money(price, lang)}</span>
                      </m.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </>
            )}
            <div className="mt-auto pt-7">
              <button
                type="button" disabled={!lines.length} data-tour="calc-book" className="btn btn-primary w-full disabled:bg-line disabled:text-steel"
                onClick={() => { startBooking({ services: selected, carClass, step: 1 }); toast(t(copy.carried)) }}
              >
                {t(copy.cta)}
              </button>
              <p className="mt-3 text-sm text-steel">{t(copy.note)}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
