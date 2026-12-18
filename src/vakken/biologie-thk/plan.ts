// De dagelijkse sessie (zoals spijs/epidemiologie): FSRS plant per concept (`bt:concept:<sectie-id>`), de vraag zelf
// wisselt. Per concept dat aan de beurt is tot 3 vragen van verschillende soort, telkens die je het minst zag.
// Nieuwe concepten: klassiekers eerst, dan wat het meeste vragen heeft. Onvolledige en te controleren vragen doen niet mee.
import { createEmptyCard, State } from 'ts-fsrs'
import type { KaartRec } from '../../lib/db'
import { shuffle, type Rng } from '../../lib/questions'
import { conceptKaartId, metaVan, type Concept } from './meta'
import type { Bron } from './opgaven'

export const PER_CONCEPT = 3
export type PlanItem = { concept: string; bron: Bron }
export type Plan = { due: string[]; nieuw: string[]; zwak: string[]; volgorde: PlanItem[] }

export function nieuweConceptKaart(c: Concept, now: Date): KaartRec {
  return { ...createEmptyCard(now), id: conceptKaartId(c.id), hoofdstuk: c.hoofdstuk, prof: 'concept', type: 'thkbio', soort: 'concept', eersteKeer: now.getTime() }
}

export function planSessie(p: {
  concepten: readonly Concept[]
  kaarten: Map<string, KaartRec>
  gezien: Map<string, number>
  now: Date
  nieuwPerDag: number
  maxPerSessie: number
  hoofdstuk?: string
  rng?: Rng
}): Plan {
  const rng = p.rng ?? Math.random
  const binnen = p.concepten.filter((c) => !p.hoofdstuk || c.hoofdstuk === p.hoofdstuk)
  const info = new Map(binnen.map((c) => [c.id, c]))
  const ids = [...info.keys()]
  const rec = (c: string) => p.kaarten.get(conceptKaartId(c))
  const grens = p.now.getTime() + 20 * 60 * 1000
  const due = ids
    .filter((c) => { const k = rec(c); return !!k && k.state !== State.New && new Date(k.due).getTime() <= (k.state === State.Review ? p.now.getTime() : grens) })
    .sort((a, b) => new Date(rec(a)!.due).getTime() - new Date(rec(b)!.due).getTime())
  const dag = new Date(p.now)
  dag.setHours(0, 0, 0, 0)
  const vandaagGestart = [...p.kaarten.values()].filter((k) => k.id.startsWith('bt:concept:') && k.eersteKeer >= dag.getTime()).length
  const nieuw = shuffle(ids.filter((c) => !rec(c)), rng)
    .sort((a, b) => Number(info.get(b)!.klassieker) - Number(info.get(a)!.klassieker) || info.get(b)!.bronnen.length - info.get(a)!.bronnen.length)
    .slice(0, Math.max(0, p.nieuwPerDag - vandaagGestart))
  const zwak = ids
    .filter((c) => { const k = rec(c); return !!k && k.lapses >= 2 && !due.includes(c) })
    .sort((a, b) => rec(b)!.lapses - rec(a)!.lapses)
    .slice(0, 3)

  const perConcept = [...due, ...nieuw, ...zwak].map((concept) => {
    const pool = shuffle(info.get(concept)!.bronnen, rng).sort((a, b) => (p.gezien.get(a.id) ?? 0) - (p.gezien.get(b.id) ?? 0))
    const uit: Bron[] = []
    const soort = (b: Bron) => `${b.herkomst}|${metaVan(b)?.soort}`
    for (const streng of [true, false])
      for (const b of pool) if (uit.length < PER_CONCEPT && !uit.includes(b) && (!streng || !uit.some((x) => soort(x) === soort(b)))) uit.push(b)
    return uit.map((bron) => ({ concept, bron }))
  })
  // om de beurt een vraag per concept: hetzelfde concept komt niet na elkaar
  const volgorde: PlanItem[] = []
  for (let ronde = 0; ronde < PER_CONCEPT; ronde++)
    for (const item of shuffle(perConcept.flatMap((l) => (l[ronde] ? [l[ronde]] : [])), rng)) if (volgorde.length < p.maxPerSessie) volgorde.push(item)
  return { due, nieuw, zwak, volgorde }
}
