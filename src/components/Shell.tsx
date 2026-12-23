import { AnimatePresence, m } from 'framer-motion'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useApp } from '../app-context'
import { brand, business, common, footer, languageNames, languages, nav } from '../content'
import { href, type Page } from '../lib/routes'
import { ContactLink } from './ContactLink'
import { Calendar, Chat, Mail, Mark, Menu, Phone, Pin } from './icons'

function useLink() {
  const { go, lang } = useApp()
  return (page: Page, hash = '') => ({
    href: href({ lang, page }) + (hash && `#${hash}`),
    onClick: (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button) return
      event.preventDefault()
      go({ lang, page }, hash)
    },
  })
}

function Languages() {
  const { lang, route, go, t } = useApp()
  return (
    <nav aria-label={t(common.language)} className="flex">
      {languages.map((l) => (
        <a
          key={l} href={href({ ...route, lang: l })} hrefLang={l} lang={l} aria-label={`${l.toUpperCase()}, ${languageNames[l]}`} aria-current={l === lang ? 'true' : undefined}
          className="relative grid h-11 w-9 place-items-center text-sm font-medium text-steel uppercase transition-colors hover:text-paper aria-[current]:text-paper sm:w-10"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey) return
            event.preventDefault()
            go({ ...route, lang: l })
          }}
        >
          {l}
          {l === lang && <span className="absolute inset-x-2 bottom-1.5 h-0.5 bg-paper" />}
        </a>
      ))}
    </nav>
  )
}

export function Header() {
  const { t } = useApp()
  const link = useLink()
  const [scrolled, setScrolled] = useState(false)
  const menu = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const check = () => setScrolled(scrollY > 24)
    check()
    addEventListener('scroll', check, { passive: true })
    return () => removeEventListener('scroll', check)
  }, [])
  const items = (className: string, close = false) => nav.map((item) => {
    const props = link('home', item.id)
    return (
      <a key={item.id} {...props} className={className} onClick={(event) => { props.onClick(event); if (close) menu.current?.hidePopover() }}>
        {t(item.label)}
      </a>
    )
  })
  return (
    <header className={`site-header fixed inset-x-0 top-0 z-40 border-b transition-colors duration-200 ${scrolled ? 'border-line bg-ink' : 'border-transparent'}`}>
      <a href="#main" className="btn btn-primary absolute top-2 left-2 z-10 -translate-y-24 focus:translate-y-0">{t(common.skip)}</a>
      <div className="wrap flex h-16 items-center gap-2 lg:gap-6">
        <a {...link('home')} className="mr-auto flex h-11 items-center gap-2.5 font-display text-[1.7rem] leading-none font-extrabold tracking-wide">
          <Mark /> {brand.name}
        </a>
        <nav aria-label={t(common.mainNav)} className="hidden items-center lg:flex">
          {items('flex h-11 items-center px-3 text-[0.9375rem] text-steel transition-colors hover:text-paper xl:px-4')}
        </nav>
        <Languages />
        <a {...link('home', 'booking')} className="btn btn-ghost hidden min-h-11 px-5 py-2 text-[0.9375rem] md:inline-flex">{t(common.book)}</a>
        <button type="button" popoverTarget="menu" aria-label={t(common.menu)} className="icon-btn -mr-2.5 lg:hidden"><Menu size={24} /></button>
      </div>
      <div id="menu" ref={menu} popover="auto" className="menu">
        <nav aria-label={t(common.menu)} className="wrap flex flex-col py-3">
          {items('flex min-h-14 items-center border-b border-line font-display text-3xl font-bold last:border-0', true)}
        </nav>
      </div>
    </header>
  )
}

/** Hides while the hero buttons or the booking form are on screen: they already offer the same actions. */
export function MobileBar() {
  const { t, route, startBooking } = useApp()
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const visible = new Set<Element>()
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target)
      setShown(visible.size === 0)
    })
    document.querySelectorAll('[data-hides-bar]').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [route.page])
  if (route.page !== 'home') return null
  const item = 'flex min-h-14 flex-col items-center justify-center gap-1 text-[0.8125rem] font-medium leading-none active:scale-[.97] transition-transform duration-100'
  return (
    <nav
      aria-label={t(common.quickActions)} inert={!shown}
      className={`fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 gap-2 border-t border-line bg-ink px-3 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] transition-transform duration-300 ease-out md:hidden ${shown ? '' : 'translate-y-full'}`}
    >
      <ContactLink channel="phone" className={item}><Phone />{t(common.callShort)}</ContactLink>
      <ContactLink channel="whatsapp" className={item}><Chat />{common.whatsapp}</ContactLink>
      <button type="button" onClick={() => startBooking()} className={`${item} rounded-control bg-accent text-on-accent`}><Calendar />{t(common.bookShort)}</button>
    </nav>
  )
}

export function Footer() {
  const { t, startBooking } = useApp()
  const link = useLink()
  const row = 'flex min-h-11 items-center gap-3 text-steel transition-colors hover:text-paper'
  return (
    <footer className="border-t border-line pb-24 md:pb-0">
      <div className="wrap grid gap-12 py-16 md:grid-cols-[1.6fr_1fr_.7fr] lg:py-24">
        <div>
          <p className="max-w-[14ch] font-display text-5xl leading-[.96] font-extrabold text-balance lg:text-6xl">{t(footer.line)}</p>
          <button type="button" onClick={() => startBooking()} className="btn btn-primary mt-8">{t(common.book)}</button>
        </div>
        <div>
          <h2 className="mb-3 font-sans text-base leading-normal font-semibold tracking-normal">{t(footer.contact)}</h2>
          <ContactLink channel="phone" className={row}><Phone />{business.phone}</ContactLink>
          <ContactLink channel="whatsapp" className={row}><Chat />{common.whatsapp}</ContactLink>
          <ContactLink channel="email" className={row}><Mail />{business.email}</ContactLink>
          <p className="flex min-h-11 items-center gap-3 text-steel"><Pin />{t(business.address)}</p>
        </div>
        <div>
          <h2 className="mb-3 font-sans text-base leading-normal font-semibold tracking-normal">{t(footer.legal)}</h2>
          <a {...link('privacy')} className={row}>{t(footer.privacy)}</a>
          <a {...link('terms')} className={row}>{t(footer.terms)}</a>
        </div>
      </div>
      {business.demo && <p className="wrap border-t border-line py-6 text-sm text-steel">{t(footer.note)}</p>}
    </footer>
  )
}

export function Toasts({ items }: { items: { id: number; text: string }[] }) {
  const { t } = useApp()
  return (
    <div role="status" aria-label={t(common.notifications)} className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex flex-col items-center gap-2 md:bottom-8">
      <AnimatePresence>
        {items.map((item) => (
          <m.p
            key={item.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8, transition: { duration: 0.16 } }} transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-md rounded-control bg-paper px-5 py-3 text-[0.9375rem] font-medium text-ink shadow-[0_12px_32px_rgb(0_0_0/.5)]"
          >
            {item.text}
          </m.p>
        ))}
      </AnimatePresence>
    </div>
  )
}
