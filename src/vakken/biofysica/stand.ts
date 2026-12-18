// De stand voor "Mijn vakken" (dynamisch geladen door VakkenPage: bank en generatoren blijven uit de hoofdbundel).
// Vandaag = vragen in de sessie van vandaag; gestart = concepten met een FSRS-kaart van de concepten in de bank.
import { db } from '../../lib/db'
import { POOL } from './alle'
import { laadPlan } from './laad'
import { BIOFYS_STANDAARD, SLEUTEL, dagenTot, type BiofysInstellingen } from './opslag'

export async function laadStand(): Promise<{ vandaag: number; gestart: number; totaal: number; dagen: number | null; eenheid: string; zonderSessie: boolean }> {
  const i = await db.kv.get(SLEUTEL.instellingen)
  const inst: BiofysInstellingen = { ...BIOFYS_STANDAARD, ...(i?.value as Partial<BiofysInstellingen> | undefined) }
  const [plan, kaarten] = await Promise.all([laadPlan(inst), db.kaarten.where('id').startsWith('bf:concept:').primaryKeys()])
  const concepten = [...POOL.keys()].filter((c) => POOL.get(c)![0]?.hoofdstuk !== 'H0')
  const bekend = new Set(kaarten as string[])
  return { vandaag: plan.volgorde.length, gestart: concepten.filter((c) => bekend.has(c)).length, totaal: concepten.length, dagen: dagenTot(inst.examendatum), eenheid: 'concepten gestart', zonderSessie: false }
}
