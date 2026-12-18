// Rapport: zuivere aggregaties over de logs van dit vak (getest in rapport.test.ts).
// Tellen mee: antwoorden op opgaven met een bron die meetelt (niet onvolledig, niet te controleren); de begrippen-
// flashcards (`bt:bg:`) en conceptkaarten zijn zelfbeoordeling en tellen niet. `gegeven` = lab:<gekozen>@<juist>.
import type { LogRec } from '../../lib/db'
import type { OudSoort } from './bank'
import { HOOFDSTUK_20, type Puntentelling, STANDAARD_PUNTEN } from './examen'
import type { Bron } from './opgaven'

export type Cel = { n: number; punten: number }
export const pct = (c?: Cel) => (c && c.n ? Math.round((100 * c.punten) / c.n) : null)
export const SOORTEN: OudSoort[] = ['feit', 'gevolg', 'beeld', 'stelling', 'experiment', 'rekenen', 'volgorde']

export const telbaar = (logs: readonly LogRec[], bron: (id: string) => Bron | undefined) =>
  logs.filter((l) => { const b = bron(l.kaartId); return !!b && b.telMee && !b.teControleren })

/** hoofdstuk × soort */
export function heatmap(logs: readonly LogRec[]) {
  const m = new Map<string, Cel>()
  const tel = (k: string, p: number) => { const c = m.get(k) ?? { n: 0, punten: 0 }; c.n++; c.punten += p; m.set(k, c) }
  for (const l of logs) { tel(`${l.hoofdstuk}|${l.soort}`, l.punten); tel(`${l.hoofdstuk}|*`, l.punten); tel(`*|${l.soort}`, l.punten) }
  return (h: string, s: string) => m.get(`${h}|${s}`)
}

/** losse letters of labels zonder betekenis ("a", "Lijn 2", "Spoor B"; oude logs van vóór `betekenis`) */
const LABEL = /^(?:[a-h]|(?:Lijn|Curve|Grafiek|Spoor) \S{1,2})$/

/** verwarringen: (gekozen, juist)-paren met gekozen ≠ juist, meest frequent eerst (oude logs met alleen een letter tellen niet) */
export function verwarringen(logs: readonly LogRec[]) {
  const m = new Map<string, { gekozen: string; juist: string; n: number }>()
  for (const l of logs) {
    const g = l.gegeven?.match(/^lab:(.+)@(.+)$/s)
    if (!g || g[1] === g[2] || LABEL.test(g[1]) || LABEL.test(g[2])) continue
    const k = `${g[1]}@${g[2]}`
    const e = m.get(k) ?? { gekozen: g[1], juist: g[2], n: 0 }
    e.n++
    m.set(k, e)
  }
  return [...m.values()].sort((a, b) => b.n - a.n)
}

/** vergeetlijst: conceptkaarten die vervallen zijn, meest achterstallig eerst */
export function vergeetlijst(kaarten: readonly { id: string; due: Date | number | string }[], nu: number) {
  return kaarten
    .filter((k) => k.id.startsWith('bt:concept:'))
    .map((k) => ({ concept: k.id.slice('bt:concept:'.length), dagen: Math.floor((nu - new Date(k.due).getTime()) / 86_400_000) }))
    .filter((k) => k.dagen >= 0)
    .sort((a, b) => b.dagen - a.dagen)
}

/**
 * Voorspelde score op 20 voor het proefexamen (20 vragen, verdeling per hoofdstuk van §7): per hoofdstuk de fractie
 * juist van de laatste 30 antwoorden (minder dan 5 → het gemiddelde over alles), verwachting per vraag = p·juist +
 * (1−p)·fout (alles ingevuld). null zolang er minder dan 30 antwoorden zijn.
 */
export function voorspel(logs: readonly LogRec[], p: Puntentelling = STANDAARD_PUNTEN): { op20: number; zonderStraf: number } | null {
  if (logs.length < 30) return null
  const recent = [...logs].sort((a, b) => b.ts - a.ts)
  const alles = recent.slice(0, 200).reduce((s, l) => s + l.punten, 0) / Math.min(200, recent.length)
  let som = 0, somZonder = 0, n = 0
  for (const [h, aantal] of Object.entries(HOOFDSTUK_20)) {
    const eigen = recent.filter((l) => l.hoofdstuk === h).slice(0, 30)
    const q = eigen.length >= 5 ? eigen.reduce((s, l) => s + l.punten, 0) / eigen.length : alles
    som += aantal * (q * p.juist + (1 - q) * p.fout)
    somZonder += aantal * q
    n += aantal
  }
  const r = (x: number) => Math.round(Math.max(0, (20 * x) / (n * p.juist)) * 10) / 10
  return { op20: r(som), zonderStraf: r(somZonder) }
}
