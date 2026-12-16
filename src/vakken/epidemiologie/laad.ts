// Voortgang uit de databank halen en er de sessie van vandaag mee plannen.
import { db } from '../../lib/db'
import type { EpiInstellingen } from './opslag'
import { planEpi } from './plan'

export async function laadPlan(inst: EpiInstellingen) {
  const [kaarten, logs] = await Promise.all([db.kaarten.where('id').startsWith('ep:').toArray(), db.logs.where('kaartId').startsWith('ep:').toArray()])
  const gezien = new Map<string, number>()
  for (const l of logs) gezien.set(l.kaartId, (gezien.get(l.kaartId) ?? 0) + 1)
  return planEpi({ kaarten: new Map(kaarten.map((k) => [k.id, k])), gezien, now: new Date(), nieuwPerDag: inst.nieuwPerDag, maxPerSessie: inst.maxPerSessie, hoofdstukken: inst.hoofdstukken })
}
