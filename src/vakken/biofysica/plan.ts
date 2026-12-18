// De dagelijkse sessie. FSRS plant per concept (bf:concept:<sectie>, zoals spijs en epidemiologie); per concept dat aan
// de beurt is komen er tot 3 vragen van verschillende vaardigheid, telkens die je het minst zag. Onvolledige oude
// vragen doen niet mee; vragen met "Te controleren" komen pas als er niets anders is.
import { State } from 'ts-fsrs'
import type { KaartRec } from '../../lib/db'
import { shuffle, type Rng } from '../../lib/questions'
import type { Item } from './alle'

export const PER_CONCEPT = 3
export type PlanItem = { concept: string; item: string }
export type Plan = { due: string[]; nieuw: string[]; zwak: string[]; volgorde: PlanItem[] }

export function planBiofys(p: {
  pool: ReadonlyMap<string, readonly Item[]>
  kaarten: Map<string, KaartRec>
  /** hoe vaak elk item al beantwoord is */
  gezien: Map<string, number>
  now: Date
  nieuwPerDag: number
  maxPerSessie: number
  /** hoofdstukcodes H0…H6, of null = alles */
  hoofdstukken: string[] | null
  rng?: Rng
}): Plan {
  const rng = p.rng ?? Math.random
  const concepten = [...p.pool.keys()].filter((c) => {
    const h = p.pool.get(c)![0]?.hoofdstuk
    return !!h && h !== 'H0' && (!p.hoofdstukken || p.hoofdstukken.includes(h))
  })
  const rec = (c: string) => p.kaarten.get(c)
  const grens = p.now.getTime() + 20 * 60 * 1000
  const due = concepten
    .filter((c) => { const k = rec(c); return !!k && k.state !== State.New && k.due.getTime() <= (k.state === State.Review ? p.now.getTime() : grens) })
    .sort((a, b) => rec(a)!.due.getTime() - rec(b)!.due.getTime())
  const dag = new Date(p.now)
  dag.setHours(0, 0, 0, 0)
  const vandaagGestart = concepten.filter((c) => (rec(c)?.eersteKeer ?? 0) >= dag.getTime()).length
  const hNr = (c: string) => Number(p.pool.get(c)![0].hoofdstuk.slice(1))
  const nieuw = shuffle(concepten.filter((c) => !rec(c)), rng)
    // eerst de vroegste hoofdstukken (de cursus bouwt op), dan wat het meest vragen heeft
    .sort((a, b) => hNr(a) - hNr(b) || p.pool.get(b)!.length - p.pool.get(a)!.length)
    .slice(0, Math.max(0, p.nieuwPerDag - vandaagGestart))
  const zwak = concepten
    .filter((c) => { const k = rec(c); return !!k && k.lapses >= 2 && !due.includes(c) })
    .sort((a, b) => rec(b)!.lapses - rec(a)!.lapses)
    .slice(0, 3)

  const perConcept = [...due, ...nieuw, ...zwak].map((concept) => {
    const pool = shuffle([...(p.pool.get(concept) ?? [])], rng).sort((a, b) => Number(a.teControleren) - Number(b.teControleren) || (p.gezien.get(a.id) ?? 0) - (p.gezien.get(b.id) ?? 0))
    const uit: Item[] = []
    for (const streng of [true, false])
      for (const s of pool)
        if (uit.length < PER_CONCEPT && !uit.includes(s) && (!streng || !uit.some((x) => x.vaardigheid === s.vaardigheid))) uit.push(s)
    return uit.map((it) => ({ concept, item: it.id }))
  })
  const volgorde: PlanItem[] = []
  for (let ronde = 0; ronde < PER_CONCEPT; ronde++) {
    const rij = shuffle(perConcept.flatMap((l) => (l[ronde] ? [l[ronde]] : [])), rng)
    for (const item of rij) if (volgorde.length < p.maxPerSessie) volgorde.push(item)
  }
  return { due, nieuw, zwak, volgorde }
}
