import { useState } from 'react'
import { useApp } from '../app-context'
import { Calendar, Check } from '../components/icons'
import { booking as copy, business, common } from '../content'
import { carLabel, emptyBooking, reference } from '../lib/booking'
import { fill } from '../lib/format'
import { calendarFile } from '../lib/ics'
import { estimate } from '../lib/pricing'
import { readyAt, toInstant } from '../lib/schedule'
import { Summary } from './Summary'

export function Confirmation() {
  const { t, booking, update, toast } = useApp()
  const [saved, setSaved] = useState(false)

  const save = () => {
    if (!booking.date || booking.time === null) return
    const { lines, minutes } = estimate(booking.services, booking.carClass ?? 'compact')
    const start = { date: booking.date, minutes: booking.time }
    const file = calendarFile({
      id: reference(booking), created: new Date(), start: toInstant(start), end: toInstant(readyAt(start, minutes)),
      title: t(copy.calendarTitle), location: t(business.address),
      description: [lines.map((l) => t(l.service.name)).join(', '), carLabel(booking), `${t(copy.reference)}: ${reference(booking)}`].join('\n'),
    })
    const url = URL.createObjectURL(new Blob([file], { type: 'text/calendar;charset=utf-8' }))
    const link = Object.assign(document.createElement('a'), { href: url, download: `${reference(booking)}.ics` })
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setSaved(true)
    toast(t(copy.calendarAdded))
  }

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_1.1fr] md:gap-12" data-tour="confirmation">
      <div>
        <p className="text-lg">{fill(t(copy.confirmedText), { name: booking.name.trim().split(/\s+/)[0] ?? '' })}</p>
        <p className="mt-5 text-steel">{t(copy.reference)}</p>
        <p className="figure text-4xl">{reference(booking)}</p>
        <div className="mt-7 flex flex-col items-start gap-3">
          <button type="button" onClick={save} data-tour="calendar" className={`btn btn-primary ${saved ? 'pulse' : ''}`}>
            <span className="grid *:col-start-1 *:row-start-1 *:transition-[opacity,scale,filter] *:duration-200">
              <span className={saved ? 'scale-50 opacity-0 blur-xs' : ''}><Calendar /></span>
              <span className={saved ? '' : 'scale-50 opacity-0 blur-xs'}><Check /></span>
            </span>
            {t(copy.addToCalendar)}
          </button>
          <button type="button" onClick={() => update({ ...emptyBooking, name: booking.name, phone: booking.phone, email: booking.email })} className="min-h-11 text-steel underline hover:text-paper">{t(copy.again)}</button>
        </div>
      </div>
      <div className="relative border-t-2 border-paper pt-5">
        {business.demo && <span className="demo absolute -top-3.5 right-0 bg-panel">{t(common.demo)}</span>}
        <Summary full />
      </div>
    </div>
  )
}
