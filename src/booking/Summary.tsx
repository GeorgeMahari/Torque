import { useApp } from '../app-context'
import { Total } from '../components/Total'
import { booking as copy, common } from '../content'
import { carLabel } from '../lib/booking'
import { clock, day, duration, fill, money } from '../lib/format'
import { estimate } from '../lib/pricing'
import { readyAt } from '../lib/schedule'

export function Summary({ full }: { full?: boolean }) {
  const { t, lang, booking } = useApp()
  const { lines, total, minutes } = estimate(booking.services, booking.carClass ?? 'compact')
  const when = (date: string, time: number) => `${day(date, lang, { weekday: 'short', day: 'numeric', month: 'long' })}, ${clock(time)}`
  if (!lines.length) return <p className="text-steel">{t(copy.summaryEmpty)}</p>
  const ready = booking.date && booking.time !== null ? readyAt({ date: booking.date, minutes: booking.time }, minutes) : null
  const rows = [
    [t(copy.car), carLabel(booking)],
    [t(copy.duration), duration(minutes, lang)],
    [t(copy.dropOff), booking.date && booking.time !== null ? when(booking.date, booking.time) : ''],
    [t(copy.ready), ready ? when(ready.date, ready.minutes) : ''],
  ].filter(([, value]) => value)
  return (
    <>
      <ul>
        {lines.map(({ service, price }) => (
          <li key={service.id} className="flex justify-between gap-4 py-1"><span>{t(service.name)}</span><span className="tabular-nums">{money(price, lang)}</span></li>
        ))}
      </ul>
      <dl className="mt-3 border-t border-line pt-3">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-1"><dt className="text-steel">{label}</dt><dd className="text-right">{value}</dd></div>
        ))}
      </dl>
      <div className="mt-3 flex items-end justify-between gap-4 border-t border-line pt-4">
        <span className="pb-1 text-steel">{t(copy.estimate)}</span>
        <span className="text-right">
          {!booking.carClass && <span className="mr-1.5 text-steel">{fill(t(common.from), { price: '' }).trim()}</span>}
          <Total value={total} className={full ? 'text-6xl' : 'text-5xl'} />
        </span>
      </div>
    </>
  )
}
