// Rapport: zuivere aggregaties over de logs van dit vak (getest in rapport.test.ts).
// Betwiste oude vragen tellen nergens mee. "lab:<gekozen>@<juist>" in LogRec.gegeven voedt de verwarringsmatrix.
import type { LogRec } from '../../lib/db'
import { DOCENTEN } from './inhoud'
import type { SpijsSpec } from './kaarten'
import { VAARDIGHEDEN, type Vaardigheid } from './types'

export type Cel = { n: number; punten: number }
const pct = (c?: Cel) => (c && c.n ? Math.round((100 * c.punten) / c.n) : null)
export { pct }

/** logs die meetellen: van dit vak, met een kaart die niet betwist is en niet meer nagekeken moet worden */
export const telbaar = (logs: readonly LogRec[], spec: (id: string) => SpijsSpec | undefined) =>
  logs.filter((l) => l.kaartId.startsWith('sp:') && !spec(l.kaartId)?.betwist && !spec(l.kaartId)?.teControleren)

/** docent × vaardigheid: gemiddelde punten per cel */
export function docentVaardigheid(logs: readonly LogRec[], spec: (id: string) => SpijsSpec | undefined) {
  const m = new Map<string, Cel>()
  for (const l of telbaar(logs, spec)) {
    const s = spec(l.kaartId)
    if (!s || !s.vaardigheid) continue
    const k = `${s.docent}|${s.vaardigheid}`
    const c = m.get(k) ?? { n: 0, punten: 0 }
    c.n++; c.punten += l.punten
    m.set(k, c)
  }
  const docenten = DOCENTEN.filter((d) => VAARDIGHEDEN.some((v) => m.has(`${d}|${v}`)))
  return { docenten, vaardigheden: VAARDIGHEDEN, cel: (d: string, v: Vaardigheid) => m.get(`${d}|${v}`) }
}

/** per hoofdstuk (SPn): gemiddelde punten */
export function perHoofdstuk(logs: readonly LogRec[], spec: (id: string) => SpijsSpec | undefined) {
  const m = new Map<string, Cel>()
  for (const l of telbaar(logs, spec)) {
    const c = m.get(l.hoofdstuk) ?? { n: 0, punten: 0 }
    c.n++; c.punten += l.punten
    m.set(l.hoofdstuk, c)
  }
  return m
}

/** verwarringen: (gekozen, juist)-paren uit lab:-logs waarbij gekozen ≠ juist, meest frequent eerst */
export function verwarringen(logs: readonly LogRec[]) {
  const m = new Map<string, { gekozen: string; juist: string; n: number }>()
  for (const l of logs) {
    const g = l.gegeven?.match(/^lab:(.+)@(.+)$/)
    if (!g || g[1] === g[2]) continue
    const k = `${g[1]}@${g[2]}`
    const e = m.get(k) ?? { gekozen: g[1], juist: g[2], n: 0 }
    e.n++
    m.set(k, e)
  }
  return [...m.values()].sort((a, b) => b.n - a.n)
}

/** het laatste antwoord per kaart */
export function laatsteVan(logs: readonly LogRec[]) {
  const m = new Map<string, LogRec>()
  for (const l of logs) if (!m.has(l.kaartId) || m.get(l.kaartId)!.ts < l.ts) m.set(l.kaartId, l)
  return m
}

/**
 * Klassiekers die je nog niet beheerst: een klassiek concept waarvan nog geen enkele vraag geoefend is, of waarvan
 * het laatste antwoord op een van de vragen fout was. Meest terugkerende klassiekers eerst.
 */
export function klassiekersOpen(klassiekers: ReadonlyMap<string, number>, specsPerConcept: (c: string) => readonly SpijsSpec[], logs: readonly LogRec[]) {
  const laatste = laatsteVan(logs)
  const uit: { concept: string; zittingen: number; status: 'nooit' | 'fout' }[] = []
  for (const [c, n] of klassiekers) {
    const specs = specsPerConcept(c).filter((s) => !s.betwist)
    const l = specs.map((s) => laatste.get(s.id)).filter((x): x is LogRec => !!x)
    if (!l.length) uit.push({ concept: c, zittingen: n, status: 'nooit' })
    else if (l.some((x) => x.rating === 1)) uit.push({ concept: c, zittingen: n, status: 'fout' })
  }
  return uit.sort((a, b) => (a.status === b.status ? b.zittingen - a.zittingen : a.status === 'fout' ? -1 : 1))
}

/** vergeetlijst: conceptkaarten die (al lang) vervallen zijn, meest achterstallig eerst */
export function vergeetlijst(kaarten: readonly { id: string; due: Date | number | string }[], nu: number) {
  return kaarten
    .filter((k) => k.id.startsWith('sp:concept:'))
    .map((k) => ({ id: k.id, concept: k.id.slice('sp:concept:'.length), dagen: Math.floor((nu - new Date(k.due).getTime()) / 86_400_000) }))
    .filter((k) => k.dagen >= 0)
    .sort((a, b) => b.dagen - a.dagen)
}
