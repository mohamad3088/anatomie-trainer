// De stand van Morfologie der tanden voor "Mijn vakken" (lui geladen vanuit VakkenPage).
// Fase 1: er zijn nog geen kaarten; `totaal` telt de kaarten zodra fase 2 ze bouwt (dan hier `MORF_KAARTEN` gebruiken).
import { db } from '../../lib/db'
import { MORF_PREFIX } from '../../lib/vakken'
import { MORF_KV, MORF_STANDAARD, dagenTot, type MorfInstellingen } from './opslag'

export async function laadStand(): Promise<{ vandaag: number; gestart: number; totaal: number; dagen: number | null }> {
  const [kv, gestart] = await Promise.all([db.kv.get(MORF_KV.instellingen), db.kaarten.where('id').startsWith(MORF_PREFIX).count()])
  const inst: MorfInstellingen = { ...MORF_STANDAARD, ...(kv?.value as Partial<MorfInstellingen> | undefined) }
  return { vandaag: 0, gestart, totaal: 0, dagen: dagenTot(inst.examendatum) }
}
