// Aftelling naar het examen (22 januari 2027 om 8u30, H0).
import { EXAMEN } from './inhoud'

/** Tijd tot een moment, in dagen, uren en minuten (nooit negatief). */
export function aftelling(doel: Date, nu: Date) {
  const ms = Math.max(0, doel.getTime() - nu.getTime())
  const min = Math.floor(ms / 60_000)
  return { dagen: Math.floor(min / 1440), uren: Math.floor((min % 1440) / 60), minuten: min % 60, voorbij: ms === 0 }
}

/** "2027-01-22" + "08:30" → lokale datum en tijd */
export function examenMoment(datum: string, uur: string = EXAMEN.uur) {
  const [y, m, d] = datum.split('-').map(Number)
  const [h, mi] = uur.split(':').map(Number)
  return new Date(y, m - 1, d, h, mi)
}
