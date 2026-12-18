// Voortgang uit de databank halen en er de sessie van vandaag mee plannen (zie plan.ts).
import { db } from '../../lib/db'
import { HAND, OUD } from './bank'
import { KAARTEN, heeftOngezien, type ChemKaart } from './kaarten'
import type { ChemInstellingen } from './opslag'
import { planChem, type PlanKaart } from './plan'
import { STELLING_GROEPEN } from './stellingen'

/** Misvattingen die in de opties van een vaste kaart of in een stellinggroep zitten. */
const VASTE_MIS = new Map<string, string[]>([
  ...HAND.map((v) => [`ch:hand:${v.id}`, v.opgave.opties.flatMap((o) => (o.misvatting ? [o.misvatting] : []))] as [string, string[]]),
  ...OUD.map((v) => [`ch:ex:${v.id}`, v.opgave.opties.flatMap((o) => (o.misvatting ? [o.misvatting] : []))] as [string, string[]]),
  ...STELLING_GROEPEN.map((g) => [`ch:stel:${g.id}`, g.stellingen.flatMap((s) => (s.misvatting ? [s.misvatting] : []))] as [string, string[]]),
])

/** De kaarten die in de sessie mogen (geen demo). */
export const SESSIE_KAARTEN: ChemKaart[] = KAARTEN.filter((k) => !k.demo)

export const planKaart = (k: ChemKaart): PlanKaart => ({ id: k.id, hoofdstuk: k.hoofdstuk, vaardigheid: k.vaardigheid, herkomst: k.herkomst, klassieker: k.klassieker, ongezien: heeftOngezien(k), mis: VASTE_MIS.get(k.id) })

export async function chemLogs() {
  return db.logs.where('kaartId').startsWith('ch:').toArray()
}

export async function laadPlan(inst: ChemInstellingen) {
  const [recs, logs] = await Promise.all([db.kaarten.where('id').startsWith('ch:').toArray(), chemLogs()])
  const plan = planChem({
    kaarten: SESSIE_KAARTEN.map(planKaart),
    recs: new Map(recs.map((r) => [r.id, r])),
    logs,
    now: new Date(),
    nieuwPerDag: inst.nieuwPerDag,
    maxPerSessie: inst.maxPerSessie,
    extraZwak: inst.extraZwak,
    hoofdstukken: inst.hoofdstukken,
  })
  return { plan, gestart: recs.filter((r) => SESSIE_IDS.has(r.id)).map((r) => r.id) }
}
const SESSIE_IDS = new Set(SESSIE_KAARTEN.map((k) => k.id))
