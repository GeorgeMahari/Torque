import type { CarClassId } from '../content'

export interface Booking {
  /** 0 service, 1 car, 2 time, 3 contact, 4 confirmed */
  step: number
  services: string[]
  carClass: CarClassId | null
  make: string
  model: string
  /** Typed make and model, when the car is not in the list. */
  otherCar: string
  date: string | null
  time: number | null
  name: string
  phone: string
  email: string
  notes: string
}

export const OTHER = 'other'

export const emptyBooking: Booking = {
  step: 0, services: [], carClass: null, make: '', model: '', otherCar: '', date: null, time: null, name: '', phone: '', email: '', notes: '',
}

export const usesOtherCar = (b: Booking) => b.make === OTHER || b.model === OTHER
export const carLabel = (b: Booking) => (usesOtherCar(b) ? b.otherCar.trim() : [b.make, b.model].filter(Boolean).join(' '))
export const reference = (b: Booking) => `TQ-${(b.date ?? '').slice(5).replace('-', '')}-${String(b.time ?? 0).padStart(4, '0')}`

/** Changing the work changes how long a slot must be, so the chosen time is dropped. */
export function changeBooking(current: Booking, patch: Partial<Booking>): Booking {
  const next = { ...current, ...patch }
  if (patch.services && patch.services.join() !== current.services.join()) next.time = null
  if (patch.date && patch.date !== current.date) next.time = null
  return next
}
