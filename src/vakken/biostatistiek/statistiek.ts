// Cijfers voor de rapportpagina, puur uit de logs (getest zonder databank).
import type { LogRec } from '../../lib/db'
import { isBoomKaart } from './boom'
import type { Concept } from './concepten'
import { GROEPEN, SPEC_BY_ID } from './kaarten'
import { misTekst } from './misvattingen'

export type Telling = { juist: number; n: number }

/** Concepten van een gelogde vraag; onzekere reconstructies tellen nergens mee. */
export function conceptenVanLog(l: LogRec): Concept[] {
  if (isBoomKaart(l.kaartId)) return ['techniekkeuze']
  const s = SPEC_BY_ID.get(l.kaartId)
  return s && !s.onzeker && s.herkomst !== 'concept' ? s.concepten : []
}

export function perConcept(logs: LogRec[]): Map<Concept, Telling> {
  const m = new Map<Concept, Telling>()
  for (const l of logs)
    for (const c of conceptenVanLog(l)) {
      const e = m.get(c) ?? { juist: 0, n: 0 }
      e.n++
      if (l.rating > 1) e.juist++
      m.set(c, e)
    }
  return m
}

/** Vaste vragen die je minstens 2 keer fout had (generatoren veranderen telkens en tellen hier niet). */
export function vergetenVragen(logs: LogRec[], max = 8): { kaartId: string; fouten: number }[] {
  const m = new Map<string, number>()
  for (const l of logs) {
    const s = SPEC_BY_ID.get(l.kaartId)
    if (l.rating === 1 && s && !s.onzeker && (s.herkomst === 'bank' || s.herkomst === 'casus')) m.set(l.kaartId, (m.get(l.kaartId) ?? 0) + 1)
  }
  return [...m].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]).slice(0, max).map(([kaartId, fouten]) => ({ kaartId, fouten }))
}

/** Foute uitspraken waar je intrapte. */
export function misvattingenRapport(logs: LogRec[], max = 8) {
  const m = new Map<string, number>()
  for (const l of logs) if (l.gegeven?.startsWith('mis:')) m.set(l.gegeven.slice(4), (m.get(l.gegeven.slice(4)) ?? 0) + 1)
  return [...m]
    .sort((a, b) => b[1] - a[1])
    .flatMap(([sleutel, n]) => {
      const t = misTekst(sleutel, GROEPEN)
      return t ? [{ ...t, sleutel, n }] : []
    })
    .slice(0, max)
}

/** Hoe vaak elke as van de keuzeboom gemist werd, en op hoeveel situaties. */
export function asFouten(logs: LogRec[]): { pogingen: number; gemist: Record<string, number> } {
  const gemist: Record<string, number> = {}
  let pogingen = 0
  for (const l of logs) {
    if (!isBoomKaart(l.kaartId)) continue
    pogingen++
    if (l.gegeven?.startsWith('as:')) for (const a of l.gegeven.slice(3).split('|')) gemist[a] = (gemist[a] ?? 0) + 1
  }
  return { pogingen, gemist }
}
