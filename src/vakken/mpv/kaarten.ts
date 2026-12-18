// Kaarten en logboek van Medische praktijkvoering. FSRS plant per concept (mp:concept:<tag>), zoals epidemiologie;
// de vragen (mp:v:, mp:gen:) leveren telkens een variant bij zo'n concept en krijgen alleen logs. Bouwstenen van de
// open vragen (mp:bs:) en flashcards (mp:fc:) hebben elk een eigen FSRS-schema. Kaart-id's nooit hernoemen.
import { db, type KaartRec } from '../../lib/db'
import type { KaartSpec } from '../../lib/questions'
import { logVan, nieuweKaart, pasToe } from '../../lib/srs'
import { BOUWSTEEN_BY_ID, FLASHCARDS, OPEN_BY_ID, VRAAG_BY_KAART, VRAGEN, conceptKaart, hoofdstukVanOpen, isOudC } from './bank'
import { GENERATOR_BY_ID, GENERATOREN } from './gen'
import { sectieVoor } from './inhoud'
import type { Vaardigheid } from './types'

export type MSpec = { id: string; hoofdstuk: string; soort: string; type: 'mpv'; prof: string; fsrs: boolean }
const spec = (id: string, h: number, soort: string, fsrs: boolean): MSpec => ({ id, hoofdstuk: `MP${h}`, soort, type: 'mpv', prof: 'MPV', fsrs })

/** Een concept (tag) met de vragen en generatoren die het oefenen. Deel C (oud curriculum) doet niet mee. */
export type Concept = { tag: string; hoofdstuk: number; kop: string; sectie: string; vaardigheid: Vaardigheid; ids: string[] }
function bouwConcepten(): Map<string, Concept> {
  const per = new Map<string, { ids: string[]; h: Map<number, number>; kop: Map<string, number>; v: Map<Vaardigheid, number> }>()
  const voeg = (tag: string, id: string, h: number, kop: string, v: Vaardigheid) => {
    const x = per.get(tag) ?? { ids: [] as string[], h: new Map<number, number>(), kop: new Map<string, number>(), v: new Map<Vaardigheid, number>() }
    x.ids.push(id)
    x.h.set(h, (x.h.get(h) ?? 0) + 1)
    x.kop.set(`${h}|${kop}`, (x.kop.get(`${h}|${kop}`) ?? 0) + 1)
    x.v.set(v, (x.v.get(v) ?? 0) + 1)
    per.set(tag, x)
  }
  for (const v of VRAGEN) if (!isOudC(v)) for (const t of v.tags) voeg(t, v.kaart, v.hoofdstuk, v.kop, v.vaardigheid)
  for (const g of GENERATOREN) for (const t of g.tags) voeg(t, g.id, g.hoofdstuk, g.kop, g.vaardigheid)
  const meest = <T,>(m: Map<T, number>) => [...m].sort((a, b) => b[1] - a[1])[0][0]
  return new Map([...per].map(([tag, x]) => {
    const [h, kop] = (meest(x.kop) as string).split('|')
    return [tag, { tag, hoofdstuk: Number(h), kop, sectie: sectieVoor(Number(h), kop), vaardigheid: meest(x.v), ids: x.ids }]
  }))
}
export const CONCEPTEN = bouwConcepten()
export const CONCEPT_IDS = [...CONCEPTEN.keys()].map(conceptKaart)
/** De concepten waartoe een kaart behoort. */
export const conceptenVan = (kaart: string): string[] => VRAAG_BY_KAART.get(kaart)?.tags ?? GENERATOR_BY_ID.get(kaart)?.tags ?? []

/** Gegevens van een kaart-id; null als onbekend. */
export function specVan(id: string): MSpec | null {
  const [, soort, rest] = /^mp:(v|gen|ov|bs|fc|concept):(.+)$/.exec(id) ?? []
  if (soort === 'v') {
    const v = VRAAG_BY_KAART.get(id)
    return v ? spec(id, v.hoofdstuk, v.vaardigheid, false) : null
  }
  if (soort === 'gen') {
    const g = GENERATOR_BY_ID.get(id)
    return g ? spec(id, g.hoofdstuk, g.vaardigheid, false) : null
  }
  if (soort === 'ov') {
    const o = OPEN_BY_ID.get(rest)
    return o ? spec(id, hoofdstukVanOpen(o), `open-${o.type}`, false) : null
  }
  if (soort === 'bs') {
    const b = BOUWSTEEN_BY_ID.get(rest)
    return b ? spec(id, hoofdstukVanOpen(b.ov), `open-${b.ov.type}`, true) : null
  }
  if (soort === 'fc') {
    const f = FLASHCARDS.find((x) => x.id === rest)
    return f ? spec(id, f.hoofdstuk, 'flashcard', true) : null
  }
  if (soort === 'concept') {
    const c = CONCEPTEN.get(rest)
    return c ? spec(id, c.hoofdstuk, c.vaardigheid, true) : null
  }
  return null
}

/** Rating uit een fractie punten (0–1). */
export const ratingVan = (f: number): 1 | 2 | 3 => (f >= 0.999 ? 3 : f >= 0.5 ? 2 : 1)

async function fsrs(id: string, rating: 1 | 2 | 3 | 4, nu: Date, retentie: number) {
  const s = specVan(id)
  if (!s?.fsrs) return
  const rec: KaartRec = (await db.kaarten.get(id)) ?? nieuweKaart(s as unknown as KaartSpec, nu)
  await db.kaarten.put(pasToe(rec, rating, nu, retentie).rec)
}

/**
 * Een antwoord bewaren: altijd in het logboek (met `lab:`-labels voor de verwarringen in `gegeven`); FSRS bijwerken
 * voor de kaart zelf (bouwsteen, flashcard) en, in de sessie, voor de concepten van de vraag.
 */
export async function bewaar(kaartId: string, u: { punten: number; ms: number; gegeven?: string; rating?: 1 | 2 | 3 | 4 }, bron: 'sessie' | 'oefenen' | 'leren', o: { retentie?: number; concepten?: boolean } = {}) {
  const s = specVan(kaartId)
  if (!s) return
  const nu = new Date()
  const rating = u.rating ?? ratingVan(u.punten)
  await db.logs.add(logVan(s, rating, u.punten, u.ms, bron, nu, u.gegeven))
  await fsrs(kaartId, rating, nu, o.retentie ?? 0.9)
  if (o.concepten) for (const t of conceptenVan(kaartId)) await fsrs(conceptKaart(t), rating, nu, o.retentie ?? 0.9)
}

/** Korte tekst van een kaart (rapport). */
export function kaartTekst(id: string): string {
  const [, soort, rest] = /^mp:(v|gen|ov|bs|fc|concept):(.+)$/.exec(id) ?? []
  if (soort === 'v') return VRAAG_BY_KAART.get(id)?.vraag ?? id
  if (soort === 'gen') return GENERATOR_BY_ID.get(id)?.naam ?? id
  if (soort === 'ov') return OPEN_BY_ID.get(rest)?.vraag ?? id
  if (soort === 'bs') return BOUWSTEEN_BY_ID.get(rest)?.tekst ?? id
  if (soort === 'fc') return FLASHCARDS.find((x) => x.id === rest)?.vraag ?? id
  return rest ?? id
}
