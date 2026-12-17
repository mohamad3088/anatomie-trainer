// De dagelijkse sessie. FSRS plant per concept (sp:concept:<fiche-of-sectie>); per concept dat aan de beurt is komen er
// 1–3 vragen van verschillende vaardigheid, telkens die je het minst zag. Betwiste oude vragen doen niet mee.
// Nieuwe concepten: klassiekers eerst, dan wat het vaakst in de bank en de oude examens zit.
import { State } from 'ts-fsrs'
import type { KaartRec } from '../../lib/db'
import { shuffle, type Rng } from '../../lib/questions'
import { conceptKaartId, type SpijsSpec } from './kaarten'

export const PER_CONCEPT = 3

export type PlanItem = { concept: string; spec: SpijsSpec }
export type Plan = { due: string[]; nieuw: string[]; zwak: string[]; volgorde: PlanItem[] }

export function planSpijs(p: {
  concepten: readonly SpijsSpec[]
  pool: ReadonlyMap<string, SpijsSpec[]>
  kaarten: Map<string, KaartRec>
  /** hoe vaak elke vraag al beantwoord is */
  gezien: Map<string, number>
  now: Date
  nieuwPerDag: number
  maxPerSessie: number
  /** hoofdstukcodes (SP1…) of null = alles */
  hoofdstukken: string[] | null
  rng?: Rng
}): Plan {
  const rng = p.rng ?? Math.random
  const binnen = p.concepten.filter((s) => !p.hoofdstukken || p.hoofdstukken.includes(s.hoofdstuk))
  const info = new Map(binnen.map((s) => [s.concept, s]))
  const concepten = [...info.keys()]
  const rec = (c: string) => p.kaarten.get(conceptKaartId(c))
  const grens = p.now.getTime() + 20 * 60 * 1000
  const due = concepten
    .filter((c) => { const k = rec(c); return !!k && k.state !== State.New && k.due.getTime() <= (k.state === State.Review ? p.now.getTime() : grens) })
    .sort((a, b) => rec(a)!.due.getTime() - rec(b)!.due.getTime())
  const dag = new Date(p.now)
  dag.setHours(0, 0, 0, 0)
  const vandaagGestart = concepten.filter((c) => (rec(c)?.eersteKeer ?? 0) >= dag.getTime()).length
  const gewicht = (c: string) => (p.pool.get(c) ?? []).length
  const nieuw = shuffle(concepten.filter((c) => !rec(c)), rng)
    .sort((a, b) => Number(info.get(b)!.klassieker) - Number(info.get(a)!.klassieker) || gewicht(b) - gewicht(a))
    .slice(0, Math.max(0, p.nieuwPerDag - vandaagGestart))
  const zwak = concepten
    .filter((c) => { const k = rec(c); return !!k && k.lapses >= 2 && !due.includes(c) })
    .sort((a, b) => rec(b)!.lapses - rec(a)!.lapses)
    .slice(0, 3)

  const gekozen = new Set<string>()
  const perConcept = [...due, ...nieuw, ...zwak].map((concept) => {
    const pool = shuffle(p.pool.get(concept) ?? [], rng).sort((a, b) => (p.gezien.get(a.id) ?? 0) - (p.gezien.get(b.id) ?? 0))
    const uit: SpijsSpec[] = []
    // eerst verschillende vaardigheden (casus, beeld, getal, NIET …), dan aanvullen
    for (const streng of [true, false])
      for (const s of pool)
        if (uit.length < PER_CONCEPT && !gekozen.has(s.id) && !uit.includes(s) && (!streng || !uit.some((x) => x.vaardigheid === s.vaardigheid))) uit.push(s)
    for (const s of uit) gekozen.add(s.id)
    return uit.map((spec) => ({ concept, spec }))
  })
  // om de beurt een vraag per concept, zodat hetzelfde concept niet na elkaar komt
  const volgorde: PlanItem[] = []
  for (let ronde = 0; ronde < PER_CONCEPT; ronde++) {
    const rij = shuffle(perConcept.flatMap((l) => (l[ronde] ? [l[ronde]] : [])), rng)
    for (const item of rij) if (volgorde.length < p.maxPerSessie) volgorde.push(item)
  }
  return { due, nieuw, zwak, volgorde }
}
