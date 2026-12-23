import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useApp } from '../app-context'
import { Arrow, Check, Clock, Close } from '../components/icons'
import { Picture } from '../components/Picture'
import { common, services, type Service } from '../content'
import { duration, fill, money } from '../lib/format'

export function Services() {
  const { t, lang, startBooking, booking } = useApp()
  const drawer = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState<Service>()
  const from = (s: Service) => fill(t(common.from), { price: money(s.price, lang) })
  return (
    <section id="services" className="section">
      <div className="wrap">
        <div className="mb-10 grid gap-4 lg:mb-14 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <h2 className="title max-w-[14ch]">{t(common.allServices)}</h2>
          <p className="lead lg:justify-self-end">{t(common.allServicesText)}</p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {services.map((service) => (
            <li key={service.id} className="group relative flex flex-col overflow-hidden rounded-panel bg-panel outline-accent has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-3">
              <div className="relative aspect-[4/3] overflow-hidden bg-[radial-gradient(70%_80%_at_50%_40%,#343a3f,var(--color-panel))]">
                <Picture
                  name={service.image} widths={[480, 900]} sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw" alt="" width={900} height={675}
                  className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 group-hover:-rotate-1"
                />
              </div>
              <div className="flex flex-1 flex-col p-5 lg:p-6">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-[2rem]">{t(service.name)}</h3>
                  <p className="figure shrink-0 text-[1.75rem]">{from(service)}</p>
                </div>
                <p className="mt-2 mb-5 text-steel">{t(service.short)}</p>
                <div className="mt-auto flex items-center justify-between text-[0.9375rem]">
                  <span className="flex items-center gap-2 text-steel"><Clock size={18} />{duration(service.minutes, lang)}</span>
                  <button
                    type="button" aria-haspopup="dialog" className="flex min-h-11 items-center gap-2 font-semibold outline-none before:absolute before:inset-0"
                    onClick={() => {
                      // Render first, so the dialog can move focus to its close button.
                      flushSync(() => setOpen(service))
                      drawer.current?.showModal()
                    }}
                  >
                    {t(common.details)}<span className="sr-only">: {t(service.name)}</span>
                    <span className="transition-transform duration-200 group-hover:translate-x-1"><Arrow size={18} /></span>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <dialog ref={drawer} className="drawer" aria-labelledby="drawer-title" onClick={(e) => { if (e.target === e.currentTarget) drawer.current?.close() }}>
        {open && (
          <div className="flex min-h-full flex-col">
            <div className="relative aspect-[16/9] shrink-0 overflow-hidden bg-[radial-gradient(70%_80%_at_50%_40%,#3a4146,var(--color-panel))] md:aspect-[4/3]">
              <Picture key={open.id} name={open.image} widths={[480, 900]} sizes="520px" alt="" width={900} height={675} className="size-full object-cover" />
              <button type="button" onClick={() => drawer.current?.close()} aria-label={t(common.close)} className="icon-btn absolute top-3 right-3 bg-ink"><Close /></button>
            </div>
            <div className="p-6 pt-5 md:p-8">
              <h3 id="drawer-title" className="text-5xl">{t(open.name)}</h3>
              <p className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
                <span className="figure text-3xl">{from(open)}</span>
                <span className="flex items-center gap-2 text-steel"><Clock size={18} />{duration(open.minutes, lang)}</span>
              </p>
              <p className="mt-5">{t(open.detail)}</p>
              <h4 className="mt-7 mb-3 font-semibold">{t(common.included)}</h4>
              <ul className="grid gap-2.5">
                {open.includes.map((line) => (
                  <li key={line.en} className="flex gap-3 text-steel"><span className="mt-0.5 text-paper"><Check /></span>{t(line)}</li>
                ))}
              </ul>
            </div>
            <div className="sticky bottom-0 mt-auto border-t border-line bg-panel p-4 md:px-8 md:py-5">
              <button
                type="button" className="btn btn-primary w-full"
                onClick={() => {
                  drawer.current?.close()
                  const services = booking.step === 4 ? [] : booking.services
                  startBooking({ services: [...new Set([...services, open.id])], step: 1 })
                }}
              >
                {t(common.addToBooking)}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  )
}
