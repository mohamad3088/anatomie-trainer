// De dagelijkse sessie van chemie (puur, getest in plan.test.ts). FSRS plant per kaart; een kaart is een vaardigheid
// met een pool van varianten, dus een herhaling geeft een nieuwe variant (`volgendeOpgave`).
//   1. herhalen: kaarten die vervallen zijn (vroegst eerst);
//   2. nieuw: oude examenvragen eerst, dan klassiekers, dan de rest, om beurt per hoofdstuk; kaarten met ongeziene
//      varianten voor kaarten waarvan je alles al zag;
//   3. zwak: extra kaarten van je zwakste vaardigheden (laagste gemiddelde kwaliteit in het logboek);
//   4. misvatting: extra kaarten waarin een misvatting zit die je al minstens twee keer koos;
// en dat alles geïnterleaved: twee opeenvolgende vragen delen zo weinig mogelijk hoofdstuk en vaardigheid.
import { State } from 'ts-fsrs'
import type { KaartRec, LogRec } from '../../lib/db'
import { shuffle, type Rng } from '../../lib/questions'
import { kwaliteit, leesGegeven } from './score'
import type { Herkomst, Vaardigheid } from './types'

export type PlanKaart = {
  id: string
  hoofdstuk: string
  vaardigheid: Vaardigheid
  herkomst: Herkomst
  klassieker?: boolean
  /** heeft de kaart nog varianten die je niet zag? (generator: altijd) */
  ongezien: boolean
  /** misvattingen die in de opties van de kaart zitten (vaste kaarten en stellinggroepen) */
  mis?: readonly string[]
}
export type PlanLog = Pick<LogRec, 'kaartId' | 'soort' | 'gegeven' | 'ts'>
export type Reden = 'herhalen' | 'nieuw' | 'zwak' | 'misvatting'
export type PlanItem = { id: string; reden: Reden }
export type ChemPlan = {
  due: string[]
  nieuw: string[]
  zwak: string[]
  misvatting: string[]
  zwakkeVaardigheden: Vaardigheid[]
  topMisvattingen: string[]
  volgorde: PlanItem[]
}

/** Vaardigheden met minstens `min` antwoorden, gesorteerd van zwak naar sterk; alleen wie onder `grens` zit. */
export function zwakkeVaardigheden(logs: readonly PlanLog[], min = 3, grens = 0.75, n = 2): Vaardigheid[] {
  const t = new Map<string, { som: number; n: number }>()
  for (const l of logs) {
    const u = leesGegeven(l.gegeven)
    if (!u) continue
    const e = t.get(l.soort) ?? { som: 0, n: 0 }
    e.som += kwaliteit(u)
    e.n++
    t.set(l.soort, e)
  }
  return [...t.entries()]
    .filter(([, e]) => e.n >= min && e.som / e.n < grens)
    .sort((a, b) => a[1].som / a[1].n - b[1].som / b[1].n)
    .slice(0, n)
    .map(([v]) => v as Vaardigheid)
}

/** Misvattingen die je minstens `min` keer koos (recentste logs tellen evenveel), met de kaarten waar het gebeurde. */
export function terugkerendeMisvattingen(logs: readonly PlanLog[], min = 2): { id: string; aantal: number; kaarten: string[] }[] {
  const t = new Map<string, { aantal: number; kaarten: Set<string> }>()
  for (const l of logs) {
    for (const m of leesGegeven(l.gegeven)?.mis ?? []) {
      const e = t.get(m) ?? { aantal: 0, kaarten: new Set<string>() }
      e.aantal++
      e.kaarten.add(l.kaartId)
      t.set(m, e)
    }
  }
  return [...t.entries()].filter(([, e]) => e.aantal >= min).sort((a, b) => b[1].aantal - a[1].aantal || a[0].localeCompare(b[0])).map(([id, e]) => ({ id, aantal: e.aantal, kaarten: [...e.kaarten] }))
}

/**
 * Interleaven: telkens het eerste item dat hoofdstuk én vaardigheid niet deelt met het vorige; lukt dat niet,
 * dan een andere vaardigheid, dan een ander hoofdstuk, anders gewoon het volgende. De onderlinge prioriteit blijft.
 */
export function interleave<T>(items: readonly T[], info: (x: T) => { hoofdstuk: string; vaardigheid: string }): T[] {
  const rest = [...items]
  const uit: T[] = []
  while (rest.length) {
    const vorig = uit.length ? info(uit[uit.length - 1]) : null
    let i = 0
    if (vorig) {
      const tests = [
        (x: T) => info(x).hoofdstuk !== vorig.hoofdstuk && info(x).vaardigheid !== vorig.vaardigheid,
        (x: T) => info(x).vaardigheid !== vorig.vaardigheid,
        (x: T) => info(x).hoofdstuk !== vorig.hoofdstuk,
      ]
      for (const t of tests) {
        const j = rest.findIndex(t)
        if (j >= 0) {
          i = j
          break
        }
      }
    }
    uit.push(rest.splice(i, 1)[0])
  }
  return uit
}

/** Om beurt uit elke groep (de volgorde binnen een groep blijft). */
function rondgang<T>(groepen: T[][]): T[] {
  const uit: T[] = []
  for (let r = 0; groepen.some((g) => g.length > r); r++) for (const g of groepen) if (g[r] !== undefined) uit.push(g[r])
  return uit
}

export function planChem(p: {
  kaarten: readonly PlanKaart[]
  recs: ReadonlyMap<string, KaartRec>
  logs: readonly PlanLog[]
  now: Date
  nieuwPerDag: number
  maxPerSessie: number
  extraZwak: number
  /** CH-codes of null = alles */
  hoofdstukken: readonly string[] | null
  rng?: Rng
}): ChemPlan {
  const rng = p.rng ?? Math.random
  const binnen = p.kaarten.filter((k) => !p.hoofdstukken || p.hoofdstukken.includes(k.hoofdstuk))
  const info = new Map(binnen.map((k) => [k.id, k]))
  const rec = (id: string) => p.recs.get(id)
  const grens = p.now.getTime() + 20 * 60 * 1000

  // 1. herhalen
  const due = binnen
    .filter((k) => { const r = rec(k.id); return !!r && r.state !== State.New && r.due.getTime() <= (r.state === State.Review ? p.now.getTime() : grens) })
    .sort((a, b) => rec(a.id)!.due.getTime() - rec(b.id)!.due.getTime())
    .map((k) => k.id)

  // 2. nieuw: per hoofdstuk een rij (oud examen, klassieker, ongezien eerst), dan om beurt per hoofdstuk
  const dag = new Date(p.now)
  dag.setHours(0, 0, 0, 0)
  const vandaagGestart = binnen.filter((k) => (rec(k.id)?.eersteKeer ?? 0) >= dag.getTime()).length
  const prio = (k: PlanKaart) => (k.herkomst === 'ex' ? 0 : k.klassieker ? 1 : 2) + (k.ongezien ? 0 : 3)
  const perHoofdstuk = new Map<string, PlanKaart[]>()
  for (const k of shuffle(binnen.filter((x) => !rec(x.id)), rng)) perHoofdstuk.set(k.hoofdstuk, [...(perHoofdstuk.get(k.hoofdstuk) ?? []), k])
  const rijen = shuffle([...perHoofdstuk.values()], rng).map((r) => [...r].sort((a, b) => prio(a) - prio(b)))
  const nieuw = rondgang(rijen).slice(0, Math.max(0, p.nieuwPerDag - vandaagGestart)).map((k) => k.id)

  const gekozen = new Set([...due, ...nieuw])
  const extra = (lijst: PlanKaart[], n: number) => {
    const uit: string[] = []
    // ongeziene varianten eerst, generatoren (onbeperkt veel varianten) voor vaste kaarten
    for (const k of shuffle(lijst, rng).sort((a, b) => Number(b.ongezien) - Number(a.ongezien) || Number(b.herkomst === 'gen') - Number(a.herkomst === 'gen'))) {
      if (uit.length >= n) break
      if (gekozen.has(k.id)) continue
      gekozen.add(k.id)
      uit.push(k.id)
    }
    return uit
  }

  // 3. zwakke vaardigheden
  const zwakkeV = zwakkeVaardigheden(p.logs)
  const perV = Math.ceil(p.extraZwak / Math.max(1, zwakkeV.length))
  const zwak = zwakkeV.flatMap((v) => extra(binnen.filter((k) => k.vaardigheid === v), perV)).slice(0, p.extraZwak)

  // 4. terugkerende misvattingen: kaarten die de misvatting bevatten, of waar je ze koos
  const top = terugkerendeMisvattingen(p.logs).slice(0, 3)
  const misvatting = top.flatMap((m) => extra(binnen.filter((k) => k.mis?.includes(m.id) || m.kaarten.includes(k.id)), 2)).slice(0, Math.max(0, Math.ceil(p.extraZwak / 2)))

  // samen, binnen het maximum (herhalen gaat voor), en geïnterleaved
  const alles: PlanItem[] = [
    ...due.map((id) => ({ id, reden: 'herhalen' as const })),
    ...nieuw.map((id) => ({ id, reden: 'nieuw' as const })),
    ...zwak.map((id) => ({ id, reden: 'zwak' as const })),
    ...misvatting.map((id) => ({ id, reden: 'misvatting' as const })),
  ].slice(0, p.maxPerSessie)
  const volgorde = interleave(alles, (x) => info.get(x.id)!)
  return { due, nieuw, zwak, misvatting, zwakkeVaardigheden: zwakkeV, topMisvattingen: top.map((m) => m.id), volgorde }
}
