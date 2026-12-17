// Voortgang uit de databank halen en er de sessie van vandaag mee plannen.
import { db } from '../../lib/db'
import { vandaagStart } from '../../lib/hooks'
import type { ZorgInstellingen } from './opslag'
import { planZorg } from './plan'
import { kiesVoorSessie, laadStand } from './trainers'

export async function laadPlan(inst: ZorgInstellingen) {
  const [kaarten, stand] = await Promise.all([db.kaarten.where('id').startsWith('zt:').toArray(), laadStand()])
  const start = vandaagStart()
  const keuze = kiesVoorSessie(stand, inst.perSessie)
  const plan = planZorg({
    kaarten: new Map(kaarten.map((k) => [k.id, k])),
    now: new Date(),
    nieuwPerDag: inst.nieuwPerDag,
    maxPerSessie: inst.maxPerSessie,
    vandaagNieuw: kaarten.filter((k) => k.eersteKeer >= start).length,
    onderdelen: inst.onderdelen,
    metTwijfel: inst.metTwijfel,
    trainers: keuze.ids,
  })
  /** zwak = trainers waarin je zwak scoorde */
  return { ...plan, zwak: keuze.zwak }
}
