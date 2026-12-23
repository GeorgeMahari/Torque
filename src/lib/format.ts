import { business, common, type Lang } from '../content'

/** Node and browsers can disagree on which no-break space they use, which would break hydration. */
const steady = (text: string) => text.replace(/\u202f/g, '\u00a0')
const locale = (lang: Lang) => business.locales[lang]

/** Written by hand because creating the browser's own number formatter blocks a phone for about 45 ms at startup. */
export function number(value: number, lang: Lang, decimals = 0) {
  const { thousands, decimal } = business.numbers[lang]
  const [whole = '', fraction] = Math.abs(value).toFixed(decimals).split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, thousands)
  return (value < 0 ? '-' : '') + grouped + (fraction ? decimal + fraction : '')
}

export const money = (amount: number, lang: Lang) =>
  fill(business.numbers[lang].price, { symbol: business.currency.symbol, amount: number(amount, lang) })

/** Date formatters are slow to create and fast to use, so each kind is made once. */
const made = new Map<string, Intl.DateTimeFormat>()
function dates(lang: Lang, options: Intl.DateTimeFormatOptions) {
  const key = lang + JSON.stringify(options)
  const formatter = made.get(key) ?? new Intl.DateTimeFormat(locale(lang), options)
  made.set(key, formatter)
  return formatter
}

export const clock = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

export function duration(minutes: number, lang: Lang) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h && `${h}\u00a0${common.hour[lang]}`, m && `${m}\u00a0${common.minute[lang]}`].filter(Boolean).join(' ')
}

export const day = (date: string, lang: Lang, options: Intl.DateTimeFormatOptions) =>
  steady(dates(lang, { ...options, timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`)))

export const longDay = (date: string, lang: Lang) => day(date, lang, { weekday: 'long', day: 'numeric', month: 'long' })

export const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match))
