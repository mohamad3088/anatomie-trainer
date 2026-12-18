// De stand van Morfologie der tanden voor "Mijn vakken" (lui geladen vanuit VakkenPage): sessie van vandaag en
// hoeveel FSRS-kaarten al gestart zijn van het totaal (alleen de kaarten die in de dagelijkse sessie kunnen).
import { db } from '../../lib/db'
import { MORF_PREFIX } from '../../lib/vakken'
import { isReeksVorm, MORF_KAARTEN } from './kaarten'
import { laadPlan } from './laad'
import { MORF_KV, MORF_STANDAARD, dagenTot, type MorfInstellingen } from './opslag'

export async function laadStand(): Promise<{ vandaag: number; gestart: number; totaal: number; dagen: number | null }> {
  const [kv, ids] = await Promise.all([db.kv.get(MORF_KV.instellingen), db.kaarten.where('id').startsWith(MORF_PREFIX).primaryKeys()])
  const inst: MorfInstellingen = { ...MORF_STANDAARD, ...(kv?.value as Partial<MorfInstellingen> | undefined) }
  const reeks = MORF_KAARTEN.filter(isReeksVorm)
  const bestaat = new Set(ids as string[])
  const plan = await laadPlan(inst)
  return { vandaag: plan.volgorde.length, gestart: reeks.filter((s) => bestaat.has(s.id)).length, totaal: reeks.length, dagen: dagenTot(inst.examendatum) }
}
