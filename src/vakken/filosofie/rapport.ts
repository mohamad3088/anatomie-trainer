// Rapport van Filosofie: zuivere aggregaties over de logs (getest in rapport.test.ts).
// - hoofdstuk × vaardigheid (begrip ophalen / stelling + reden / essay / trainers en argumenten)
// - "dit vergeet je steeds": concepten met de meeste lapses (FSRS) en foute antwoorden
// - verwarringen uit `lab:<gekozen>@<juist>`: welke begrippen, denkers en stromingen je door elkaar haalt
// - voorspelde score op 20: een schatting uit de recente prestaties per vorm (invul streng: bijna = 0), proefexamens wegen mee
import type { LogRec } from '../../lib/db'

export type Vaardigheid = 'begrip' | 'stelling' | 'essay' | 'trainer'
export const VAARDIGHEDEN: Vaardigheid[] = ['begrip', 'stelling', 'essay', 'trainer']
export const VAARDIGHEID_LABEL: Record<Vaardigheid, string> = { begrip: 'Begrip ophalen', stelling: 'Stelling + reden', essay: 'Essay', trainer: 'Trainers en argumenten' }

/** De vaardigheid van een log (uit `soort`, zie `bewaar` in ui/Reeks.tsx en de essaytrainer). */
export function vaardigheidVan(l: Pick<LogRec, 'soort' | 'kaartId'>): Vaardigheid {
  if (l.soort === 'invul' || l.soort === 'omgekeerd') return 'begrip'
  if (l.soort === 'essay' || l.kaartId.startsWith('fi:ess:')) return 'essay'
  if (['trainer', 'argument', 'experiment', 'toepassing'].includes(l.soort)) return 'trainer'
  return 'stelling'
}

export type Cel = { n: number; punten: number }
export const pct = (c?: Cel) => (c && c.n ? Math.round((100 * c.punten) / c.n) : null)
const filo = (logs: readonly LogRec[]) => logs.filter((l) => l.kaartId.startsWith('fi:') && !l.kaartId.startsWith('fi:concept:'))

/** hoofdstuk × vaardigheid: gemiddelde punten per cel (sleutel `FI5|begrip`) */
export function hoofdstukVaardigheid(logs: readonly LogRec[]): Map<string, Cel> {
  const m = new Map<string, Cel>()
  for (const l of filo(logs)) {
    const k = `${l.hoofdstuk}|${vaardigheidVan(l)}`
    const c = m.get(k) ?? { n: 0, punten: 0 }
    c.n++
    c.punten += l.punten
    m.set(k, c)
  }
  return m
}

/** Concepten die je steeds vergeet: lapses van de conceptkaart × 2 + foute antwoorden op opgaven met dat concept. */
export function vergeetLijst(
  logs: readonly LogRec[],
  kaarten: readonly { id: string; lapses: number }[],
  tagsVan: (kaartId: string) => readonly string[],
  max = 12,
): { concept: string; lapses: number; fout: number; score: number }[] {
  const m = new Map<string, { lapses: number; fout: number }>()
  const e = (c: string) => m.get(c) ?? m.set(c, { lapses: 0, fout: 0 }).get(c)!
  for (const k of kaarten) if (k.id.startsWith('fi:concept:') && k.lapses > 0) e(k.id.slice('fi:concept:'.length)).lapses += k.lapses
  for (const l of filo(logs)) if (l.punten < 1) for (const t of tagsVan(l.kaartId)) e(t).fout++
  return [...m.entries()]
    .map(([concept, x]) => ({ concept, ...x, score: 2 * x.lapses + x.fout }))
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score || a.concept.localeCompare(b.concept))
    .slice(0, max)
}

/** Labels die geen begrip, denker of stroming zijn: het oordeel, de reden, een aangeklikt woord, een volgorde of een getypt antwoord. */
const geenNaam = (t: string) => /^(juist|fout|reden)$/i.test(t) || /^(reden|woord|inv):/i.test(t) || /^[\d,\s]+$/.test(t) || !t.trim()

/** Verwarde paren (gekozen ≠ juist), meest frequent eerst. */
export function verwarringen(logs: readonly Pick<LogRec, 'gegeven'>[]): { gekozen: string; juist: string; n: number }[] {
  const m = new Map<string, { gekozen: string; juist: string; n: number }>()
  for (const l of logs) {
    const g = /^lab:(.+)@(.+)$/.exec(l.gegeven ?? '')
    if (!g) continue
    const [gekozen, juist] = [g[1].trim(), g[2].trim()]
    if (gekozen === juist || geenNaam(gekozen) || geenNaam(juist)) continue
    const k = `${gekozen}@${juist}`
    const x = m.get(k) ?? { gekozen, juist, n: 0 }
    x.n++
    m.set(k, x)
  }
  return [...m.values()].sort((a, b) => b.n - a.n || a.juist.localeCompare(b.juist))
}

/** Verwarringsmatrix over de `max` meest verwarde namen: rijen = juist, kolommen = gekozen. */
export function matrix(paren: readonly { gekozen: string; juist: string; n: number }[], max = 6) {
  const gewicht = new Map<string, number>()
  for (const p of paren) for (const x of [p.gekozen, p.juist]) gewicht.set(x, (gewicht.get(x) ?? 0) + p.n)
  const namen = [...gewicht.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, max).map(([x]) => x)
  const cel = (juist: string, gekozen: string) => paren.find((p) => p.juist === juist && p.gekozen === gekozen)?.n ?? 0
  return { namen, cel }
}

// ---------------------------------------------------------------- voorspelde score
export const RECENT = 30
/** Fractie (0–1) per vorm uit de recentste antwoorden; invul streng (alleen volledig juist telt), null zonder gegevens. */
export function prestatie(logs: readonly LogRec[], recent = RECENT) {
  const per: Record<'invul' | 'stelling' | 'essay', number[]> = { invul: [], stelling: [], essay: [] }
  for (const l of [...filo(logs)].sort((a, b) => b.ts - a.ts)) {
    const v = vaardigheidVan(l)
    if (l.soort === 'invul' && per.invul.length < recent) per.invul.push(l.punten >= 1 ? 1 : 0)
    else if (v === 'stelling' && per.stelling.length < recent) per.stelling.push(l.punten >= 1 ? 1 : 0)
    else if (v === 'essay' && per.essay.length < recent) per.essay.push(Math.max(0, Math.min(1, l.punten)))
  }
  const gem = (x: number[]) => (x.length ? x.reduce((s, y) => s + y, 0) / x.length : null)
  return { invul: gem(per.invul), stelling: gem(per.stelling), essay: gem(per.essay), n: { invul: per.invul.length, stelling: per.stelling.length, essay: per.essay.length } }
}

/**
 * Voorspelde score op 20 (schatting): 6 × invul + 8 × essay + 6 × stelling uit de recente prestaties; ontbreekt een vorm,
 * dan null. De laatste (hoogstens 3) proefexamens wegen voor de helft mee.
 */
export function voorspelling(logs: readonly LogRec[], examens: readonly { ts: number; score: number }[] = []) {
  const p = prestatie(logs)
  const uitLogs = p.invul === null || p.stelling === null || p.essay === null ? null : 6 * p.invul + 8 * p.essay + 6 * p.stelling
  const laatste = [...examens].sort((a, b) => b.ts - a.ts).slice(0, 3)
  const uitExamens = laatste.length ? laatste.reduce((s, e) => s + e.score, 0) / laatste.length : null
  const waarde = uitLogs !== null && uitExamens !== null ? (uitLogs + uitExamens) / 2 : (uitLogs ?? uitExamens)
  const weinig = p.n.invul < 10 || p.n.stelling < 10 || p.n.essay < 2
  return { waarde: waarde === null ? null : Math.round(waarde * 10) / 10, uitLogs, uitExamens, prestatie: p, weinig }
}
