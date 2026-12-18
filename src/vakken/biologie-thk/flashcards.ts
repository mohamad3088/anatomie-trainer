// Flashcards van de begrippen met een eigen FSRS-schema: kaart-id = begrip-id (`bt:bg:H<n>:<term>`), nooit hernoemen.
// Planning (puur): eerst wat vervallen is, dan nieuwe kaarten tot `nieuwPerDag` per dag, in de volgorde van de hoofdstukken.
import { createEmptyCard, State } from 'ts-fsrs'
import type { KaartRec } from '../../lib/db'
import { BEGRIPPEN, type Begrip } from './bank'

export const NIEUW_PER_DAG = 15

export function nieuweBegripKaart(b: Begrip, now: Date): KaartRec {
  return { ...createEmptyCard(now), id: b.id, hoofdstuk: b.hoofdstuk, prof: 'begrip', type: 'thkbio', soort: 'feit', eersteKeer: now.getTime() }
}

export function planBegrippen(p: { kaarten: Map<string, KaartRec>; now: Date; nieuwPerDag?: number; hoofdstuk?: string; tand?: boolean }) {
  const lijst = BEGRIPPEN.filter((b) => (!p.hoofdstuk || b.hoofdstuk === p.hoofdstuk) && (!p.tand || b.tand))
  const dag = new Date(p.now)
  dag.setHours(0, 0, 0, 0)
  const vervallen = lijst
    .filter((b) => { const k = p.kaarten.get(b.id); return !!k && k.state !== State.New && k.due.getTime() <= p.now.getTime() })
    .sort((a, b) => p.kaarten.get(a.id)!.due.getTime() - p.kaarten.get(b.id)!.due.getTime())
  const vandaagNieuw = [...p.kaarten.values()].filter((k) => k.id.startsWith('bt:bg:') && k.eersteKeer >= dag.getTime()).length
  const nieuw = lijst.filter((b) => !p.kaarten.has(b.id)).slice(0, Math.max(0, (p.nieuwPerDag ?? NIEUW_PER_DAG) - vandaagNieuw))
  return { vervallen, nieuw, rij: [...vervallen, ...nieuw] }
}
