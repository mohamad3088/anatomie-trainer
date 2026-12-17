// Rapportberekeningen (puur): per onderdeel, per vaardigheid, vergeetlijst en voorspelde score.
import type { ExamRec, LogRec } from '../../lib/db'
import { EXAMEN_PUNTEN } from './types'

export type Stat = { aantal: number; gemiddeld: number }

export function perSleutel(logs: LogRec[], sleutel: (l: LogRec) => string): Map<string, Stat> {
  const m = new Map<string, { aantal: number; som: number }>()
  for (const l of logs) {
    const k = sleutel(l)
    const s = m.get(k) ?? { aantal: 0, som: 0 }
    s.aantal++
    s.som += l.punten
    m.set(k, s)
  }
  return new Map([...m].map(([k, s]) => [k, { aantal: s.aantal, gemiddeld: s.som / s.aantal }]))
}

/** Kaarten die je herhaaldelijk fout had (rating 1), meest vergeten eerst. */
export function vergeetlijst(logs: LogRec[], min = 2, n = 12): { kaartId: string; fout: number; laatst: number }[] {
  const m = new Map<string, { fout: number; laatst: number }>()
  for (const l of logs) {
    if (l.rating !== 1) continue
    const x = m.get(l.kaartId) ?? { fout: 0, laatst: 0 }
    m.set(l.kaartId, { fout: x.fout + 1, laatst: Math.max(x.laatst, l.ts) })
  }
  return [...m].filter(([, x]) => x.fout >= min).sort((a, b) => b[1].fout - a[1].fout || b[1].laatst - a[1].laatst).slice(0, n).map(([kaartId, x]) => ({ kaartId, ...x }))
}

/**
 * Voorspelde score per onderdeel (schatting): het gemiddelde van je laatste 40 antwoorden van dat onderdeel,
 * samen met je laatste examen (als dat er is), keer de punten van het onderdeel op het examen.
 */
export function voorspelling(logs: LogRec[], examens: ExamRec[]): Record<string, { punten: number; max: number; basis: number } | null> {
  const uit: Record<string, { punten: number; max: number; basis: number } | null> = {}
  const laatsteExamen = [...examens].sort((a, b) => b.ts - a.ts).find((e) => Object.keys(e.perHoofdstuk).length > 1)
  for (const { onderdeel: o, punten: max } of EXAMEN_PUNTEN) {
    const recent = logs.filter((l) => l.prof === o).sort((a, b) => b.ts - a.ts).slice(0, 40)
    const ex = laatsteExamen?.perHoofdstuk[o]
    const delen: number[] = []
    if (recent.length >= 5) delen.push(recent.reduce((s, l) => s + l.punten, 0) / recent.length)
    if (ex && ex.max > 0) delen.push(ex.punten / ex.max)
    uit[o] = delen.length ? { punten: Math.round((max * delen.reduce((s, x) => s + x, 0)) / delen.length * 10) / 10, max, basis: recent.length } : null
  }
  return uit
}
