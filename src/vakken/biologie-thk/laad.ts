// Voortgang uit de databank halen en er de sessie van vandaag mee plannen (lui geladen: bouwt de concepten).
import { db } from '../../lib/db'
import { concepten } from './meta'
import type { ThkBioInstellingen } from './opslag'
import { planSessie } from './plan'

export async function laadPlan(inst: Pick<ThkBioInstellingen, 'nieuwPerDag' | 'maxPerSessie'>) {
  const [kaarten, logs] = await Promise.all([db.kaarten.where('id').startsWith('bt:concept:').toArray(), db.logs.where('kaartId').startsWith('bt:').toArray()])
  const gezien = new Map<string, number>()
  for (const l of logs) gezien.set(l.kaartId, (gezien.get(l.kaartId) ?? 0) + 1)
  const c = concepten()
  return { plan: planSessie({ concepten: c, kaarten: new Map(kaarten.map((k) => [k.id, k])), gezien, now: new Date(), nieuwPerDag: inst.nieuwPerDag, maxPerSessie: inst.maxPerSessie }), concepten: c, kaarten }
}
