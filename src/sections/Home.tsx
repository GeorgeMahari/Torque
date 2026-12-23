import { Suspense, useEffect, type ReactNode } from 'react'
import { revealSections } from '../app-context'
import { BeforeAfter } from './BeforeAfter'
import { BookingSection } from './Booking'
import { Calculator } from './Calculator'
import { Faq } from './Faq'
import { Hero } from './Hero'
import { Location } from './Location'
import { Process } from './Process'
import { Reviews } from './Reviews'
import { Services } from './Services'
import { Trust } from './Trust'

/** Hydrates as its own task and is laid out late, so the page answers to touch while it starts. */
const Later = ({ children }: { children: ReactNode }) => <div className="later"><Suspense>{children}</Suspense></div>

export function Home() {
  useEffect(revealSections, [])
  return (
    <>
      <Hero />
      <Suspense><Trust /></Suspense>
      <Later><Services /></Later>
      <Later><Process /></Later>
      <Later><BeforeAfter /></Later>
      <Later><Calculator /></Later>
      <Later><BookingSection /></Later>
      <Later><Reviews /></Later>
      <Later><Faq /></Later>
      <Later><Location /></Later>
    </>
  )
}
