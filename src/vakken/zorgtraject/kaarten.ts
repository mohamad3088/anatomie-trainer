// Kaarten en logboek van Heelkundig zorgtraject. FSRS (gedeelde lib) voor vragen (MKV, stellingen, kernfeiten) en bouwstenen
// van hoofdvragen; hoofdvragen, casusvragen, korte open vragen en trainers krijgen alleen logs.
import { db, type KaartRec } from '../../lib/db'
import { logVan, nieuweKaart, pasToe } from '../../lib/srs'
import { BOUWSTEEN_BY_ID, BOUWSTENEN, CASUSVRAAG_BY_ID, HOOFDVRAAG_BY_ID, ITEM_BY_ID, ITEMS, bouwsteenKaart, casusVaardigheid, hoofdstukUitBron, vraagKaart } from './bank'
import { GENERATOR_BY_ID } from './gen'
import { onderdeelVan, type Onderdeel, type ZorgVaardigheid } from './types'

export type ZSpec = { id: string; hoofdstuk: string; soort: ZorgVaardigheid; type: 'zorg'; prof: Onderdeel; fsrs: boolean }

const spec = (id: string, h: number, soort: ZorgVaardigheid, prof: Onderdeel, fsrs: boolean): ZSpec => ({ id, hoofdstuk: `ZT${h}`, soort, type: 'zorg', prof, fsrs })

/** Gegevens van een kaart-id (zt:v:, zt:bs:, zt:hv:, zt:cs:, zt:gen:); null als onbekend. */
export function specVan(id: string): ZSpec | null {
  const [, soort, rest] = /^zt:(v|bs|hv|cs|gen):(.+)$/.exec(id) ?? []
  if (soort === 'v') {
    const x = ITEM_BY_ID.get(rest)
    return x ? spec(id, x.hoofdstuk, x.vaardigheid ?? 'begrip', x.onderdeel, x.vorm !== 'kortopen') : null
  }
  if (soort === 'bs') {
    const b = BOUWSTEEN_BY_ID.get(rest)
    return b ? spec(id, b.hv.hoofdstuk, 'opstel', b.hv.onderdeel, true) : null
  }
  if (soort === 'hv') {
    const h = HOOFDVRAAG_BY_ID.get(rest)
    return h ? spec(id, h.hoofdstuk, 'opstel', h.onderdeel, false) : null
  }
  if (soort === 'cs') {
    const v = CASUSVRAAG_BY_ID.get(rest)
    return v ? spec(id, hoofdstukUitBron(v.bron), casusVaardigheid(v), v.onderdeel, false) : null
  }
  if (soort === 'gen') {
    const g = GENERATOR_BY_ID.get(id)
    return g ? spec(id, g.hoofdstuk, g.vaardigheid, onderdeelVan(g.hoofdstuk), false) : null
  }
  return null
}

/** Alle kaarten met een FSRS-schema (sessie en flashcards). */
export const FSRS_IDS: string[] = [...ITEMS.filter((x) => x.vorm !== 'kortopen').map((x) => vraagKaart(x.id)), ...BOUWSTENEN.map((b) => bouwsteenKaart(b.id))]

/** Een antwoord bewaren: altijd in het logboek; FSRS bijwerken als de kaart een schema heeft. */
export async function bewaar(kaartId: string, u: { rating: 1 | 2 | 3 | 4; punten: number; ms: number; gegeven?: string }, bron: 'sessie' | 'oefenen' | 'leren', retentie = 0.9) {
  const s = specVan(kaartId)
  if (!s) return
  const nu = new Date()
  await db.logs.add(logVan(s, u.rating, u.punten, u.ms, bron, nu, u.gegeven))
  if (!s.fsrs) return
  const rec: KaartRec = (await db.kaarten.get(kaartId)) ?? nieuweKaart(s, nu)
  await db.kaarten.put(pasToe(rec, u.rating, nu, retentie).rec)
}

/** Rating uit een fractie punten (0–1). */
export const ratingVan = (f: number): 1 | 2 | 3 => (f >= 0.999 ? 3 : f >= 0.5 ? 2 : 1)

/** Korte tekst van een kaart (rapport: "dit vergeet je steeds"). */
export function kaartTekst(id: string): string {
  const [, soort, rest] = /^zt:(v|bs|hv|cs|gen):(.+)$/.exec(id) ?? []
  if (soort === 'v') {
    const x = ITEM_BY_ID.get(rest)
    return !x ? id : x.vorm === 'stelling' ? x.tekst : x.vraag
  }
  if (soort === 'bs') {
    const b = BOUWSTEEN_BY_ID.get(rest)
    return b ? `${b.hv.vraag.split(/[.:?]/)[0]} › ${b.kop ?? ''}: ${b.tekst}` : id
  }
  if (soort === 'hv') return HOOFDVRAAG_BY_ID.get(rest)?.vraag ?? id
  if (soort === 'cs') return CASUSVRAAG_BY_ID.get(rest)?.vraag ?? id
  return GENERATOR_BY_ID.get(id)?.naam ?? id
}
