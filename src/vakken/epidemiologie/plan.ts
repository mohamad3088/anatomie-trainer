// De dagelijkse sessie. FSRS plant per concept; per concept dat aan de beurt is komen er tot 3 vragen van
// verschillende herkomst, telkens die je het minst zag. Onzekere oude vragen en artikelvragen doen niet mee.
import { State } from 'ts-fsrs'
import type { KaartRec } from '../../lib/db'
import { shuffle, type Rng } from '../../lib/questions'
import { CONCEPTEN, type Tag } from './concepten'
import { CONCEPT_SPECS, POOL, conceptGewicht, conceptKaartId, type EpSpec } from './kaarten'

export const PER_CONCEPT = 3

export type PlanItem = { concept: Tag; spec: EpSpec }
export type Plan = { due: Tag[]; nieuw: Tag[]; zwak: Tag[]; volgorde: PlanItem[] }

export const conceptenBinnen = (hoofdstukken: string[] | null) =>
  CONCEPT_SPECS.filter((s) => !hoofdstukken || hoofdstukken.includes(s.hoofdstuk)).map((s) => s.tags[0])

export function planEpi(p: {
  kaarten: Map<string, KaartRec>
  gezien: Map<string, number>
  now: Date
  nieuwPerDag: number
  maxPerSessie: number
  hoofdstukken: string[] | null
  rng?: Rng
}): Plan {
  const rng = p.rng ?? Math.random
  const concepten = conceptenBinnen(p.hoofdstukken)
  const rec = (c: Tag) => p.kaarten.get(conceptKaartId(c))
  const grens = p.now.getTime() + 20 * 60 * 1000
  const due = concepten
    .filter((c) => { const k = rec(c); return !!k && k.state !== State.New && k.due.getTime() <= (k.state === State.Review ? p.now.getTime() : grens) })
    .sort((a, b) => rec(a)!.due.getTime() - rec(b)!.due.getTime())
  const dag = new Date(p.now)
  dag.setHours(0, 0, 0, 0)
  const vandaagGestart = concepten.filter((c) => (rec(c)?.eersteKeer ?? 0) >= dag.getTime()).length
  // nieuwe concepten: eerst de vaardigheden die het meest op het examen komen, dan in de volgorde van de hoofdstukken
  const nieuw = shuffle(concepten.filter((c) => !rec(c)), rng)
    .sort((a, b) => conceptGewicht(b) - conceptGewicht(a) || CONCEPTEN[a].hoofdstuk - CONCEPTEN[b].hoofdstuk)
    .slice(0, Math.max(0, p.nieuwPerDag - vandaagGestart))
  const zwak = concepten
    .filter((c) => { const k = rec(c); return !!k && k.lapses >= 2 && !due.includes(c) })
    .sort((a, b) => rec(b)!.lapses - rec(a)!.lapses)
    .slice(0, 3)

  const gekozen = new Set<string>()
  const perConcept = [...due, ...nieuw, ...zwak].map((concept) => {
    const sleets = (s: EpSpec) => (p.gezien.get(s.id) ?? 0) / (s.herkomst === 'gen' || s.herkomst === 'sj' || s.herkomst === 'st' ? 3 : 1)
    const pool = shuffle(POOL.get(concept)!, rng).sort((a, b) => sleets(a) - sleets(b))
    const uit: EpSpec[] = []
    for (const streng of [true, false])
      for (const s of pool)
        if (uit.length < PER_CONCEPT && !gekozen.has(s.id) && !uit.includes(s) && (!streng || !uit.some((x) => x.herkomst === s.herkomst))) uit.push(s)
    for (const s of uit) gekozen.add(s.id)
    return uit.map((spec) => ({ concept, spec }))
  })
  const volgorde: PlanItem[] = []
  for (let ronde = 0; ronde < PER_CONCEPT; ronde++) {
    const rij = shuffle(perConcept.flatMap((l) => (l[ronde] ? [l[ronde]] : [])), rng)
    for (const item of rij) if (volgorde.length < p.maxPerSessie) volgorde.push(item)
  }
  return { due, nieuw, zwak, volgorde }
}
