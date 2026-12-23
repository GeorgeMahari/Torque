import type { ReactNode } from 'react'

const icon = (children: ReactNode) =>
  function Icon({ size = 20 }: { size?: number }) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
        {children}
      </svg>
    )
  }

export const Phone = icon(<path d="M5 3.5h3.2l1.6 4.3-2.2 1.6a13 13 0 0 0 7 7l1.6-2.2 4.3 1.6V19a1.7 1.7 0 0 1-1.8 1.7C10.6 20.2 3.8 13.4 3.3 5.3A1.7 1.7 0 0 1 5 3.5Z" />)
export const Chat = icon(<><path d="M3.5 20.5 5 16.300a8.5 8.5 0 1 1 3.2 3Z" /><path d="M9 9.500c0 3 2.5 5.5 5.5 5.500l1-1.5-2-1-1 .8a5 5 0 0 1-1.8-1.800l.8-1-1-2Z" /></>)
export const Calendar = icon(<><rect x="3.5" y="5" width="17" height="15.5" rx="1.5" /><path d="M3.5 10h17M8 2.800V7M16 2.800V7" /></>)
export const Arrow = icon(<path d="M4 12h16M14 6l6 6-6 6" />)
export const Back = icon(<path d="M20 12H4M10 6l-6 6 6 6" />)
export const Check = icon(<path d="m5 12.5 4.5 4.500L19 7.5" strokeWidth="2.75" />)
export const Plus = icon(<path d="M12 5v14M5 12h14" />)
export const Close = icon(<path d="m6 6 12 12M18 6 6 18" />)
export const Menu = icon(<path d="M4 8h16M4 16h16" />)
export const Clock = icon(<><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.2 2" /></>)
export const Pin = icon(<><path d="M12 21s-7-6.2-7-11.500a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></>)
export const Mail = icon(<><rect x="3.5" y="5.5" width="17" height="13" rx="1.5" /><path d="m4 7 8 6 8-6" /></>)

export function Star({ filled }: { filled: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
      <path d="m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.300L12 17.200l-5.6 3.1 1.2-6.300L3 9.600l6.3-.8Z" />
    </svg>
  )
}

/** Brake disc with the caliper as the only coloured part. */
export function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <circle cx="16" cy="16" r="11.5" fill="none" stroke="var(--color-paper)" strokeWidth="5" />
      <circle cx="16" cy="16" r="3.5" fill="var(--color-paper)" />
      <path d="M3.2 13.500A13 13 0 0 1 14 3" fill="none" stroke="var(--color-ink)" strokeWidth="10" />
      <path d="M3.2 13.500A13 13 0 0 1 14 3" fill="none" stroke="var(--color-accent)" strokeWidth="7" />
    </svg>
  )
}
