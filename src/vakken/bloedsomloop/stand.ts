// De stand voor "Mijn vakken" (dynamisch geladen door VakkenPage: de samenvatting blijft uit de hoofdbundel).
// Fase 1: er zijn nog geen kaarten, dus telt de leesvoortgang (secties met tekst van H1–H16).
import { db } from '../../lib/db'
import { LEERSTOF, leesbaar } from './inhoud'
import { BLOED_STANDAARD, SLEUTEL, dagenTot, type BloedInstellingen, type LeesStatus } from './opslag'

export async function laadStand(): Promise<{ vandaag: number; gestart: number; totaal: number; dagen: number | null; eenheid: string; zonderSessie: boolean }> {
  const [i, g] = await Promise.all([db.kv.get(SLEUTEL.instellingen), db.kv.get(SLEUTEL.gelezen)])
  const inst: BloedInstellingen = { ...BLOED_STANDAARD, ...(i?.value as Partial<BloedInstellingen> | undefined) }
  const gelezen = (g?.value ?? {}) as LeesStatus
  const secties = LEERSTOF.flatMap(leesbaar)
  return { vandaag: 0, gestart: secties.filter((s) => gelezen[s.id]?.gelezen || gelezen[s.id]?.begrepen).length, totaal: secties.length, dagen: dagenTot(inst.examendatum), eenheid: 'secties gelezen', zonderSessie: true }
}
