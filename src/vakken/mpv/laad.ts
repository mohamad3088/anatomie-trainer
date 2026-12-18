// Voortgang uit de databank halen en er de sessie van vandaag mee plannen.
import { db } from '../../lib/db'
import { aantalGezien } from './gezien'
import type { MpvInstellingen } from './opslag'
import { planMpv } from './plan'

export async function laadPlan(inst: MpvInstellingen) {
  const kaarten = await db.kaarten.where('id').startsWith('mp:concept:').toArray()
  return planMpv({ kaarten: new Map(kaarten.map((k) => [k.id, k])), gezien: aantalGezien, now: new Date(), nieuwPerDag: inst.nieuwPerDag, maxPerSessie: inst.maxPerSessie, hoofdstukken: inst.hoofdstukken, metTwijfel: inst.metTwijfel })
}
