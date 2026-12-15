// Voortgang uit de databank halen en er de sessie van vandaag mee plannen.
import { db } from '../../lib/db'
import type { BiostatInstellingen } from './opslag'
import { planBiostat } from './plan'

export async function laadPlan(inst: BiostatInstellingen) {
  const [kaarten, logs] = await Promise.all([db.kaarten.where('id').startsWith('bs:').toArray(), db.logs.where('kaartId').startsWith('bs:').toArray()])
  const gezien = new Map<string, number>()
  for (const l of logs) gezien.set(l.kaartId, (gezien.get(l.kaartId) ?? 0) + 1)
  return planBiostat({
    kaarten: new Map(kaarten.map((k) => [k.id, k])),
    gezien,
    now: new Date(),
    nieuwPerDag: inst.nieuwPerDag,
    maxPerSessie: inst.maxPerSessie,
    hoofdstukken: inst.hoofdstukken,
  })
}
