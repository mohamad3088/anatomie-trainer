// Voortgang uit de databank halen en er de sessie van vandaag mee plannen (FSRS per concept).
import { db } from '../../lib/db'
import { DATA, K } from './bank'
import { tempoDagen, type ThkBiostatInstellingen } from './opslag'
import { planThkBiostat } from './plan'
import type { KaartInfo } from './rapport'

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
    dagen: tempoDagen(inst.examendatum),
    blokken: inst.blokken,
  })
}

/** Alle antwoorden van dit vak. */
export const thkBiostatLogs = () => db.logs.where('kaartId').startsWith('tbs:').toArray()

const VERWAR = new Map<string, string>()
for (const v of DATA.bank) if (v.verwar) VERWAR.set(`tbs:v:${v.id}`, v.verwar)
for (const o of DATA.oud) if (o.verwar) VERWAR.set(`tbs:ex:${o.id}`, o.verwar)
/** wat het rapport van een kaart weet (rapport.ts); onzekere en te controleren kaarten tellen niet mee */
export function kaartInfo(id: string): KaartInfo | undefined {
  const s = K.byId.get(id)
  if (!s || s.herkomst === 'concept') return undefined
  return { blok: s.blok, vaardigheid: s.vaardigheid, concepten: s.concepten, sectie: s.sectie, telMee: !s.onzeker && !s.teControleren, verwar: VERWAR.get(id) }
}
