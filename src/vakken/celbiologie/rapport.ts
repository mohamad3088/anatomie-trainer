// Berekeningen voor het rapport: nauwkeurigheid per hoofdstuk × vaardigheid, denkfouten en een verwachte score.
import type { LogRec } from '../../lib/db'
import { MISVATTINGEN } from './misvattingen'
import { VAARDIGHEDEN, type Vaardigheid } from './types'

export type Vak2 = { n: number; juist: number }
export const sleutel = (h: string, v: string) => `${h}|${v}`

export function rooster(logs: LogRec[]): Map<string, Vak2> {
  const m = new Map<string, Vak2>()
  for (const l of logs) {
    const k = sleutel(l.hoofdstuk, l.soort)
    const e = m.get(k) ?? { n: 0, juist: 0 }
    e.n += 1
    e.juist += l.punten >= 0.99 ? 1 : 0
    m.set(k, e)
  }
  return m
}

export function denkfouten(logs: LogRec[], max = 8): { tag: string; label: string; n: number }[] {
  const tel = new Map<string, number>()
  for (const l of logs) if (l.gegeven?.startsWith('mis:')) tel.set(l.gegeven.slice(4), (tel.get(l.gegeven.slice(4)) ?? 0) + 1)
  return [...tel].map(([tag, n]) => ({ tag, label: MISVATTINGEN[tag] ?? tag, n })).sort((a, b) => b.n - a.n).slice(0, max)
}

/**
 * Verwachte score op 20 met giscorrectie als je alles invult: per vak van het rooster de kans op juist,
 * voorzichtig geschat (nog niet geoefend = 25 %, dus gokken), gewogen met het aandeel op het examen.
 */
export function verwachteScore(m: Map<string, Vak2>, hGewicht: Record<string, number>, vGewicht: Record<Vaardigheid, number>) {
  let som = 0
  let totaalGewicht = 0
  const prioriteit: { hoofdstuk: string; vaardigheid: Vaardigheid; winst: number; kans: number; n: number }[] = []
  const vTot = VAARDIGHEDEN.reduce((a, v) => a + vGewicht[v], 0) || 1
  for (const [h, hg] of Object.entries(hGewicht)) {
    for (const v of VAARDIGHEDEN) {
      const w = hg * (vGewicht[v] / vTot)
      if (!w) continue
      const e = m.get(sleutel(h, v)) ?? { n: 0, juist: 0 }
      // twee denkbeeldige pogingen op gokniveau dempen toevalstreffers
      const p = (e.juist + 0.5) / (e.n + 2)
      som += w * (p - (1 - p) / 3)
      totaalGewicht += w
      prioriteit.push({ hoofdstuk: h, vaardigheid: v, winst: w * (1 - p), kans: p, n: e.n })
    }
  }
  return { opTwintig: Math.max(0, Math.round((200 * som) / (totaalGewicht || 1)) / 10), prioriteit: prioriteit.sort((a, b) => b.winst - a.winst) }
}
