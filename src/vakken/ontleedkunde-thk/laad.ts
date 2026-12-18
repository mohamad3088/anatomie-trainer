// Voortgang uit de databank halen en er de sessie van vandaag mee plannen.
import { db } from '../../lib/db'
import { SPECS, THK } from './kaarten'
import type { ThkInstellingen } from './opslag'
import { planThk } from './plan'

export async function laadPlan(inst: ThkInstellingen) {
  const kaarten = await db.kaarten.where('id').startsWith(THK).toArray()
  return planThk({
    specs: SPECS, kaarten: new Map(kaarten.map((k) => [k.id, k])), now: new Date(),
    nieuwPerDag: inst.nieuwPerDag, maxPerSessie: inst.maxPerSessie, hoofdstukken: inst.hoofdstukken, metTwijfel: inst.metTwijfel, flashcards: inst.flashcardsInSessie,
  })
}

export const thkLogs = () => db.logs.where('kaartId').startsWith(THK).toArray()
export const thkKaarten = () => db.kaarten.where('id').startsWith(THK).toArray()
