import { describe, expect, it } from 'vitest'
import { business, carClasses, carMakes, languages, services } from '../content'
import { clock, duration, fill, money, number } from './format'
import { calendarFile } from './ics'
import { estimate, servicePrice } from './pricing'
import { addDays, addMonths, longestDay, monthGrid, nextWorkingDay, openStatus, readyAt, slotsOn, toInstant, workshopTime } from './schedule'
import { isEmail, isPhone } from './validate'

// 2026-12-21 is a Monday, 2026-12-26 a Saturday, 2026-12-27 a Sunday.
const early = { date: '2026-12-21', minutes: 0 }

describe('pricing', () => {
  it('shows the "from" price for the smallest class', () => {
    for (const s of services) expect(servicePrice(s, 'compact')).toBe(s.price)
  })
  it('never makes a bigger car cheaper', () => {
    for (const s of services) {
      const prices = carClasses.map((c) => servicePrice(s, c.id))
      expect(prices).toEqual([...prices].sort((a, b) => a - b))
    }
  })
  it('adds up exactly the lines it shows', () => {
    const result = estimate(['oil', 'brakes'], 'suv')
    expect(result.lines.map((x) => x.price)).toEqual([115, 210])
    expect(result.total).toBe(325)
    expect(result.minutes).toBe(180)
  })
  it('ignores unknown services and handles none', () => {
    expect(estimate(['nope'], 'suv').total).toBe(0)
    expect(estimate([], 'van')).toMatchObject({ total: 0, minutes: 0 })
  })
  it('gives every model a known class', () => {
    const known = carClasses.map((c) => c.id)
    for (const models of Object.values(carMakes)) for (const c of Object.values(models)) expect(known).toContain(c)
  })
})

describe('workshop time', () => {
  it('uses the workshop time zone, not the visitor’s', () => {
    expect(workshopTime(new Date('2026-12-21T23:30:00Z'))).toEqual({ date: '2026-12-22', minutes: 30 })
    expect(workshopTime(new Date('2026-07-01T06:00:00Z'))).toEqual({ date: '2026-07-01', minutes: 480 })
  })
  it('converts back to an instant in winter, in summer and around the clock change', () => {
    expect(toInstant({ date: '2026-12-21', minutes: 540 }).toISOString()).toBe('2026-12-21T08:00:00.000Z')
    expect(toInstant({ date: '2026-07-01', minutes: 540 }).toISOString()).toBe('2026-07-01T07:00:00.000Z')
    expect(toInstant({ date: '2027-03-28', minutes: 540 }).toISOString()).toBe('2027-03-28T07:00:00.000Z')
  })
  it('knows when it is open', () => {
    expect(openStatus({ date: '2026-12-21', minutes: 480 })).toEqual({ open: true, until: 1080 })
    expect(openStatus({ date: '2026-12-21', minutes: 479 })).toMatchObject({ open: false, today: true, opens: 480 })
    expect(openStatus({ date: '2026-12-21', minutes: 1080 })).toMatchObject({ open: false, date: '2026-12-22' })
    expect(openStatus({ date: '2026-12-26', minutes: 900 })).toMatchObject({ open: false, date: '2026-12-28' })
    expect(openStatus({ date: '2026-12-27', minutes: 600 })).toMatchObject({ open: false, date: '2026-12-28', today: false })
  })
})

describe('slots', () => {
  it('has none on closed days, past days and beyond the booking window', () => {
    expect(slotsOn('2026-12-27', 60, early)).toEqual([])
    expect(slotsOn('2026-12-18', 60, early)).toEqual([])
    expect(slotsOn('2027-06-01', 60, early)).toEqual([])
  })
  it('only frees slots that let the job finish before closing', () => {
    for (let i = 0; i < 40; i++) {
      const date = addDays(early.date, i)
      for (const s of slotsOn(date, 300, early)) if (s.free) expect(s.minutes + 300).toBeLessThanOrEqual(date && new Date(date).getUTCDay() === 6 ? 840 : 1080)
    }
  })
  it('needs an hour of notice today', () => {
    const free = slotsOn('2026-12-21', 45, { date: '2026-12-21', minutes: 600 }).filter((s) => s.free)
    expect(free.every((s) => s.minutes >= 660)).toBe(true)
  })
  it('is stable between visits', () => {
    expect(slotsOn('2026-12-22', 60, early)).toEqual(slotsOn('2026-12-22', 60, early))
  })
  it('offers morning drop-off for work longer than a day', () => {
    const all = Array.from({ length: 20 }, (_, i) => slotsOn(addDays(early.date, i), longestDay + 1, early)).flat().filter((s) => s.free)
    expect(all.length).toBeGreaterThan(5)
    expect(all.every((s) => s.minutes <= 660)).toBe(true)
    expect(readyAt({ date: '2026-12-26', minutes: 540 }, longestDay + 1)).toEqual({ date: '2026-12-28', minutes: 720 })
  })
  it('skips Sunday when looking for the next working day', () => {
    expect(nextWorkingDay('2026-12-26')).toBe('2026-12-28')
  })
})

describe('calendar', () => {
  it('starts weeks on Monday and covers the whole month', () => {
    const grid = monthGrid('2026-12')
    expect(grid[0]).toEqual([null, '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06'])
    expect(grid.flat().filter(Boolean)).toHaveLength(31)
    expect(addMonths('2026-12', 1)).toBe('2027-01')
  })
  it('writes a valid event with short lines', () => {
    const file = calendarFile({
      id: 'TQ-1', created: new Date(0), start: new Date('2026-12-21T08:00:00Z'), end: new Date('2026-12-21T09:00:00Z'),
      title: 'Сервис; тест', description: 'Длинное описание '.repeat(12), location: 'Street 1, City',
    })
    expect(file).toContain('DTSTART:20261221T080000Z')
    expect(file).toContain('SUMMARY:Сервис\\; тест')
    for (const line of file.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
  })
})

describe('format and validation', () => {
  it('formats', () => {
    expect(clock(570)).toBe('09:30')
    expect(duration(90, 'en')).toBe('1\u00a0h 30\u00a0min')
    expect(duration(45, 'ru')).toBe('45\u00a0мин')
    expect(money(89, 'en')).toBe('€89')
    expect(fill('Step {n} of {total}', { n: 2, total: 5 })).toBe('Step 2 of 5')
  })
  it('writes numbers and prices like the browser does', () => {
    for (const lang of languages) {
      const plain = (text: string) => text.replace(/\s/g, ' ')
      const intl = (value: number, options: Intl.NumberFormatOptions) => plain(new Intl.NumberFormat(business.locales[lang], options).format(value))
      for (const value of [0, 45, 999, 8400, 1234567]) {
        expect(plain(number(value, lang))).toBe(intl(value, {}))
        expect(plain(money(value, lang))).toBe(intl(value, { style: 'currency', currency: business.currency.code, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }))
      }
      expect(plain(number(4.9, lang, 1))).toBe(intl(4.9, { minimumFractionDigits: 1 }))
    }
  })
  it('validates contact fields', () => {
    expect(isPhone('+00 000 000 000')).toBe(true)
    expect(isPhone('12345')).toBe(false)
    expect(isPhone('call me 1234567')).toBe(false)
    expect(isEmail('a@b.co')).toBe(true)
    expect(isEmail('a@b')).toBe(false)
  })
})
