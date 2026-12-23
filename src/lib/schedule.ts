import { business } from '../content'

/** Dates are plain "YYYY-MM-DD" strings and times are minutes after midnight, both in the workshop's time zone. */
export interface LocalTime {
  date: string
  minutes: number
}

const DAY = 86_400_000
const toUtc = (date: string) => Date.parse(`${date}T00:00:00Z`)

export const addDays = (date: string, days: number) => new Date(toUtc(date) + days * DAY).toISOString().slice(0, 10)
export const weekday = (date: string) => new Date(toUtc(date)).getUTCDay()
export const hoursOn = (date: string) => business.hours[weekday(date)] ?? null

/** The current date and time as the workshop's wall clock shows it. */
export function workshopTime(now: Date, timeZone = business.timeZone): LocalTime {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
    }).formatToParts(now).map((p) => [p.type, p.value]),
  )
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: Number(parts.hour) * 60 + Number(parts.minute) }
}

/** Turns a workshop wall-clock time into a real instant, including daylight saving. */
export function toInstant({ date, minutes }: LocalTime, timeZone = business.timeZone): Date {
  const wanted = toUtc(date) + minutes * 60_000
  const shift = (instant: number) => {
    const local = workshopTime(new Date(instant), timeZone)
    return toUtc(local.date) + local.minutes * 60_000 - instant
  }
  const guess = wanted - shift(wanted)
  return new Date(wanted - shift(guess))
}

export type OpenStatus =
  | { open: true; until: number }
  | { open: false; date: string; opens: number; today: boolean }

export function openStatus(now: LocalTime): OpenStatus {
  const today = hoursOn(now.date)
  if (today && now.minutes >= today.open && now.minutes < today.close) return { open: true, until: today.close }
  if (today && now.minutes < today.open) return { open: false, date: now.date, opens: today.open, today: true }
  const date = nextWorkingDay(now.date)
  return { open: false, date, opens: hoursOn(date)?.open ?? 0, today: false }
}

export function nextWorkingDay(date: string): string {
  for (let i = 1; i <= 7; i++) {
    const next = addDays(date, i)
    if (hoursOn(next)) return next
  }
  return addDays(date, 1)
}

/** Longest job that starts and ends on one full weekday. */
export const longestDay = Math.max(...business.hours.map((h) => (h ? h.close - h.open : 0)))
export const needsOvernight = (minutes: number) => minutes > longestDay

export interface Slot {
  minutes: number
  free: boolean
}

/** Stable pseudo-random number in [0, 1): the demo calendar looks the same on every visit. */
function noise(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619)
  h = Math.imul(h ^ (h >>> 15), 2246822507)
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296
}

/** Drop-off times for a day. Times that are past, taken or too late to finish the job are not free. */
export function slotsOn(date: string, jobMinutes: number, now: LocalTime): Slot[] {
  const hours = hoursOn(date)
  if (!hours || date < now.date || date > addDays(now.date, business.booking.daysAhead)) return []
  const overnight = needsOvernight(jobMinutes)
  const lastStart = overnight ? hours.open + 120 : hours.close - jobMinutes
  const fullyBooked = noise(`day ${date}`) < 0.12
  const slots: Slot[] = []
  for (let t = hours.open; t < hours.close; t += business.booking.slotMinutes) {
    const past = date === now.date && t < now.minutes + 60
    const taken = fullyBooked || noise(`${date} ${t}`) < 0.32
    slots.push({ minutes: t, free: !past && !taken && t <= lastStart })
  }
  return slots
}

export const hasFreeSlot = (date: string, jobMinutes: number, now: LocalTime) =>
  slotsOn(date, jobMinutes, now).some((s) => s.free)

/** When the car is ready. Overnight work is ready at noon on the next working day. */
export function readyAt(start: LocalTime, jobMinutes: number): LocalTime {
  return needsOvernight(jobMinutes)
    ? { date: nextWorkingDay(start.date), minutes: 12 * 60 }
    : { date: start.date, minutes: start.minutes + jobMinutes }
}

/** Weeks of a month, Monday first, with `null` for days outside it. `month` is "YYYY-MM". */
export function monthGrid(month: string): (string | null)[][] {
  const first = `${month}-01`
  const lead = (weekday(first) + 6) % 7
  const cells: (string | null)[] = Array<null>(lead).fill(null)
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) cells.push(d)
  while (cells.length % 7) cells.push(null)
  return Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7))
}

export function addMonths(month: string, count: number): string {
  const [y = 0, m = 1] = month.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1 + count, 1)).toISOString().slice(0, 7)
}
