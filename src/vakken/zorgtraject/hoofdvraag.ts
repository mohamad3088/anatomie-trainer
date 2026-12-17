// Hoofdvragen: laatste roosterscore per hoofdvraag (uit het logboek) en "beheerst" (laatste score ≥ 8/10).
import { db } from '../../lib/db'
import { HOOFDVRAGEN, hoofdvraagKaart, isEigen } from './bank'

export const BEHEERST = 0.8

export async function laatsteScores(): Promise<Map<string, { punten: number; ts: number; aantal: number }>> {
  const logs = await db.logs.where('kaartId').startsWith('zt:hv:').toArray()
  const m = new Map<string, { punten: number; ts: number; aantal: number }>()
  for (const l of logs.sort((a, b) => a.ts - b.ts)) {
    const id = l.kaartId.slice(6)
    m.set(id, { punten: l.punten, ts: l.ts, aantal: (m.get(id)?.aantal ?? 0) + 1 })
  }
  return m
}

/** Dekking van de standaardhoofdvragen (uit oude examens, dus niet de eigen). */
export function dekking(scores: Map<string, { punten: number }>) {
  const standaard = HOOFDVRAGEN.filter((h) => !isEigen(h))
  return { beheerst: standaard.filter((h) => (scores.get(h.id)?.punten ?? 0) >= BEHEERST).length, totaal: standaard.length }
}

export { hoofdvraagKaart }
