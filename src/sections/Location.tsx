import { useApp, useNow } from '../app-context'
import { DemoLabel } from '../components/DemoLabel'
import { ContactLink } from '../components/ContactLink'
import { Mark, Phone, Pin } from '../components/icons'
import { business, common, location as copy } from '../content'
import { clock, day, fill } from '../lib/format'
import { openStatus, weekday } from '../lib/schedule'

/** A drawn neighbourhood standing in for a map embed. */
function DemoMap() {
  const { t } = useApp()
  return (
    <div className="relative min-h-[320px] overflow-hidden rounded-panel bg-panel lg:min-h-[480px]" role="img" aria-label={t(copy.map)}>
      <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden="true">
        <path d="M-20 470C120 430 210 520 350 480S560 380 820 430V620H-20Z" fill="#20303a" />
        <path d="M60 60h150v110H60ZM560 250h170v90H560Z" fill="#26322b" />
        <g fill="none" stroke="#3b4247" strokeLinecap="round">
          <path d="M-20 210 820 130M-20 390 820 300M250-20 300 480M520-20 560 420" strokeWidth="20" />
          <path d="M-20 300 280 270M100-20 130 420M390-20 430 460M660-20 700 400M280 70 530 50M545 215 820 190M295 350 555 330" strokeWidth="9" />
        </g>
        <path d="M-20 390 820 300" stroke="#535b61" strokeWidth="24" fill="none" />
        <path d="M300 480 310 620M560 420 575 620" stroke="#535b61" strokeWidth="20" fill="none" />
      </svg>
      <span className="absolute top-[56%] left-[53%] grid size-16 -translate-1/2 place-items-center rounded-full bg-ink shadow-[0_8px_24px_rgb(0_0_0/.5)]"><Mark size={38} /></span>
      <DemoLabel text={copy.mapNote} className="absolute bottom-4 left-4 bg-ink" />
    </div>
  )
}

export function Location() {
  const { t, lang } = useApp()
  const now = useNow()
  const status = now && openStatus(now)
  const today = now && weekday(now.date)
  // 2024-01-07 is a Sunday, so adding the weekday gives its name.
  const dayName = (index: number) => day(`2024-01-${String(7 + index).padStart(2, '0')}`, lang, { weekday: 'long' })
  const message = !status ? t(copy.checking)
    : status.open ? fill(t(copy.open), { time: clock(status.until) })
      : fill(t(status.today ? copy.closedToday : copy.closed), { day: day(status.date, lang, { weekday: 'long' }), time: clock(status.opens) })
  return (
    <section id="location" className="section border-t border-line">
      <div className="wrap grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
        <DemoMap />
        <div>
          <h2 className="title">{t(copy.title)}</h2>
          <p className="mt-5 flex items-center gap-3 text-lg"><Pin />{t(business.address)}</p>
          <p className="mt-3 flex min-h-7 items-center gap-3 font-medium">
            <span aria-hidden="true" className={`mx-1 size-3 rounded-full border-2 ${status?.open ? 'border-[#7fd49b] bg-[#7fd49b]' : 'border-steel'}`} />{message}
          </p>
          <h3 className="mt-8 mb-2 font-sans text-base font-semibold tracking-normal">{t(copy.hours)}</h3>
          <table className="w-full">
            <tbody>
              {[1, 2, 3, 4, 5, 6, 0].map((index) => {
                const hours = business.hours[index]
                return (
                  <tr key={index} aria-current={today === index ? 'date' : undefined} className={`border-b border-line ${today === index ? 'font-semibold' : 'text-steel'}`}>
                    <th scope="row" className="py-2 text-left font-[inherit] first-letter:uppercase">{dayName(index)}</th>
                    <td className="py-2 text-right tabular-nums">{hours ? `${clock(hours.open)}–${clock(hours.close)}` : t(copy.closedDay)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <ContactLink channel="phone" className="btn btn-ghost mt-8"><Phone />{t(common.call)}</ContactLink>
        </div>
      </div>
    </section>
  )
}
