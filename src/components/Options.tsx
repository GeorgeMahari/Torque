import { useApp } from '../app-context'
import { carClasses, services, type CarClassId } from '../content'
import { duration, money } from '../lib/format'
import { servicePrice } from '../lib/pricing'
import { Check } from './icons'

export function ServiceOptions({ selected, carClass, onChange, tour, invalid }: { selected: string[]; carClass: CarClassId; onChange: (ids: string[]) => void; tour?: string; invalid?: string }) {
  const { t, lang } = useApp()
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {services.map((s) => (
        <label key={s.id} className="option" data-tour={tour && `${tour}-${s.id}`}>
          <input
            type="checkbox" checked={selected.includes(s.id)} aria-describedby={invalid}
            onChange={(e) => onChange(e.target.checked ? [...selected, s.id] : selected.filter((id) => id !== s.id))}
          />
          <span className="mark"><Check size={16} /></span>
          <span className="flex-1 leading-tight">
            <span className="block font-medium">{t(s.name)}</span>
            <span className="text-sm text-steel">{duration(s.minutes, lang)}</span>
          </span>
          <span className="figure text-2xl">{money(servicePrice(s, carClass), lang)}</span>
        </label>
      ))}
    </div>
  )
}

export function ClassOptions({ value, name, onChange, tour }: { value: CarClassId | null; name: string; onChange: (id: CarClassId) => void; tour?: string }) {
  const { t } = useApp()
  return (
    <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      {carClasses.map((c) => (
        <label key={c.id} className="option items-start!" data-tour={tour && `${tour}-${c.id}`}>
          <input type="radio" name={name} checked={value === c.id} onChange={() => onChange(c.id)} />
          <span className="leading-tight">
            <span className="block font-medium">{t(c.name)}</span>
            <span className="mt-1 block text-[0.8125rem] text-steel">{t(c.hint)}</span>
          </span>
        </label>
      ))}
    </div>
  )
}
