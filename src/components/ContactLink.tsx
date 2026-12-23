import type { ReactNode } from 'react'
import { useApp } from '../app-context'
import { business, common } from '../content'
import { fill } from '../lib/format'

const digits = (s: string) => s.replace(/\D/g, '')

/** Call, WhatsApp or email. In demo mode it explains what would happen instead of opening anything. */
export function ContactLink({ channel, className, children }: { channel: 'phone' | 'whatsapp' | 'email'; className?: string; children: ReactNode }) {
  const { t, toast } = useApp()
  const target = { phone: `tel:+${digits(business.phone)}`, whatsapp: `https://wa.me/${digits(business.whatsapp)}`, email: `mailto:${business.email}` }[channel]
  const name = { phone: t(common.phoneApp), whatsapp: common.whatsapp, email: t(common.emailApp) }[channel]
  return (
    <a
      href={target} className={className}
      onClick={(event) => {
        if (!business.demo) return
        event.preventDefault()
        toast(fill(t(common.demoContact), { channel: name }))
      }}
    >
      {children}
    </a>
  )
}
