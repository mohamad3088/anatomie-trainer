// Rapport MFP bloedsomloop (puur): heatmap hoofdstuk × vaardigheid, "dit vergeet je steeds", trainerstatistieken,
// voorspelde score. Oude vragen met `telt: false` (onvolledig of betwist) en te controleren vragen tellen niet mee:
// `info(kaartId)` geeft dan null.
import type { LogRec } from '../../lib/db'
import type { Moeilijkheid, TrainerNaam, Vaardigheid } from './trainers/types'

export const VAARDIGHEDEN: Vaardigheid[] = ['feit', 'redeneren', 'rekenen', 'ecg', 'grafiek', 'anatomie-route']

/** Wat in `gegeven` staat bij een trainerantwoord (log op bl:gen:<naam>). */
export type GenGegeven = {
  /** concept */ c: string
  /** trainer */ t: TrainerNaam
  /** vaardigheid */ v: Vaardigheid
  /** moeilijkheid */ m: Moeilijkheid
  /** sectie */ s: string
  /** benoemde fouten (leeg als juist of als de fout geen naam had) */ f: string[]
  /** gekozen antwoord (tekst), als bekend */ g?: string
  /** juist antwoord (tekst), als bekend */ j?: string
  /** gegeven getal, als bekend */ x?: number
  /** juist getal, als bekend */ y?: number
}
export function leesGegeven(s: string | undefined): GenGegeven | null {
  if (!s || s[0] !== '{') return null
  try {
    const g = JSON.parse(s) as GenGegeven
    return typeof g.c === 'string' && typeof g.t === 'string' ? g : null
  } catch {
    return null
  }
}
export const isGenLog = (l: Pick<LogRec, 'kaartId'>) => l.kaartId.startsWith('bl:gen:')

/** Gegevens van een kaart uit de bank of de oude examens; null = telt niet mee. */
export type KaartInfo = { hoofdstuk: string; vaardigheid: Vaardigheid | ''; tekst: string; sectie: string }
export type Info = (kaartId: string) => KaartInfo | null

const juist = (l: LogRec) => l.rating >= 2

export type Cel = { n: number; juist: number }
/** hoofdstuk → vaardigheid → aantal en juist. Oude vragen zonder vaardigheid staan niet in de heatmap. */
export function heatmap(logs: readonly LogRec[], info: Info): Map<string, Map<Vaardigheid, Cel>> {
  const m = new Map<string, Map<Vaardigheid, Cel>>()
  const tel = (h: string, v: Vaardigheid, ok: boolean) => {
    const rij = m.get(h) ?? m.set(h, new Map()).get(h)!
    const c = rij.get(v) ?? rij.set(v, { n: 0, juist: 0 }).get(v)!
    c.n++
    if (ok) c.juist++
  }
  for (const l of logs) {
    if (isGenLog(l)) {
      const g = leesGegeven(l.gegeven)
      if (g && VAARDIGHEDEN.includes(g.v)) tel(l.hoofdstuk, g.v, juist(l))
      continue
    }
    const k = info(l.kaartId)
    if (k?.vaardigheid) tel(k.hoofdstuk, k.vaardigheid, juist(l))
  }
  return m
}

export type Vergeten = { kaartId: string; fout: number; n: number; laatsteFout: number }
/** Kaarten die je minstens twee keer fout had en die je nog niet twee keer na elkaar juist had (trainers per generator). */
export function vergeetLijst(logs: readonly LogRec[], info: Info, max = 15): Vergeten[] {
  const per = new Map<string, LogRec[]>()
  for (const l of logs) {
    if (!isGenLog(l) && !info(l.kaartId)) continue
    per.set(l.kaartId, [...(per.get(l.kaartId) ?? []), l])
  }
  const uit: Vergeten[] = []
  for (const [kaartId, l] of per) {
    const rij = [...l].sort((a, b) => a.ts - b.ts)
    const fout = rij.filter((x) => !juist(x)).length
    const laatste2 = rij.slice(-2)
    if (fout >= 2 && !(laatste2.length === 2 && laatste2.every(juist))) uit.push({ kaartId, fout, n: rij.length, laatsteFout: Math.max(...rij.filter((x) => !juist(x)).map((x) => x.ts)) })
  }
  return uit.sort((a, b) => b.fout - a.fout || b.laatsteFout - a.laatsteFout).slice(0, max)
}

export type TrainerStat = {
  perConcept: { trainer: TrainerNaam; concept: string; n: number; juist: number }[]
  /** hartas: gemiddelde absolute fout in graden (alleen antwoorden waarvan het getal bekend is) */
  hartas: { n: number; gemFout: number } | null
  /** verwarde ritmes: juist → gekozen */
  ritmes: { juist: string; gekozen: string; n: number }[]
  /** benoemde fouten per trainer, meest gemaakt eerst */
  fouten: Partial<Record<TrainerNaam, { fout: string; n: number }[]>>
}

/** Kleinste hoekverschil in graden (−180 en 180 zijn dezelfde richting). */
export const hoekVerschil = (a: number, b: number) => {
  const d = Math.abs(((a - b) % 360) + 360) % 360
  return d > 180 ? 360 - d : d
}

export function trainerStatistiek(logs: readonly LogRec[]): TrainerStat {
  const concept = new Map<string, TrainerStat['perConcept'][number]>()
  const ritmes = new Map<string, TrainerStat['ritmes'][number]>()
  const fouten = new Map<TrainerNaam, Map<string, number>>()
  let asN = 0
  let asSom = 0
  for (const l of logs) {
    if (!isGenLog(l)) continue
    const g = leesGegeven(l.gegeven)
    if (!g) continue
    const k = `${g.t}|${g.c}`
    const c = concept.get(k) ?? concept.set(k, { trainer: g.t, concept: g.c, n: 0, juist: 0 }).get(k)!
    c.n++
    if (juist(l)) c.juist++
    if (g.c === 'hartas' && typeof g.x === 'number' && typeof g.y === 'number') {
      asN++
      asSom += hoekVerschil(g.x, g.y)
    }
    if (g.c === 'ritme' && !juist(l) && g.j && g.g && g.j !== g.g) {
      const rk = `${g.j}|${g.g}`
      const r = ritmes.get(rk) ?? ritmes.set(rk, { juist: g.j, gekozen: g.g, n: 0 }).get(rk)!
      r.n++
    }
    for (const f of g.f) {
      const m = fouten.get(g.t) ?? fouten.set(g.t, new Map()).get(g.t)!
      m.set(f, (m.get(f) ?? 0) + 1)
    }
  }
  return {
    perConcept: [...concept.values()].sort((a, b) => a.juist / a.n - b.juist / b.n || b.n - a.n),
    hartas: asN ? { n: asN, gemFout: Math.round(asSom / asN) } : null,
    ritmes: [...ritmes.values()].sort((a, b) => b.n - a.n),
    fouten: Object.fromEntries([...fouten].map(([t, m]) => [t, [...m].map(([fout, n]) => ({ fout, n })).sort((a, b) => b.n - a.n)])),
  }
}

/**
 * Voorspelde score op 20 (schatting): gemiddelde van de laatste drie proefexamens, aangevuld met het aandeel juist
 * van je laatste 200 tellende antwoorden (giscorrectie +1 / −1/3). Met examens weegt het examen 70 %.
 * null onder 30 antwoorden en zonder examen.
 */
export function voorspelling(examensOp20: number[], logs: readonly LogRec[], info: Info): { op20: number; basis: string } | null {
  const tellend = [...logs].filter((l) => isGenLog(l) || info(l.kaartId)).sort((a, b) => b.ts - a.ts).slice(0, 200)
  const p = tellend.length ? tellend.filter(juist).length / tellend.length : null
  const uitAntw = p === null ? null : Math.max(0, p - (1 - p) / 3) * 20
  const laatste = examensOp20.slice(-3)
  const uitEx = laatste.length ? laatste.reduce((a, b) => a + b, 0) / laatste.length : null
  const rond = (x: number) => Math.round(x * 10) / 10
  if (uitEx !== null && uitAntw !== null && tellend.length >= 30) return { op20: rond(0.7 * uitEx + 0.3 * uitAntw), basis: `${laatste.length} proefexamen${laatste.length === 1 ? '' : 's'} en ${tellend.length} antwoorden` }
  if (uitEx !== null) return { op20: rond(uitEx), basis: `${laatste.length} proefexamen${laatste.length === 1 ? '' : 's'}` }
  if (uitAntw !== null && tellend.length >= 30) return { op20: rond(uitAntw), basis: `${tellend.length} antwoorden (nog geen proefexamen)` }
  return null
}
