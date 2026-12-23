import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { useApp } from '../app-context'
import { Arrow, Back } from '../components/icons'
import { ClassOptions, ServiceOptions } from '../components/Options'
import { booking as copy, business, carClasses, carMakes } from '../content'
import { OTHER, usesOtherCar } from '../lib/booking'
import { clock, day, fill, longDay } from '../lib/format'
import { estimate } from '../lib/pricing'
import { addDays, addMonths, hasFreeSlot, monthGrid, needsOvernight, slotsOn, type LocalTime, type Slot } from '../lib/schedule'

export type Errors = Partial<Record<keyof typeof copy.errors, boolean>>

export function ErrorText({ id, show, name }: { id: string; show?: boolean; name: keyof typeof copy.errors }) {
  const { t } = useApp()
  return <p id={id} className="mt-1.5 min-h-6 text-sm text-danger">{show ? t(copy.errors[name]) : ''}</p>
}

const sorted = (values: string[]) => [...values].sort((a, b) => a.localeCompare(b))

export function ServiceStep({ errors }: { errors: Errors }) {
  const { booking, update } = useApp()
  return (
    <div>
      <ServiceOptions selected={booking.services} carClass={booking.carClass ?? 'compact'} onChange={(services) => update({ services })} invalid={errors.service ? 'service-error' : undefined} />
      <ErrorText id="service-error" show={errors.service} name="service" />
    </div>
  )
}

export function CarStep({ errors }: { errors: Errors }) {
  const { t, booking, update } = useApp()
  const models = carMakes[booking.make] ?? {}
  const other = usesOtherCar(booking)
  const carClass = carClasses.find((c) => c.id === booking.carClass)
  return (
    <div className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
      <div>
        <label htmlFor="make" className="mb-1.5 block font-medium">{t(copy.make)}</label>
        <select id="make" className="field" value={booking.make} aria-invalid={errors.make} aria-describedby="make-error" onChange={(e) => update({ make: e.target.value, model: '' })}>
          <option value="" disabled>{t(copy.choose)}</option>
          {sorted(Object.keys(carMakes)).map((make) => <option key={make}>{make}</option>)}
          <option value={OTHER}>{t(copy.otherMake)}</option>
        </select>
        <ErrorText id="make-error" show={errors.make} name="make" />
      </div>
      {booking.make !== OTHER && (
        <div>
          <label htmlFor="model" className="mb-1.5 block font-medium">{t(copy.model)}</label>
          <select
            id="model" className="field disabled:opacity-50" value={booking.model} disabled={!booking.make} aria-invalid={errors.model} aria-describedby="model-error"
            onChange={(e) => update({ model: e.target.value, carClass: models[e.target.value] ?? booking.carClass })}
          >
            <option value="" disabled>{t(copy.choose)}</option>
            {sorted(Object.keys(models)).map((model) => <option key={model}>{model}</option>)}
            <option value={OTHER}>{t(copy.otherModel)}</option>
          </select>
          <ErrorText id="model-error" show={errors.model} name="model" />
        </div>
      )}
      {other ? (
        <div className="grid gap-3 sm:col-span-2">
          <div>
            <label htmlFor="other-car" className="mb-1.5 block font-medium">{t(copy.carName)}</label>
            <input id="other-car" className="field" value={booking.otherCar} maxLength={60} aria-invalid={errors.carName} aria-describedby="car-error" onChange={(e) => update({ otherCar: e.target.value })} />
            <ErrorText id="car-error" show={errors.carName} name="carName" />
          </div>
          <fieldset>
            <legend className="mb-2 font-medium">{t(copy.carClass)}</legend>
            <ClassOptions name="booking-class" value={booking.carClass ?? 'compact'} onChange={(carClass) => update({ carClass })} />
          </fieldset>
        </div>
      ) : (
        booking.model && carClass && <p className="text-steel sm:col-span-2">{fill(t(copy.classNote), { name: t(carClass.name) })}</p>
      )}
    </div>
  )
}

/** Stands in for a server call, so the loading state is real. */
const fetchSlots = (date: string, minutes: number, now: LocalTime) =>
  new Promise<Slot[]>((resolve) => setTimeout(() => resolve(slotsOn(date, minutes, now)), 450))

export function TimeStep({ errors, now }: { errors: Errors; now: LocalTime }) {
  const { t, lang, booking, update } = useApp()
  const { minutes } = estimate(booking.services, 'compact')
  const last = addDays(now.date, business.booking.daysAhead)
  const firstFree = useMemo(() => {
    for (let d = now.date; d <= last; d = addDays(d, 1)) if (hasFreeSlot(d, minutes, now)) return d
    return now.date
  }, [now, last, minutes])
  const [month, setMonth] = useState((booking.date ?? firstFree).slice(0, 7))
  const [loaded, setLoaded] = useState<{ key: string; slots: Slot[] }>()
  const grid = useRef<HTMLTableElement>(null)
  const key = `${booking.date ?? ''} ${minutes}`
  const slots = loaded?.key === key ? loaded.slots : null
  const latestNow = useRef(now)
  useEffect(() => { latestNow.current = now }, [now])

  useEffect(() => {
    if (!booking.date) return
    let current = true
    void fetchSlots(booking.date, minutes, latestNow.current).then((result) => { if (current) setLoaded({ key, slots: result }) })
    return () => { current = false }
  }, [booking.date, minutes, key])

  const days = monthGrid(month)
  const free = days.flat().filter((d): d is string => d !== null && hasFreeSlot(d, minutes, now))
  const tabStop = booking.date && free.includes(booking.date) ? booking.date : free[0]

  /** Arrow keys move between free days, like a native date picker. */
  const move = (event: KeyboardEvent, from: string) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key]
    if (!by) return
    event.preventDefault()
    for (let d = addDays(from, by); d.startsWith(month); d = addDays(d, by)) {
      if (free.includes(d)) {
        grid.current?.querySelector<HTMLElement>(`[data-date="${d}"]`)?.focus()
        return
      }
    }
  }

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <button type="button" className="icon-btn" aria-label={t(copy.prevMonth)} disabled={month <= now.date.slice(0, 7)} onClick={() => setMonth(addMonths(month, -1))}><Back /></button>
          <p aria-live="polite" className="font-semibold first-letter:uppercase">{day(`${month}-01`, lang, { month: 'long', year: 'numeric' })}</p>
          <button type="button" className="icon-btn" aria-label={t(copy.nextMonth)} disabled={month >= last.slice(0, 7)} onClick={() => setMonth(addMonths(month, 1))}><Arrow /></button>
        </div>
        <table ref={grid} aria-label={t(copy.pickDate)} aria-describedby="date-error" className="w-full table-fixed text-center">
          <thead>
            <tr>
              {Array.from({ length: 7 }, (_, i) => `2024-01-0${i + 1}`).map((d) => (
                <th key={d} scope="col" abbr={day(d, lang, { weekday: 'long' })} className="pb-1 text-[0.8125rem] font-medium text-steel">{day(d, lang, { weekday: 'short' })}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((week) => (
              <tr key={week.find(Boolean)}>
                {week.map((d, i) => {
                  if (!d) return <td key={i} />
                  const available = free.includes(d)
                  const selected = d === booking.date
                  return (
                    <td key={i} className="p-0.5">
                      <button
                        type="button" data-date={d} data-tour={d === firstFree ? 'first-day' : undefined} disabled={!available} tabIndex={d === tabStop ? 0 : -1} aria-pressed={selected}
                        aria-label={longDay(d, lang) + (available ? '' : `, ${t(copy.unavailable)}`)}
                        onKeyDown={(e) => move(e, d)} onClick={() => update({ date: d })}
                        className={`grid h-11 w-full place-items-center rounded-control font-medium tabular-nums transition-colors ${selected ? 'bg-accent text-on-accent' : available ? 'bg-ink hover:bg-line' : 'text-[#80888e] line-through decoration-1'} ${d === now.date && !selected ? 'ring-1 ring-steel ring-inset' : ''}`}
                      >
                        {Number(d.slice(8))}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <ErrorText id="date-error" show={errors.date} name="date" />
      </div>

      <div aria-busy={Boolean(booking.date && !slots)}>
        {needsOvernight(minutes) && <p className="mb-4 rounded-control bg-ink p-4 text-[0.9375rem]">{t(copy.overnight)}</p>}
        {!booking.date ? (
          <p className="pt-2.5 text-steel">{t(copy.pickDateFirst)}</p>
        ) : (
          <fieldset aria-describedby="time-error">
            <legend className="mb-3 pt-2.5 font-semibold">{fill(t(copy.pickTime), { date: day(booking.date, lang, { weekday: 'short', day: 'numeric', month: 'long' }) })}</legend>
            <div className="grid grid-cols-4 gap-2">
              {slots?.map((slot) => (
                <button
                  key={slot.minutes} type="button" disabled={!slot.free} aria-pressed={booking.time === slot.minutes} data-tour={slot.free ? 'slot' : undefined}
                  aria-label={slot.free ? undefined : `${clock(slot.minutes)}, ${t(copy.unavailable)}`}
                  onClick={() => update({ time: slot.minutes })}
                  className={`h-11 rounded-control font-medium tabular-nums transition-colors ${booking.time === slot.minutes ? 'bg-accent text-on-accent' : slot.free ? 'bg-ink hover:bg-line' : 'text-[#80888e] line-through decoration-1'}`}
                >
                  {clock(slot.minutes)}
                </button>
              ))}
              {!slots && Array.from({ length: 20 }, (_, i) => <span key={i} className="skeleton h-11" />)}
            </div>
            {!slots && <p role="status" className="sr-only">{t(copy.loadingSlots)}</p>}
            {slots && !slots.some((s) => s.free) && <p className="mt-3 text-steel">{t(copy.noSlots)}</p>}
            <ErrorText id="time-error" show={errors.time} name="time" />
          </fieldset>
        )}
      </div>
    </div>
  )
}

export function ContactStep({ errors, onBlur }: { errors: Errors; onBlur: (field: 'name' | 'phone' | 'email') => void }) {
  const { t, booking, update } = useApp()
  const fields = [
    { id: 'name', type: 'text', autoComplete: 'name', placeholder: undefined },
    { id: 'phone', type: 'tel', autoComplete: 'tel', placeholder: business.phone },
    { id: 'email', type: 'email', autoComplete: 'email', placeholder: undefined },
  ] as const
  return (
    <div className="grid gap-x-4 gap-y-1 sm:grid-cols-2">
      {fields.map((f) => (
        <div key={f.id} className={f.id === 'name' ? 'sm:col-span-2' : ''}>
          <label htmlFor={`contact-${f.id}`} className="mb-1.5 block font-medium">{t(copy[f.id])}</label>
          <input
            id={`contact-${f.id}`} type={f.type} autoComplete={f.autoComplete} placeholder={f.placeholder} required className="field placeholder:text-steel" value={booking[f.id]}
            aria-invalid={errors[f.id]} aria-describedby={`${f.id}-error`} onChange={(e) => update({ [f.id]: e.target.value })} onBlur={() => onBlur(f.id)}
          />
          <ErrorText id={`${f.id}-error`} show={errors[f.id]} name={f.id} />
        </div>
      ))}
      <div className="sm:col-span-2">
        <label htmlFor="contact-notes" className="mb-1.5 block font-medium">{t(copy.notes)}</label>
        <textarea id="contact-notes" rows={3} maxLength={500} className="field" value={booking.notes} onChange={(e) => update({ notes: e.target.value })} />
      </div>
    </div>
  )
}
