// De stand voor "Mijn vakken" (dynamisch geladen door VakkenPage: de samenvatting blijft uit de hoofdbundel).
// Fase 1: er zijn nog geen kaarten, dus telt de leesvoortgang (secties gelezen van de leerstof).
import { db } from '../../lib/db'
import { LEERSTOF } from './inhoud'
import { BIOFYS_STANDAARD, SLEUTEL, dagenTot, type BiofysInstellingen, type LeesStatus } from './opslag'

export async function laadStand(): Promise<{ vandaag: number; gestart: number; totaal: number; dagen: number | null; eenheid: string; zonderSessie: boolean }> {
  const [i, g] = await Promise.all([db.kv.get(SLEUTEL.instellingen), db.kv.get(SLEUTEL.gelezen)])
  const inst: BiofysInstellingen = { ...BIOFYS_STANDAARD, ...(i?.value as Partial<BiofysInstellingen> | undefined) }
  const gelezen = (g?.value ?? {}) as LeesStatus
  const secties = LEERSTOF.flatMap((h) => h.secties)
  return { vandaag: 0, gestart: secties.filter((s) => gelezen[s.id]?.gelezen || gelezen[s.id]?.begrepen).length, totaal: secties.length, dagen: dagenTot(inst.examendatum), eenheid: "secties gelezen", zonderSessie: true }
}
