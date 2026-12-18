// Voortgang uit de databank halen en er de sessie van vandaag mee plannen (sessie, Start, planning, Mijn vakken).
import { db } from '../../lib/db'
import { ESSAYS, EXAMEN } from './bank'
import { CONCEPT_SPECS, ITEMS, type Item } from './kaarten'
import type { FiloInstellingen } from './opslag'
import { SESSIE_VORMEN, isLeerstof, nieuwVolgorde, planFilo, telGezien, type Concept } from './plan'

/** De concepten van de sessie (FI1–FI11, met minstens één opgave). */
export const SESSIE_CONCEPTEN: Concept[] = CONCEPT_SPECS.filter((s) => isLeerstof(s.hoofdstuk)).map((s) => ({ tag: s.tags[0], hoofdstuk: s.hoofdstuk }))
/** Opgaven per concepttag, alleen de vormen van de sessie. */
export const SESSIE_POOL = new Map<string, Item[]>()
for (const it of ITEMS) if (SESSIE_VORMEN.includes(it.vorm)) for (const t of it.tags) SESSIE_POOL.set(t, [...(SESSIE_POOL.get(t) ?? []), it])
/** Concepttags van het voorbeeldexamen: die starten eerst. */
export const EXAMEN_TAGS = new Set(EXAMEN.vragen.flatMap((v) => v.concepten))

const actief = SESSIE_CONCEPTEN.filter((c) => (SESSIE_POOL.get(c.tag)?.length ?? 0) > 0)
/** Alle concepten van de sessie in de volgorde waarin ze starten. */
export const NIEUW_VOLGORDE = nieuwVolgorde(actief, (t) => SESSIE_POOL.get(t)?.length ?? 0, EXAMEN_TAGS)

export async function laadData() {
  const [kaarten, logs] = await Promise.all([db.kaarten.where('id').startsWith('fi:concept:').toArray(), db.logs.where('kaartId').startsWith('fi:').toArray()])
  return { kaarten: new Map(kaarten.map((k) => [k.id, k])), logs }
}

export async function laadPlan(inst: Pick<FiloInstellingen, 'nieuwPerDag' | 'maxPerSessie'>) {
  const { kaarten, logs } = await laadData()
  return planFilo({
    concepten: actief,
    pool: SESSIE_POOL,
    kaarten,
    gezien: telGezien(logs),
    examen: EXAMEN_TAGS,
    essays: ESSAYS,
    now: new Date(),
    nieuwPerDag: inst.nieuwPerDag,
    maxPerSessie: inst.maxPerSessie,
  })
}

/** Stand voor "Mijn vakken": opgaven van vandaag (zonder het essay, zoals op Start), gestarte concepten, totaal. */
export async function laadStand(inst: Pick<FiloInstellingen, 'nieuwPerDag' | 'maxPerSessie'>) {
  const [plan, { kaarten }] = await Promise.all([laadPlan(inst), laadData()])
  return { vandaag: plan.volgorde.length, gestart: actief.filter((c) => kaarten.has(`fi:concept:${c.tag}`)).length, totaal: actief.length }
}
