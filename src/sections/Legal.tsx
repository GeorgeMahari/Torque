import { useApp } from '../app-context'
import { Back } from '../components/icons'
import { common, footer, legal } from '../content'
import { href } from '../lib/routes'

function HomeLink() {
  const { t, go, lang } = useApp()
  return (
    <a href={href({ lang, page: 'home' })} className="btn btn-ghost" onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); go({ lang, page: 'home' }) } }}>
      <Back />{t(common.backHome)}
    </a>
  )
}

export function Legal({ page }: { page: 'privacy' | 'terms' }) {
  const { t } = useApp()
  return (
    <article className="wrap min-h-svh pt-36 pb-24">
      <h1 className="text-[clamp(3.4rem,2rem+6vw,6rem)]">{t(footer[page])}</h1>
      <div className="mt-10 mb-12 grid max-w-[68ch] gap-9">
        {legal[page].map((part) => (
          <section key={part.title.en}>
            <h2 className="text-3xl">{t(part.title)}</h2>
            <p className="mt-3 text-steel">{t(part.text)}</p>
          </section>
        ))}
      </div>
      <HomeLink />
    </article>
  )
}

export function Missing() {
  const { t } = useApp()
  return (
    <div className="wrap flex min-h-svh flex-col items-start justify-center py-32">
      <h1 className="max-w-[12ch] text-[clamp(3.4rem,2rem+6vw,7rem)]">{t(common.missingTitle)}</h1>
      <p className="lead mt-5 mb-8">{t(common.missingText)}</p>
      <HomeLink />
    </div>
  )
}
