import { AnimatePresence, m } from 'framer-motion'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useApp, useNow } from '../app-context'
import { DemoLabel } from '../components/DemoLabel'
import { Confirmation } from '../booking/Confirmation'
import { CarStep, ContactStep, ServiceStep, TimeStep, type Errors } from '../booking/Steps'
import { Summary } from '../booking/Summary'
import { Back, Check } from '../components/icons'
import { Total } from '../components/Total'
import { booking as copy, business } from '../content'
import { usesOtherCar, type Booking } from '../lib/booking'
import { fill } from '../lib/format'
import { estimate } from '../lib/pricing'
import { isEmail, isName, isPhone } from '../lib/validate'

function check(b: Booking): Errors {
  switch (b.step) {
    case 0: return { service: b.services.length === 0 }
    case 1: return usesOtherCar(b) ? { carName: b.otherCar.trim().length < 3 } : { make: !b.make, model: Boolean(b.make) && !b.model }
    case 2: return { date: !b.date, time: Boolean(b.date) && b.time === null }
    case 3: return { name: !isName(b.name), phone: !isPhone(b.phone), email: !isEmail(b.email) }
    default: return {}
  }
}

export function BookingSection() {
  const { t, booking, update, toast } = useApp()
  const now = useNow()
  const { step } = booking
  const [tried, setTried] = useState(-1)
  const [touched, setTouched] = useState<Partial<Record<keyof Errors, boolean>>>({})
  const [sending, setSending] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const lastStep = useRef(step)
  const { total } = estimate(booking.services, booking.carClass ?? 'compact')

  // Show an error once a field was left or Continue was pressed, and drop it as soon as it is fixed.
  const found = check(booking)
  const errors = Object.fromEntries(Object.entries(found).map(([k, bad]) => [k, bad && (tried === step || Boolean(touched[k as keyof Errors]))])) as Errors

  useEffect(() => {
    if (lastStep.current === step) return
    lastStep.current = step
    heading.current?.focus({ preventScroll: true })
    const top = form.current?.getBoundingClientRect().top ?? 0
    if (top < 0) form.current?.scrollIntoView()
  }, [step])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (sending || step === 4) return
    if (Object.values(found).some(Boolean)) {
      setTried(step)
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    setTried(-1)
    if (step < 3) return update({ step: step + 1 })
    setSending(true)
    setTimeout(() => {
      setSending(false)
      setTouched({})
      update({ step: 4 })
      toast(t(copy.confirmedToast))
    }, 1100)
  }

  return (
    <section id="booking" className="section border-y border-line bg-panel">
      <div className="wrap">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3 lg:mb-10">
          <div>
            <h2 className="title">{t(copy.title)}</h2>
            <p className="lead mt-3">{t(copy.text)}</p>
          </div>
          {business.demo && <DemoLabel text={copy.demoNote} />}
        </div>

        <form ref={form} noValidate onSubmit={submit} data-hides-bar className="scroll-mt-20">
          <p className="sr-only" role="status">{fill(t(copy.progress), { n: step + 1, total: copy.steps.length })}</p>
          <ol className="grid grid-cols-5 gap-1.5 md:gap-3">
            {copy.steps.map((label, i) => {
              const done = i < step
              const bar = (
                <>
                  <span className="relative block h-1.5 overflow-hidden rounded-[2px] bg-line">
                    <span className={`absolute inset-0 origin-left bg-paper transition-transform duration-400 ease-out ${i <= step ? '' : 'scale-x-0'}`} />
                  </span>
                  <span className={`mt-2 flex items-center gap-1.5 text-[0.8125rem] leading-tight md:text-[0.9375rem] ${i === step ? 'font-semibold' : 'text-steel max-sm:sr-only'}`}>
                    {done && <span className="max-md:hidden"><Check size={16} /></span>}{t(label)}
                  </span>
                </>
              )
              return (
                <li key={label.en} aria-current={i === step ? 'step' : undefined}>
                  {done && step < 4 ? <button type="button" disabled={sending} onClick={() => update({ step: i })} className="block w-full pt-3 pb-1 text-left hover:text-paper">{bar}</button> : <div className="pt-3 pb-1">{bar}</div>}
                </li>
              )
            })}
          </ol>

          <div className={`mt-7 grid gap-10 lg:mt-9 ${step < 4 ? 'lg:grid-cols-[1fr_320px] lg:gap-16' : ''}`}>
            <div className="lg:min-h-[27rem]">
              <AnimatePresence mode="wait" initial={false}>
                <m.div
                  key={step} initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20, transition: { duration: 0.14, ease: [0.55, 0, 1, 0.45] } }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h3 ref={heading} tabIndex={-1} className="mb-6 text-[2.4rem] outline-none md:text-5xl">{t(copy.headings[step] ?? copy.title)}</h3>
                  {step === 0 && <ServiceStep errors={errors} />}
                  {step === 1 && <CarStep errors={errors} />}
                  {step === 2 && now && <TimeStep errors={errors} now={now} />}
                  {step === 3 && <ContactStep errors={errors} onBlur={(field) => { if (booking[field]) setTouched((all) => ({ ...all, [field]: true })) }} />}
                  {step === 4 && <Confirmation />}
                </m.div>
              </AnimatePresence>
            </div>
            {step < 4 && (
              <aside className="hidden border-t-2 border-paper pt-5 lg:block">
                <h3 className="mb-4 font-sans text-base font-semibold tracking-normal">{t(copy.summary)}</h3>
                <Summary />
              </aside>
            )}
          </div>

          {step < 4 && (
            <div className="sticky bottom-0 z-10 -mx-4 mt-6 flex items-center gap-3 border-t border-line bg-panel px-4 py-3 lg:static lg:mx-0 lg:mt-4 lg:px-0 lg:py-6">
              {step > 0 && (
                <button type="button" disabled={sending} onClick={() => update({ step: step - 1 })} className="btn btn-ghost px-4 sm:px-6">
                  <Back /><span className="max-sm:sr-only">{t(copy.back)}</span>
                </button>
              )}
              {total > 0 && <Total value={total} className="ml-1 text-3xl lg:hidden" />}
              <button type="submit" data-tour="continue" aria-disabled={sending} className="btn btn-primary ml-auto grid sm:min-w-52 lg:ml-0">
                <span className={`col-start-1 row-start-1 transition-[opacity,translate] duration-150 ${sending ? '-translate-y-1.5 opacity-0' : ''}`}>{t(step === 3 ? copy.confirm : copy.next)}</span>
                <span aria-hidden={!sending} className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-2.5 transition-opacity duration-150 ${sending ? '' : 'opacity-0'}`}>
                  <span className={`size-4 rounded-full border-2 border-current border-t-transparent ${sending ? 'animate-spin' : ''}`} />{t(copy.sending)}
                </span>
              </button>
            </div>
          )}
        </form>
      </div>
    </section>
  )
}
