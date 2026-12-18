// Rapportberekeningen (puur, getest in mpv.test.ts): per vaardigheid, per hoofdstuk, verwarringen en vergeetlijst.
// Onzekere en te controleren vragen tellen niet mee (`telMee`).
import type { LogRec } from '../../lib/db'
import { leesLabels } from './score'

export type Stat = { aantal: number; gemiddeld: number }

export function perSleutel(logs: LogRec[], sleutel: (l: LogRec) => string | null): Map<string, Stat> {
  const m = new Map<string, { aantal: number; som: number }>()
  for (const l of logs) {
    const k = sleutel(l)
    if (k === null) continue
    const s = m.get(k) ?? { aantal: 0, som: 0 }
    s.aantal++
    s.som += l.punten ?? 0
    m.set(k, s)
  }
  return new Map([...m].map(([k, s]) => [k, { aantal: s.aantal, gemiddeld: s.som / s.aantal }]))
}

/** Welke begrippen (kader, fase, model, ICF-component, bak) je met welke verwart, meest eerst. */
export function verwarringen(logs: LogRec[], n = 15): { gekozen: string; juist: string; aantal: number }[] {
  const m = new Map<string, { gekozen: string; juist: string; aantal: number }>()
  for (const l of logs)
    for (const p of leesLabels(l.gegeven)) {
      const k = `${p.gekozen}@${p.juist}`
      m.set(k, { ...p, aantal: (m.get(k)?.aantal ?? 0) + 1 })
    }
  return [...m.values()].sort((a, b) => b.aantal - a.aantal).slice(0, n)
}

/** Kaarten die je herhaaldelijk fout had (rating 1), meest vergeten eerst. */
export function vergeetlijst(logs: LogRec[], min = 2, n = 12): { kaartId: string; fout: number }[] {
  const m = new Map<string, number>()
  for (const l of logs) if (l.rating === 1) m.set(l.kaartId, (m.get(l.kaartId) ?? 0) + 1)
  return [...m].filter(([, f]) => f >= min).sort((a, b) => b[1] - a[1]).slice(0, n).map(([kaartId, fout]) => ({ kaartId, fout }))
}
