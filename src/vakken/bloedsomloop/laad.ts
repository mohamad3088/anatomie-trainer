// Voortgang uit de databank halen: de sessie van vandaag plannen, kaartgegevens voor het rapport.
// Laadt kaarten.ts (bank) en de generatoren: alleen vanuit luie pagina's of via import() gebruiken.
import { db } from '../../lib/db'
import { HOOFDSTUK_VAN_SECTIE, deelVan } from './inhoud'
import { BLOED_SPECS, SPEC_BY_ID } from './kaarten'
import type { BloedInstellingen } from './opslag'
import { planBloed, trainerConcepten, type PlanKaart } from './plan'
import type { KaartInfo } from './rapport'
import { ALLE_GENERATOREN } from './trainers/register'

export const deelVanSectie = (sectie: string) => deelVan(HOOFDSTUK_VAN_SECTIE.get(sectie) ?? '')?.deel ?? 'Fysiologie'
export const CONCEPTEN = trainerConcepten(ALLE_GENERATOREN, deelVanSectie)
export const CONCEPT_PER_ID = new Map(CONCEPTEN.map((c) => [c.id, c]))

/** Bank en oude examens (ook oude vragen die niet tellen: die mag je oefenen). */
export const PLAN_KAARTEN: PlanKaart[] = BLOED_SPECS.map((s) => ({ id: s.id, hoofdstuk: s.hoofdstuk, deel: s.deel || 'Fysiologie', vorm: s.vorm, klassieker: s.klassieker, teControleren: s.teControleren, herkomst: s.herkomst }))

export async function laadPlan(inst: BloedInstellingen, now = new Date()) {
  const [recs, logs] = await Promise.all([db.kaarten.where('id').startsWith('bl:').toArray(), db.logs.where('kaartId').startsWith('bl:').toArray()])
  const gezien = new Map<string, number>()
  for (const l of logs) gezien.set(l.kaartId, (gezien.get(l.kaartId) ?? 0) + 1)
  return planBloed({
    kaarten: PLAN_KAARTEN,
    concepten: CONCEPTEN,
    recs: new Map(recs.map((r) => [r.id, r])),
    gezien,
    now,
    nieuwPerDag: inst.nieuwPerDag,
    conceptenPerDag: inst.conceptenPerDag,
    maxPerSessie: inst.maxPerSessie,
  })
}

/** Voor het rapport: null = telt niet mee (oude vraag met telt: false, te controleren, onbekend). */
export function kaartInfo(kaartId: string): KaartInfo | null {
  const s = SPEC_BY_ID.get(kaartId)
  if (!s || !s.telt || s.teControleren) return null
  const vaardigheid = s.vaardigheid || (s.oudType === 'rekenvraag' ? 'rekenen' : '')
  return { hoofdstuk: s.hoofdstuk, vaardigheid, tekst: s.tekst, sectie: s.sectie }
}

/** Kerncijfers voor de startpagina: plan van vandaag, gestarte kaarten, klassiekers gedaan, laatste proefexamen. */
export async function laadStart(inst: BloedInstellingen) {
  const [plan, recs, logs, examens] = await Promise.all([
    laadPlan(inst),
    db.kaarten.where('id').startsWith('bl:').count(),
    db.logs.where('kaartId').startsWith('bl:').toArray(),
    db.examens.toArray(),
  ])
  const beantwoord = new Set(logs.map((l) => l.kaartId))
  const klassiekers = BLOED_SPECS.filter((s) => s.klassieker)
  const bloedEx = examens.filter((e) => (e.config as { vak?: string } | null)?.vak === 'bloedsomloop').sort((a, b) => b.ts - a.ts)
  return {
    plan,
    gestart: recs,
    totaal: PLAN_KAARTEN.length + CONCEPTEN.length,
    klassiekers: { gedaan: klassiekers.filter((s) => beantwoord.has(s.id)).length, totaal: klassiekers.length },
    laatsteExamen: bloedEx[0] ? { score: bloedEx[0].score, ts: bloedEx[0].ts } : null,
  }
}
