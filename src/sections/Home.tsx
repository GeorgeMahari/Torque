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

export const Home = () => (
  <>
    <Hero />
    <Trust />
    <Services />
    <Process />
    <BeforeAfter />
    <Calculator />
    <BookingSection />
    <Reviews />
    <Faq />
    <Location />
  </>
)
