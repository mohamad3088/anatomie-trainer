// Antwoorden op trainer-opgaven bewaren (sessie, oefenen, proefexamen) en het FSRS-schema van een trainerconcept bijwerken.
// Een trainerantwoord wordt gelogd op `bl:gen:<naam>` met in `gegeven` een JSON-object (GenGegeven): concept, trainer,
// vaardigheid, moeilijkheid, sectie, de benoemde fouten en (als de pagina ze kent) het gekozen en het juiste antwoord.
// OpgaveKaart levert via onKlaar(Uitslag) alleen juist/punten/max/fouten; het gekozen antwoord kent alleen het proefexamen.
import { db } from '../../lib/db'
import { logVan, nieuweKaart, pasToe } from '../../lib/srs'
import type { KaartSpec } from '../../lib/questions'
import { HOOFDSTUK_VAN_SECTIE, deelVan } from './inhoud'
import { conceptKaartId } from './plan'
import { leesGegeven, type GenGegeven } from './rapport'
import type { Opgave } from './trainers/types'

export { leesGegeven, type GenGegeven }

const hoofdstukVan = (sectie: string) => HOOFDSTUK_VAN_SECTIE.get(sectie) ?? 'BL0'

/** Een spec-achtig object voor logVan/nieuweKaart (zelfde velden als de bloedkaarten). */
export function genSpec(id: string, sectie: string, soort: string): KaartSpec {
  const h = hoofdstukVan(sectie)
  return { id, type: 'bloed', hoofdstuk: h, prof: deelVan(h)?.docent ?? '', soort: soort as KaartSpec['soort'], fsrs: false }
}

export function gegevenVan(o: Opgave, fouten: string[], extra: Partial<Pick<GenGegeven, 'g' | 'j' | 'x' | 'y'>> = {}): GenGegeven {
  return { c: o.concept, t: o.trainer, v: o.vaardigheid, m: o.moeilijkheid, s: o.sectie, f: fouten, ...extra }
}

/** Log één trainerantwoord. punten = behaald deel 0–1. */
export async function logTrainer(o: Opgave, aandeel: number, rating: 1 | 2 | 3 | 4, bron: 'sessie' | 'oefenen', gegeven: GenGegeven, ms = 0, now = new Date()) {
  await db.logs.add(logVan(genSpec(o.id, o.sectie, o.vaardigheid), rating, aandeel, ms, bron, now, JSON.stringify(gegeven)))
}

/** FSRS van een trainerconcept bijwerken (maakt de kaart aan als ze nog niet bestaat). */
export async function planConcept(o: Pick<Opgave, 'trainer' | 'concept' | 'sectie'>, rating: 1 | 2 | 3 | 4, retentie: number, now = new Date()) {
  const id = conceptKaartId(o.trainer, o.concept)
  const rec = (await db.kaarten.get(id)) ?? nieuweKaart(genSpec(id, o.sectie, 'concept'), now)
  await db.kaarten.put(pasToe(rec, rating, now, retentie).rec)
}
