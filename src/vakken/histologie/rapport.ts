// Cijfers voor het rapport: per hoofdstuk en vaardigheid, kijk- tegenover kennisfouten en een
// voorzichtige scorevoorspelling met giscorrectie.
import type { LogRec } from '../../lib/db'
import { HOOFDSTUKKEN, VAARDIGHEDEN, type Vaardigheid } from './types'

export const sleutel = (h: string, v: string) => `${h}|${v}`

export function rooster(logs: LogRec[]): Map<string, { n: number; juist: number }> {
  const m = new Map<string, { n: number; juist: number }>()
  for (const l of logs) {
    const k = sleutel(l.hoofdstuk, l.soort)
    const e = m.get(k) ?? { n: 0, juist: 0 }
    e.n++
    if (l.punten >= 0.999) e.juist++
    m.set(k, e)
  }
  return m
}

export function kijkOfKennis(logs: LogRec[]) {
  const uit = { kijk: { n: 0, fout: 0 }, kennis: { n: 0, fout: 0 } }
  for (const l of logs) {
    const e = l.soort === 'herkennen' || l.soort === 'structuur' ? uit.kijk : uit.kennis
    e.n++
    if (l.punten < 0.999) e.fout++
  }
  return uit
}

export function verwachteScore(m: Map<string, { n: number; juist: number }>, gewicht: Record<string, number>) {
  const prioriteit: { hoofdstuk: string; vaardigheid: Vaardigheid; kans: number; n: number; winst: number }[] = []
  let som = 0
  let totaal = 0
  for (const nr of HOOFDSTUKKEN) {
    const h = `HS${nr}`
    // vaardigheden die in dit hoofdstuk bestaan: techniek enkel in H1, geen structuren in H1
    const vaardigheden = VAARDIGHEDEN.filter((v) => (nr === 1 ? v === 'techniek' || v === 'volgorde' : v !== 'techniek'))
    const g = (gewicht[h] ?? 1) / vaardigheden.length
    for (const v of vaardigheden) {
      const e = m.get(sleutel(h, v))
      // gokken = 25 %; weinig antwoorden trekken de schatting daarheen
      const kans = ((e?.juist ?? 0) + 0.25 * 3) / ((e?.n ?? 0) + 3)
      som += g * Math.max(0, kans - (1 - kans) / 3)
      totaal += g
      prioriteit.push({ hoofdstuk: h, vaardigheid: v, kans: e ? e.juist / e.n : 0, n: e?.n ?? 0, winst: g * (1 - kans) })
    }
  }
  return { opTwintig: Math.round((som / totaal) * 200) / 10, prioriteit: prioriteit.sort((a, b) => b.winst - a.winst) }
}
