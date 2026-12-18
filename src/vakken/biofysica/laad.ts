// Voortgang uit de databank halen, de sessie van vandaag plannen en antwoorden bewaren.
import { db, type LogRec } from '../../lib/db'
import type { KaartSpec } from '../../lib/questions'
import { logVan, nieuweKaart, pasToe } from '../../lib/srs'
import { POOL } from './alle'
import type { BiofysInstellingen } from './opslag'
import { planBiofys } from './plan'
import { ratingVan } from './score'
import type { BVraag } from './types'
import type { Antwoord } from './ui/Vraag'

export const TYPE = 'biofys' as const
/** Hoofdstukkeuze van de startpagina (BF1…) als codes van de vragenbank (H1…). */
export const naarH = (h: string[] | null) => h?.map((x) => x.replace(/^BF/, 'H')) ?? null

export async function biofysLogs(): Promise<LogRec[]> {
  return db.logs.where('kaartId').startsWith('bf:').toArray()
}

export async function laadPlan(inst: BiofysInstellingen, now = new Date()) {
  const [kaarten, logs] = await Promise.all([db.kaarten.where('id').startsWith('bf:concept:').toArray(), biofysLogs()])
  const gezien = new Map<string, number>()
  for (const l of logs) gezien.set(l.kaartId, (gezien.get(l.kaartId) ?? 0) + 1)
  return planBiofys({ pool: POOL, kaarten: new Map(kaarten.map((k) => [k.id, k])), gezien, now, nieuwPerDag: inst.nieuwPerDag, maxPerSessie: inst.maxPerSessie, hoofdstukken: naarH(inst.hoofdstukken) })
}

const spec = (id: string, v: Pick<BVraag, 'hoofdstuk' | 'vaardigheid' | 'concept'>, soort?: string): KaartSpec => ({ id, type: TYPE, hoofdstuk: v.hoofdstuk, prof: v.concept, fsrs: id.startsWith('bf:concept:'), soort: (soort ?? v.vaardigheid) as KaartSpec['soort'] })

/**
 * Een antwoord bewaren: één log voor de vraag (soort = vaardigheid; `gegeven` = "fout:<id>,…" als je een benoemde
 * klassieke fout maakte, anders wat je koos) en, als er een argumentatiestap was, een tweede log `<id>#red` met soort
 * "argumentatie". Met `fsrs` werkt het ook de conceptkaart bij (dagelijkse sessie).
 */
export async function bewaar(v: BVraag, a: Antwoord, bron: LogRec['bron'], opties: { fsrs?: boolean; retentie?: number } = {}) {
  const nu = new Date()
  const rating = ratingVan(a.uitslag)
  const gegeven = a.uitslag.fouten.length ? `fout:${a.uitslag.fouten.join(',')}` : a.uitslag.gegeven?.slice(0, 200)
  await db.logs.add(logVan(spec(v.id, v), rating, a.uitslag.punten, a.ms, bron, nu, gegeven))
  if (a.redenering) await db.logs.add(logVan(spec(`${v.id}#red`, v, 'argumentatie'), a.redenering.punten >= 1 ? 3 : 1, a.redenering.punten, 0, bron, nu, a.redenering.soort))
  if (opties.fsrs) {
    const c = spec(v.concept, v)
    const rec = (await db.kaarten.get(c.id)) ?? nieuweKaart(c, nu)
    await db.kaarten.put(pasToe(rec, rating, nu, opties.retentie).rec)
  }
}
