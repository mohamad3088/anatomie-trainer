// Voortgang uit de databank halen en er de sessie van vandaag mee plannen (FSRS per concept).
import { db } from '../../lib/db'
import { K } from './bank'
import { dagenTot, type ThkBiostatInstellingen } from './opslag'
import { planThkBiostat } from './plan'

export async function laadPlan(inst: ThkBiostatInstellingen) {
  const [kaarten, logs] = await Promise.all([db.kaarten.where('id').startsWith('tbs:').toArray(), db.logs.where('kaartId').startsWith('tbs:').toArray()])
  const gezien = new Map<string, number>()
  for (const l of logs) gezien.set(l.kaartId, (gezien.get(l.kaartId) ?? 0) + 1)
  return planThkBiostat({
    concepten: K.concepten,
    pool: K.pool,
    kaarten: new Map(kaarten.map((k) => [k.id, k])),
    gezien,
    now: new Date(),
    nieuwPerDag: inst.nieuwPerDag,
    maxPerSessie: inst.maxPerSessie,
    dagen: dagenTot(inst.examendatum),
    blokken: inst.blokken,
  })
}

/** Alle antwoorden van dit vak. */
export const thkBiostatLogs = () => db.logs.where('kaartId').startsWith('tbs:').toArray()
