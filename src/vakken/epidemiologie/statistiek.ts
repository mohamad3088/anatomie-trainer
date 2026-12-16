// Rapport: heatmap vaardigheid × hoofdstuk, verwarringsmatrix, "dit vergeet je steeds", rekenfouten, verloop en voorspelling.
// Onzekere oude vragen tellen niet mee.
import type { ExamRec, LogRec } from '../../lib/db'
import { SCENARIO } from './bouw'
import { CONCEPTEN, VAARDIGHEDEN, VAARDIGHEID_GEWICHT, type Tag, type Vaardigheid } from './concepten'
import { labelsVan } from './gen/herken'
import { BRON_BIJ_KAART, SPEC_BY_ID } from './kaarten'
import { REKENFOUT_LABEL, type RekenFout } from './types'

export const telt = (l: LogRec) => {
  const s = SPEC_BY_ID.get(l.kaartId)
  return !!s && !s.onzeker && s.herkomst !== 'concept'
}

export type Cel = { juist: number; totaal: number }
export function heatmap(logs: LogRec[]): Map<string, Cel> {
  const m = new Map<string, Cel>()
  for (const l of logs.filter(telt)) {
    const s = SPEC_BY_ID.get(l.kaartId)!
    const k = `${s.vaardigheid}|${s.nr}`
    const c = m.get(k) ?? { juist: 0, totaal: 0 }
    c.totaal++
    if (l.rating > 1) c.juist++
    m.set(k, c)
  }
  return m
}

/** Herkenning: juist antwoordlabel → gekozen label, met aantallen (alleen fouten). */
export function verwarringen(logs: LogRec[]): { juist: string; gekozen: string; n: number; vaardigheid: string }[] {
  const m = new Map<string, { juist: string; gekozen: string; n: number; vaardigheid: string }>()
  for (const l of logs) {
    if (l.rating !== 1 || !l.gegeven?.startsWith('lab:')) continue
    const [gekozen, juistLog] = l.gegeven.slice(4).split('@')
    const b = BRON_BIJ_KAART.get(l.kaartId)
    const juist = b?.k === 'sj' ? b.v.antwoord : juistLog
    if (!juist) continue
    const vaardigheid = b?.k === 'sj' ? b.v.vaardigheid : (SPEC_BY_ID.get(l.kaartId)?.vaardigheid ?? 'hill')
    const k = `${vaardigheid}|${juist}>${gekozen}`
    const r = m.get(k) ?? { juist, gekozen, n: 0, vaardigheid }
    r.n++
    m.set(k, r)
  }
  return [...m.values()].sort((a, b) => b.n - a.n)
}
export const labelTekst = (vaardigheid: string, sleutel: string) => labelsVan(SCENARIO, vaardigheid)[sleutel] ?? CONCEPTEN[sleutel as Tag]?.label ?? sleutel

/** Hoe vaak het juiste antwoord `juist` al met `gekozen` verward werd (voor contrastvragen na 2×). */
export const verwarTeller = (logs: LogRec[]) => {
  const m = new Map<string, number>()
  for (const v of verwarringen(logs)) m.set(`${v.juist}>${v.gekozen}`, (m.get(`${v.juist}>${v.gekozen}`) ?? 0) + v.n)
  return m
}

/** Concepten die steeds terugvallen: veel fouten, ook na eerder juist. */
export function vergeetlijst(logs: LogRec[], n = 10): { tag: Tag; fout: number; totaal: number }[] {
  const m = new Map<Tag, { fout: number; totaal: number }>()
  for (const l of logs.filter(telt)) for (const t of SPEC_BY_ID.get(l.kaartId)!.tags) {
    const r = m.get(t) ?? { fout: 0, totaal: 0 }
    r.totaal++
    if (l.rating === 1) r.fout++
    m.set(t, r)
  }
  return [...m].map(([tag, r]) => ({ tag, ...r })).filter((r) => r.fout >= 2).sort((a, b) => b.fout / b.totaal - a.fout / a.totaal || b.fout - a.fout).slice(0, n)
}

export function rekenfouten(logs: LogRec[]): { fout: RekenFout; label: string; n: number }[] {
  const m = new Map<RekenFout, number>()
  for (const l of logs) if (l.gegeven?.startsWith('fout:')) {
    const f = l.gegeven.slice(5) as RekenFout
    if (f in REKENFOUT_LABEL) m.set(f, (m.get(f) ?? 0) + 1)
  }
  return [...m].map(([fout, n]) => ({ fout, label: REKENFOUT_LABEL[fout], n })).sort((a, b) => b.n - a.n)
}

/** Per week: aandeel juist. */
export function verloop(logs: LogRec[]): { week: string; juist: number; totaal: number }[] {
  const m = new Map<string, { juist: number; totaal: number }>()
  for (const l of logs.filter(telt)) {
    const d = new Date(l.ts)
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
    const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const r = m.get(k) ?? { juist: 0, totaal: 0 }
    r.totaal++
    if (l.rating > 1) r.juist++
    m.set(k, r)
  }
  return [...m].map(([week, r]) => ({ week, ...r })).sort((a, b) => a.week.localeCompare(b.week))
}

/**
 * Voorspelde score op 20 met giscorrectie: per vaardigheid de slaagkans uit de laatste 30 antwoorden (zonder gegevens 25 %),
 * gewogen met het examengewicht. Wie niet weet, laat blanco als gokken niet loont.
 */
export function voorspelling(logs: LogRec[], straf: number): { op20: number; perVaardigheid: Record<Vaardigheid, number | null>; gegevens: number } {
  const per = {} as Record<Vaardigheid, number | null>
  let som = 0
  let gewicht = 0
  const geteld = logs.filter(telt).sort((a, b) => b.ts - a.ts)
  for (const v of VAARDIGHEDEN) {
    const r = geteld.filter((l) => SPEC_BY_ID.get(l.kaartId)!.vaardigheid === v).slice(0, 30)
    const p = r.length ? r.filter((l) => l.rating > 1).length / r.length : null
    per[v] = p
    const kans = p ?? 0.25
    // per vraag: juist +1, fout −straf; bij twijfel blanco als 0,25 − 0,75·straf < 0
    const verwacht = Math.max(kans - (1 - kans) * straf, 0)
    som += verwacht * VAARDIGHEID_GEWICHT[v]
    gewicht += VAARDIGHEID_GEWICHT[v]
  }
  return { op20: Math.round((som / gewicht) * 200) / 10, perVaardigheid: per, gegevens: geteld.length }
}

export const isEpiExamenRec = (e: ExamRec) => (e.config as { vak?: string } | null)?.vak === 'epidemiologie'
export const conceptLabel = (t: Tag) => CONCEPTEN[t].label
