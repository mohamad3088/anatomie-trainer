// De dagelijkse sessie. FSRS plant per concept (tbs:concept:<tag>); per concept dat aan de beurt is komen er 1–2
// vragen van een verschillende soort, telkens de kaart die je het minst zag. Onzekere oude vragen doen niet mee.
// De volgorde wisselt om beurt per blok (Vandamme, Verbeke, Molenberghs, Verbakel, werkzittingen).
// Met een examendatum stijgt het aantal nieuwe concepten zodat alles een week voor het examen gestart is.
import { State } from 'ts-fsrs'
import type { KaartRec } from '../../lib/db'
import { schud } from './gezien'
import { conceptKaartId, type TbsSpec } from './kaarten'
import { BLOKKEN } from './types'

export const PER_CONCEPT = 2

export type PlanItem = { concept: string; spec: TbsSpec }
export type Plan = { due: string[]; nieuw: string[]; zwak: string[]; volgorde: PlanItem[]; nieuwVandaag: number }

/** Nieuwe concepten vandaag: het ingestelde aantal, of meer als het examen anders te vroeg komt (klaar 7 dagen vooraf). */
export function nieuwVandaag(nieuwPerDag: number, nogNieuw: number, dagen: number | null): number {
  if (dagen === null || nogNieuw <= 0) return nieuwPerDag
  const tempo = Math.ceil(nogNieuw / Math.max(1, dagen - 7))
  return Math.max(nieuwPerDag, tempo)
}

/** Om beurt een item per blok, in de vaste volgorde van de blokken. */
export function omBeurtPerBlok<T extends { spec: { blok: string } }>(items: T[]): T[] {
  const per = new Map<string, T[]>()
  for (const x of items) per.set(x.spec.blok, [...(per.get(x.spec.blok) ?? []), x])
  const rijen = BLOKKEN.map((b) => per.get(b) ?? []).filter((r) => r.length)
  const uit: T[] = []
  for (let i = 0; uit.length < items.length; i++) for (const r of rijen) if (r[i]) uit.push(r[i])
  return uit
}

export function planThkBiostat(p: {
  concepten: readonly TbsSpec[]
  pool: ReadonlyMap<string, TbsSpec[]>
  kaarten: Map<string, KaartRec>
  /** hoe vaak elke kaart al beantwoord is */
  gezien: Map<string, number>
  now: Date
  nieuwPerDag: number
  maxPerSessie: number
  /** dagen tot het examen (null = geen datum) */
  dagen: number | null
  /** blokken in de sessie (null = alle) */
  blokken?: string[] | null
  rng?: () => number
}): Plan {
  const rng = p.rng ?? Math.random
  const binnen = p.concepten.filter((s) => !p.blokken || p.blokken.includes(s.blok))
  const info = new Map(binnen.map((s) => [s.concepten[0], s]))
  const concepten = [...info.keys()]
  const rec = (c: string) => p.kaarten.get(conceptKaartId(c))
  const grens = p.now.getTime() + 20 * 60 * 1000
  const due = concepten
    .filter((c) => {
      const k = rec(c)
      return !!k && k.state !== State.New && k.due.getTime() <= (k.state === State.Review ? p.now.getTime() : grens)
    })
    .sort((a, b) => rec(a)!.due.getTime() - rec(b)!.due.getTime())
  const dag = new Date(p.now)
  dag.setHours(0, 0, 0, 0)
  const vandaagGestart = concepten.filter((c) => (rec(c)?.eersteKeer ?? 0) >= dag.getTime()).length
  const nooit = concepten.filter((c) => !rec(c))
  const aantalNieuw = nieuwVandaag(p.nieuwPerDag, nooit.length + vandaagGestart, p.dagen)
  // nieuwe concepten: klassiekers eerst, dan in de volgorde van de hoofdstukken (met wat toeval binnen een hoofdstuk)
  const nieuw = schud(nooit, rng)
    .sort((a, b) => Number(info.get(b)!.klassieker) - Number(info.get(a)!.klassieker) || info.get(a)!.nr - info.get(b)!.nr)
    .slice(0, Math.max(0, aantalNieuw - vandaagGestart))
  const zwak = concepten
    .filter((c) => {
      const k = rec(c)
      return !!k && k.lapses >= 2 && !due.includes(c)
    })
    .sort((a, b) => rec(b)!.lapses - rec(a)!.lapses)
    .slice(0, 3)

  const gekozen = new Set<string>()
  const perConcept = [...due, ...nieuw, ...zwak].map((concept) => {
    const kandidaten = schud(p.pool.get(concept) ?? [], rng).sort((a, b) => (p.gezien.get(a.id) ?? 0) - (p.gezien.get(b.id) ?? 0))
    const uit: TbsSpec[] = []
    for (const streng of [true, false])
      for (const s of kandidaten)
        if (uit.length < PER_CONCEPT && !gekozen.has(s.id) && !uit.includes(s) && (!streng || !uit.some((x) => x.herkomst === s.herkomst))) uit.push(s)
    for (const s of uit) gekozen.add(s.id)
    return uit.map((spec) => ({ concept, spec }))
  })
  // eerst één vraag per concept (om beurt per blok), dan de tweede ronde
  const volgorde: PlanItem[] = []
  for (let ronde = 0; ronde < PER_CONCEPT; ronde++) {
    const rij = omBeurtPerBlok(schud(perConcept.flatMap((l) => (l[ronde] ? [l[ronde]] : [])), rng))
    for (const item of rij) if (volgorde.length < p.maxPerSessie) volgorde.push(item)
  }
  return { due, nieuw, zwak, volgorde, nieuwVandaag: aantalNieuw }
}

/**
 * Een oefenreeks van `n` kaarten uit `pool`: eerst kaarten die nog ongeziene varianten hebben, daarbinnen de kaart
 * die het minst getoond werd (toeval bij gelijkstand). Is `n` groter dan de pool, dan komen kaarten terug (met een
 * andere variant, zie gezien.ts). Nooit twee keer dezelfde kaart na elkaar als het anders kan.
 */
export function trekLijst<T extends { id: string; varianten: number }>(pool: readonly T[], n: number, keren: (id: string) => number, rng: () => number = Math.random): T[] {
  const tel = new Map(pool.map((s) => [s.id, keren(s.id)]))
  const toeval = new Map(pool.map((s) => [s.id, rng()]))
  const uit: T[] = []
  for (let k = 0; k < n && pool.length; k++) {
    let beste: T | null = null
    let sleutel: [number, number, number] | null = null
    for (const s of pool) {
      if (pool.length > 1 && uit.at(-1)?.id === s.id) continue
      const t = tel.get(s.id)!
      const kandidaat: [number, number, number] = [t < s.varianten ? 0 : 1, t, toeval.get(s.id)!]
      if (!sleutel || kandidaat[0] < sleutel[0] || (kandidaat[0] === sleutel[0] && (kandidaat[1] < sleutel[1] || (kandidaat[1] === sleutel[1] && kandidaat[2] < sleutel[2])))) {
        beste = s
        sleutel = kandidaat
      }
    }
    uit.push(beste!)
    tel.set(beste!.id, tel.get(beste!.id)! + 1)
    toeval.set(beste!.id, rng())
  }
  return uit
}
