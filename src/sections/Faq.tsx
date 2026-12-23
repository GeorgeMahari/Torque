import { useApp } from '../app-context'
import { Plus } from '../components/icons'
import { faq as copy } from '../content'

export function Faq() {
  const { t } = useApp()
  return (
    <section id="faq" className="section border-t border-line">
      <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
        <h2 className="title max-w-[9ch]">{t(copy.title)}</h2>
        <div className="faq">
          {copy.items.map((item, i) => (
            <details key={item.q.en} name="faq" open={i === 0} className="border-b border-line first:border-t">
              <summary className="flex items-center justify-between gap-6 py-5 text-lg font-medium">
                {t(item.q)}<span className="cross text-steel"><Plus size={24} /></span>
              </summary>
              <p className="max-w-[62ch] pr-10 pb-6 text-steel">{t(item.a)}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
