import { carClasses, services, type CarClassId, type Service } from '../content'

export const findServices = (ids: readonly string[]): Service[] => services.filter((s) => ids.includes(s.id))

/** Price of one service for a car class, rounded to the nearest 5. */
export function servicePrice(service: Service, carClass: CarClassId): number {
  const factor = carClasses.find((c) => c.id === carClass)?.factor ?? 1
  return factor === 1 ? service.price : Math.round((service.price * factor) / 5) * 5
}

/** The total is always the sum of the prices shown per line. */
export function estimate(ids: readonly string[], carClass: CarClassId) {
  const lines = findServices(ids).map((service) => ({ service, price: servicePrice(service, carClass) }))
  return {
    lines,
    total: lines.reduce((sum, line) => sum + line.price, 0),
    minutes: lines.reduce((sum, line) => sum + line.service.minutes, 0),
  }
}
