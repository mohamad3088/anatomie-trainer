// Rapport Morfologie der tanden (/morf/rapport): zuivere aggregaties over de logs van kaarten `mo:*` (rapport.test.ts).
// - per vraagtype: herkennen, regels/uitzonderingen, doorbraak, tekenen, theorie (LogRec.soort, anders afgeleid uit het kaart-id)
// - per tand: uit het kaart-id (mo:herk:t44, mo:stel:t44, mo:door:t44, mo:teken:t44:V), structuurId of de tanden van een vaste vraag
// - verwarringsparen uit `lab:<gekozen>@<juist>` in `gegeven` (f44 = FDI-nummer, t44 = tandtype → "44")
// - herkenningsstap: `stap:<n>` in `gegeven` (herkLabel in gen/herkennen.ts: eerste foute stap, 1–6)
// - examens: db.examens met config.vak = 'morfologie'
import type { ExamRec, LogRec } from '../../lib/db'
import { VRAAGSOORTEN, type VraagSoort } from './opgave'

export type Cel = { n: number; punten: number }
export const pct = (c?: Cel) => (c && c.n ? Math.round((100 * c.punten) / c.n) : null)

export const isMorfLog = (l: LogRec) => l.kaartId.startsWith('mo:')

/** Vraagtype van een log: het veld `soort` als dat een vraagtype is, anders uit het kaart-id. */
export function soortVan(l: Pick<LogRec, 'kaartId' | 'soort'>, vasteSoort?: (kaartId: string) => VraagSoort | undefined): VraagSoort | null {
  if ((VRAAGSOORTEN as readonly string[]).includes(l.soort)) return l.soort as VraagSoort
  const id = l.kaartId
  if (id.startsWith('mo:herk:')) return 'herkennen'
  if (id.startsWith('mo:stel:')) return 'regels'
  if (id.startsWith('mo:door:') || id.startsWith('mo:gen:')) return 'doorbraak'
  if (id.startsWith('mo:teken:') || id.startsWith('mo:open:')) return 'tekenen'
  if (id.startsWith('mo:fdi:')) return 'theorie'
  return vasteSoort?.(id) ?? null
}

/** Tand-id's van een log. */
export function tandenVan(l: Pick<LogRec, 'kaartId' | 'structuurId'>, tandenVanKaart?: (kaartId: string) => readonly string[] | undefined): string[] {
  const m = l.kaartId.match(/^mo:(?:herk|stel|door|teken):(t\d\d)/)
  if (m) return [m[1]]
  if (l.structuurId && /^t\d\d$/.test(l.structuurId)) return [l.structuurId]
  return [...(tandenVanKaart?.(l.kaartId) ?? [])]
}

const tel = (m: Map<string, Cel>, k: string, punten: number) => {
  const c = m.get(k) ?? { n: 0, punten: 0 }
  c.n++
  c.punten += punten
  m.set(k, c)
}

export function perSoort(logs: readonly LogRec[], vasteSoort?: (kaartId: string) => VraagSoort | undefined): Map<VraagSoort, Cel> {
  const m = new Map<string, Cel>()
  for (const l of logs) {
    if (!isMorfLog(l)) continue
    const s = soortVan(l, vasteSoort)
    if (s) tel(m, s, l.punten)
  }
  return m as Map<VraagSoort, Cel>
}

export function perTand(logs: readonly LogRec[], tandenVanKaart?: (kaartId: string) => readonly string[] | undefined): Map<string, Cel> {
  const m = new Map<string, Cel>()
  for (const l of logs) if (isMorfLog(l)) for (const t of tandenVan(l, tandenVanKaart)) tel(m, t, l.punten)
  return m
}

/** "f44", "t44", "44" → "44"; anders het label zelf. */
export const nummerVan = (label: string) => label.match(/^[ft]?(\d\d)$/)?.[1] ?? label

export function leesLab(gegeven?: string): { gekozen: string; juist: string } | null {
  const g = gegeven?.match(/(?:^|;)lab:([^@;]+)@([^;]+)/)
  return g ? { gekozen: nummerVan(g[1]), juist: nummerVan(g[2]) } : null
}

export type Verwarring = { a: string; b: string; n: number; richting: { gekozen: string; juist: string; n: number }[] }

/** Paren die je door elkaar haalt (ongeacht de richting), meest frequent eerst. */
export function verwarringen(logs: readonly LogRec[]): Verwarring[] {
  const m = new Map<string, Verwarring>()
  for (const l of logs) {
    if (!isMorfLog(l)) continue
    const lab = leesLab(l.gegeven)
    if (!lab || lab.gekozen === lab.juist) continue
    const [a, b] = [lab.gekozen, lab.juist].sort()
    const k = `${a}|${b}`
    const v = m.get(k) ?? { a, b, n: 0, richting: [] }
    v.n++
    const r = v.richting.find((x) => x.gekozen === lab.gekozen && x.juist === lab.juist)
    if (r) r.n++
    else v.richting.push({ gekozen: lab.gekozen, juist: lab.juist, n: 1 })
    m.set(k, v)
  }
  return [...m.values()].map((v) => ({ ...v, richting: v.richting.sort((x, y) => y.n - x.n) })).sort((x, y) => y.n - x.n || x.a.localeCompare(y.a))
}

/** Welke herkenningsstap het vaakst fout gaat (`stap:<n>` in gegeven), meest frequent eerst. */
export function fouteStappen(logs: readonly LogRec[]): { stap: number; n: number }[] {
  const m = new Map<number, number>()
  for (const l of logs) {
    if (!isMorfLog(l)) continue
    const s = l.gegeven?.match(/(?:^|;)stap:(\d+)/)
    if (s) m.set(Number(s[1]), (m.get(Number(s[1])) ?? 0) + 1)
  }
  return [...m].map(([stap, n]) => ({ stap, n })).sort((a, b) => b.n - a.n || a.stap - b.stap)
}

export type ExamenConfig = { vak: 'morfologie'; preset: string; minuten: number; perSoort?: { soort: VraagSoort; punten: number; max: number }[] }

/** De proefexamens van dit vak, oudste eerst. */
export function morfExamens(examens: readonly ExamRec[]): ExamRec[] {
  return examens.filter((e) => (e.config as { vak?: string } | null)?.vak === 'morfologie').sort((a, b) => a.ts - b.ts)
}

/** Zwakste tanden: minstens `min` antwoorden, laagste score eerst. */
export function zwaksteTanden(m: Map<string, Cel>, min = 3, aantal = 5) {
  return [...m].filter(([, c]) => c.n >= min).map(([tand, c]) => ({ tand, n: c.n, pct: pct(c)! })).sort((a, b) => a.pct - b.pct || b.n - a.n).slice(0, aantal)
}
