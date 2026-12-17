// Rapport Ontleedkunde THK: zuivere aggregaties over logs, kaarten en proefexamens (getest in rapport.test.ts).
// "lab:<gekozen>@<juist>" in LogRec.gegeven (gelogd door het proefexamen) voedt de verwarringsparen.
import type { ExamRec, LogRec } from '../../lib/db'

export type Cel = { n: number; punten: number }
export const pct = (c?: Cel) => (c && c.n ? Math.round((100 * Math.max(0, c.punten)) / c.n) : null)
export const REGIO_KOLOMMEN = ['hoofdhals', 'lichaam'] as const

/** logs van dit vak */
export const telbaar = (logs: readonly LogRec[]) => logs.filter((l) => l.kaartId.startsWith('ok:'))

/** relatiesoort (log.soort) × regio (log.prof): gemiddelde punten per cel; soorten met de meeste antwoorden eerst */
export function soortRegio(logs: readonly LogRec[]) {
  const m = new Map<string, Cel>()
  const per = new Map<string, number>()
  for (const l of telbaar(logs)) {
    const k = `${l.soort}|${l.prof}`
    const c = m.get(k) ?? { n: 0, punten: 0 }
    c.n++
    c.punten += l.punten
    m.set(k, c)
    per.set(l.soort, (per.get(l.soort) ?? 0) + 1)
  }
  const soorten = [...per.entries()].sort((a, b) => b[1] - a[1]).map(([s]) => s)
  return { soorten, cel: (soort: string, regio: string) => m.get(`${soort}|${regio}`) }
}

/** "Dit vergeet je steeds": kaarten met minstens 2 foute antwoorden of minstens 2 lapses in FSRS, ergste eerst. */
export function vergeetLijst(logs: readonly LogRec[], kaarten: readonly { id: string; lapses: number }[], max = 30) {
  const fout = new Map<string, number>()
  for (const l of telbaar(logs)) if (l.punten < 1) fout.set(l.kaartId, (fout.get(l.kaartId) ?? 0) + 1)
  const lapses = new Map(kaarten.filter((k) => k.id.startsWith('ok:')).map((k) => [k.id, k.lapses]))
  const ids = new Set([...fout.keys(), ...lapses.keys()])
  return [...ids]
    .map((id) => ({ id, fouten: fout.get(id) ?? 0, lapses: lapses.get(id) ?? 0 }))
    .filter((x) => x.fouten >= 2 || x.lapses >= 2)
    .sort((a, b) => b.fouten + b.lapses - (a.fouten + a.lapses))
    .slice(0, max)
}

/** verwarringen: (gekozen, juist)-paren uit lab:-logs, ongeordend samengeteld (A↔B), meest frequent eerst */
export function verwarringen(logs: readonly LogRec[]) {
  const m = new Map<string, { a: string; b: string; n: number }>()
  for (const l of telbaar(logs)) {
    const g = l.gegeven?.match(/^lab:(.+)@(.+)$/)
    if (!g || g[1] === g[2] || g[1] === 'J' || g[1] === 'F') continue
    const [a, b] = [g[1], g[2]].sort()
    const k = `${a}@${b}`
    const e = m.get(k) ?? { a, b, n: 0 }
    e.n++
    m.set(k, e)
  }
  return [...m.values()].sort((x, y) => y.n - x.n)
}

/** proefexamens van dit vak, oudste eerst */
export const examensVan = (examens: readonly ExamRec[]) =>
  examens.filter((e) => (e.config as { vak?: string } | null)?.vak === 'ontleedkunde-thk').sort((a, b) => a.ts - b.ts)

/**
 * Voorspelde score op 20 (SCHATTING): gemiddelde van de laatste 3 proefexamens; zonder proefexamen het gemiddelde
 * van de laatste 300 antwoorden in oefenen en sessie (minstens 30 nodig).
 */
export function voorspelling(examens: readonly ExamRec[], logs: readonly LogRec[]): { op20: number; basis: 'examens' | 'oefenen'; n: number } | null {
  const ex = examensVan(examens).slice(-3)
  if (ex.length) return { op20: Math.round((10 * ex.reduce((a, e) => a + e.score, 0)) / ex.length) / 10, basis: 'examens', n: ex.length }
  const l = telbaar(logs).sort((a, b) => a.ts - b.ts).slice(-300)
  if (l.length < 30) return null
  const gem = l.reduce((a, x) => a + Math.max(0, x.punten), 0) / l.length
  return { op20: Math.round(200 * gem) / 10, basis: 'oefenen', n: l.length }
}
