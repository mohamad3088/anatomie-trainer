// Voortgang uit de databank halen en de sessie van vandaag plannen; antwoorden bewaren (log + FSRS).
import { db, type LogRec } from '../../lib/db'
import { nieuweKaart, pasToe } from '../../lib/srs'
import { MORF_KAARTEN, type MorfSpec } from './kaarten'
import type { MorfInstellingen } from './opslag'
import { planMorf } from './plan'

export async function laadPlan(inst: MorfInstellingen) {
  const kaarten = await db.kaarten.where('id').startsWith('mo:').toArray()
  return planMorf({ specs: MORF_KAARTEN, kaarten: new Map(kaarten.map((k) => [k.id, k])), now: new Date(), nieuwPerDag: inst.nieuwPerDag, maxPerSessie: inst.maxPerSessie })
}

export async function morfLogs(): Promise<LogRec[]> {
  return db.logs.where('kaartId').startsWith('mo:').toArray()
}

/**
 * Een antwoord bewaren: altijd in het logboek (`gegeven` = `lab:<gekozen>@<juist>`, bij herkennen `;stap:<n>`),
 * en met `fsrs` ook de herhaalplanning van de kaart bijwerken (sessie, tekentrainer).
 */
export async function bewaar(spec: MorfSpec, a: { rating: 1 | 2 | 3 | 4; punten: number; ms: number; gegeven?: string; bron: LogRec['bron']; fsrs: boolean; retentie?: number }) {
  const nu = new Date()
  await db.logs.add({ kaartId: spec.id, ts: nu.getTime(), rating: a.rating, punten: a.punten, ms: a.ms, hoofdstuk: spec.hoofdstuk, soort: spec.vraagSoort, type: spec.type, prof: spec.prof, structuurId: spec.tand, bron: a.bron, gegeven: a.gegeven })
  if (a.fsrs) {
    const rec = (await db.kaarten.get(spec.id)) ?? nieuweKaart(spec, nu)
    await db.kaarten.put(pasToe(rec, a.rating, nu, a.retentie ?? 0.9).rec)
  }
}

/** Fractie afgevinkt (tekenen, open vraag) → FSRS-beoordeling. */
export const ratingVanFractie = (f: number): 1 | 2 | 3 | 4 => (f < 0.5 ? 1 : f < 0.75 ? 2 : f < 0.95 ? 3 : 4)
