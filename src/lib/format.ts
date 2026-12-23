import { business, common, type Lang } from '../content'

/** Node and browsers can disagree on which no-break space they use, which would break hydration. */
const steady = (text: string) => text.replace(/\u202f/g, '\u00a0')
const locale = (lang: Lang) => business.locales[lang]

export const money = (amount: number, lang: Lang) =>
  steady(new Intl.NumberFormat(locale(lang), { style: 'currency', currency: business.currency, maximumFractionDigits: 0 }).format(amount))

export const number = (value: number, lang: Lang, decimals = 0) =>
  steady(new Intl.NumberFormat(locale(lang), { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value))

export const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

export function duration(minutes: number, lang: Lang) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h && `${h}\u00a0${common.hour[lang]}`, m && `${m}\u00a0${common.minute[lang]}`].filter(Boolean).join(' ')
}

export const day = (date: string, lang: Lang, options: Intl.DateTimeFormatOptions) =>
  steady(new Intl.DateTimeFormat(locale(lang), { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`)))

export const longDay = (date: string, lang: Lang) => day(date, lang, { weekday: 'long', day: 'numeric', month: 'long' })

export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match))
