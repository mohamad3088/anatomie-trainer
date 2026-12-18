// De dagelijkse sessie (zoals epidemiologie): FSRS plant per concept; per concept dat aan de beurt is komen er tot
// 2 vragen (eerst de minst geziene, liefst één uit de bank en één generator). Deel C doet niet mee; twijfel optioneel.
import { State } from 'ts-fsrs'
import type { KaartRec } from '../../lib/db'
import { shuffle, type Rng } from '../../lib/questions'
import { VRAAG_BY_KAART, conceptKaart, isOudC, zeker } from './bank'
import { CONCEPTEN } from './kaarten'
import { OEFEN_GEWICHT } from './examen'

export const PER_CONCEPT = 2
export type PlanItem = { concept: string; id: string }
export type Plan = { due: string[]; nieuw: string[]; zwak: string[]; volgorde: PlanItem[] }

/** Mag een kaart in sessie of oefenen? */
export const magOefenen = (id: string, metTwijfel: boolean) => {
  const v = VRAAG_BY_KAART.get(id)
  if (!v) return id.startsWith('mp:gen:')
  return !isOudC(v) && (metTwijfel || zeker(v))
}

export function planMpv(p: { kaarten: Map<string, KaartRec>; gezien: (id: string) => number; now: Date; nieuwPerDag: number; maxPerSessie: number; hoofdstukken: string[] | null; metTwijfel: boolean; rng?: Rng }): Plan {
  const rng = p.rng ?? Math.random
  const concepten = [...CONCEPTEN.values()].filter((c) => (!p.hoofdstukken || p.hoofdstukken.includes(`MP${c.hoofdstuk}`)) && c.ids.some((id) => magOefenen(id, p.metTwijfel))).map((c) => c.tag)
  const rec = (c: string) => p.kaarten.get(conceptKaart(c))
  const grens = p.now.getTime() + 20 * 60 * 1000
  const due = concepten
    .filter((c) => { const k = rec(c); return !!k && k.state !== State.New && new Date(k.due).getTime() <= (k.state === State.Review ? p.now.getTime() : grens) })
    .sort((a, b) => new Date(rec(a)!.due).getTime() - new Date(rec(b)!.due).getTime())
  const dag = new Date(p.now)
  dag.setHours(0, 0, 0, 0)
  const vandaag = concepten.filter((c) => (rec(c)?.eersteKeer ?? 0) >= dag.getTime()).length
  // nieuwe concepten: eerst wat het meest op het examen komt (gewicht van de vaardigheid), dan op hoofdstuk
  const nieuw = shuffle(concepten.filter((c) => !rec(c)), rng)
    .sort((a, b) => (OEFEN_GEWICHT[CONCEPTEN.get(b)!.vaardigheid] ?? 1) - (OEFEN_GEWICHT[CONCEPTEN.get(a)!.vaardigheid] ?? 1) || CONCEPTEN.get(a)!.hoofdstuk - CONCEPTEN.get(b)!.hoofdstuk)
    .slice(0, Math.max(0, p.nieuwPerDag - vandaag))
  const zwak = concepten.filter((c) => { const k = rec(c); return !!k && k.lapses >= 2 && !due.includes(c) }).sort((a, b) => rec(b)!.lapses - rec(a)!.lapses).slice(0, 3)
  const gekozen = new Set<string>()
  const perConcept = [...due, ...nieuw, ...zwak].map((concept) => {
    const pool = shuffle(CONCEPTEN.get(concept)!.ids.filter((id) => magOefenen(id, p.metTwijfel)), rng).sort((a, b) => p.gezien(a) / (a.startsWith('mp:gen:') ? 3 : 1) - p.gezien(b) / (b.startsWith('mp:gen:') ? 3 : 1))
    const uit: string[] = []
    for (const streng of [true, false])
      for (const id of pool)
        if (uit.length < PER_CONCEPT && !gekozen.has(id) && !uit.includes(id) && (!streng || !uit.some((x) => x.startsWith('mp:gen:') === id.startsWith('mp:gen:')))) uit.push(id)
    for (const id of uit) gekozen.add(id)
    return uit.map((id) => ({ concept, id }))
  })
  const volgorde: PlanItem[] = []
  for (let r = 0; r < PER_CONCEPT; r++) for (const item of shuffle(perConcept.flatMap((l) => (l[r] ? [l[r]] : [])), rng)) if (volgorde.length < p.maxPerSessie) volgorde.push(item)
  return { due, nieuw, zwak, volgorde }
}
