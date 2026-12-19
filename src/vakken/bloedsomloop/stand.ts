// De stand voor "Mijn vakken" (dynamisch geladen door VakkenPage). Laadt de planner (en daarmee de bank) dynamisch,
// zodat de samenvatting en de bank uit de hoofdbundel blijven.
import { db } from '../../lib/db'
import { BLOED_STANDAARD, SLEUTEL, dagenTot, type BloedInstellingen } from './opslag'

export async function laadStand(): Promise<{ vandaag: number; gestart: number; totaal: number; dagen: number | null; eenheid: string; zonderSessie: boolean }> {
  const i = await db.kv.get(SLEUTEL.instellingen)
  const inst: BloedInstellingen = { ...BLOED_STANDAARD, ...(i?.value as Partial<BloedInstellingen> | undefined) }
  const [{ laadPlan, PLAN_KAARTEN, CONCEPTEN }, gestart] = await Promise.all([import('./laad'), db.kaarten.where('id').startsWith('bl:').count()])
  const plan = await laadPlan(inst)
  return { vandaag: plan.items.length, gestart, totaal: PLAN_KAARTEN.length + CONCEPTEN.length, dagen: dagenTot(inst.examendatum), eenheid: 'kaarten gestart', zonderSessie: false }
}
