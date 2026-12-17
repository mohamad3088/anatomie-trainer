// Voortgang uit de databank halen en er de sessie van vandaag mee plannen.
import { db } from '../../lib/db'
import { K } from './kaarten'
import type { SpijsInstellingen } from './opslag'
import { planSpijs } from './plan'

export async function laadPlan(inst: SpijsInstellingen) {
  const [kaarten, logs] = await Promise.all([db.kaarten.where('id').startsWith('sp:').toArray(), db.logs.where('kaartId').startsWith('sp:').toArray()])
  const gezien = new Map<string, number>()
  for (const l of logs) gezien.set(l.kaartId, (gezien.get(l.kaartId) ?? 0) + 1)
  return planSpijs({
    concepten: K.concepten,
    pool: K.pool,
    kaarten: new Map(kaarten.map((k) => [k.id, k])),
    gezien,
    now: new Date(),
    nieuwPerDag: inst.nieuwPerDag,
    maxPerSessie: inst.maxPerSessie,
    hoofdstukken: inst.hoofdstukken,
  })
}

export async function spijsLogs() {
  return db.logs.where('kaartId').startsWith('sp:').toArray()
}
