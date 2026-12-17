// Dagelijkse sessie: vervallen kaarten + nieuwe (oude examenvragen en vaak gevraagde eerst), om beurt per onderdeel
// (interleaving over anesthesie, intensieve, heelkunde, semiologie), met trainer-opgaven ertussen.
import type { KaartRec } from '../../lib/db'
import { BOUWSTEEN_BY_ID, ITEM_BY_ID } from './bank'
import { FSRS_IDS, specVan } from './kaarten'
import type { Onderdeel } from './types'

export type PlanInvoer = {
  kaarten: Map<string, KaartRec>
  now: Date
  nieuwPerDag: number
  maxPerSessie: number
  /** al vandaag nieuw gestarte kaarten */
  vandaagNieuw: number
  onderdelen: string[] | null
  metTwijfel: boolean
  /** id's van trainers voor deze sessie */
  trainers: string[]
}
export type Plan = { volgorde: string[]; due: string[]; nieuw: string[]; trainers: string[] }

const twijfel = (id: string) => {
  const [, s, rest] = /^zt:(v|bs):(.+)$/.exec(id) ?? []
  return s === 'v' ? !!ITEM_BY_ID.get(rest)?.teControleren : !!BOUWSTEEN_BY_ID.get(rest)?.hv.teControleren
}
/** Prioriteit van een nieuwe kaart: oude examenvragen en vaak gevraagde onderwerpen eerst. */
const prioriteit = (id: string) => {
  const [, s, rest] = /^zt:(v|bs):(.+)$/.exec(id) ?? []
  if (s === 'v') {
    const x = ITEM_BY_ID.get(rest)!
    return (x.oud ? 10 : 0) + (x.herhaal ?? 0) + (x.jaren.length ? 2 : 0)
  }
  const h = BOUWSTEEN_BY_ID.get(rest)!.hv
  return 3 + (h.herhaal ?? 0)
}

/** Om beurt uit elke groep (zelfde volgorde binnen een groep). */
export function interleave<T>(lijst: T[], groep: (x: T) => string): T[] {
  const per = new Map<string, T[]>()
  for (const x of lijst) per.set(groep(x), [...(per.get(groep(x)) ?? []), x])
  const rijen = [...per.values()]
  const uit: T[] = []
  for (let i = 0; uit.length < lijst.length; i++) for (const r of rijen) if (r[i] !== undefined) uit.push(r[i])
  return uit
}

export function planZorg(p: PlanInvoer): Plan {
  const mag = (id: string) => {
    const s = specVan(id)
    return !!s && (!p.onderdelen || p.onderdelen.includes(s.prof)) && (p.metTwijfel || !twijfel(id))
  }
  const kandidaten = FSRS_IDS.filter(mag)
  const due = kandidaten.filter((id) => p.kaarten.has(id) && new Date(p.kaarten.get(id)!.due).getTime() <= p.now.getTime()).sort((a, b) => new Date(p.kaarten.get(a)!.due).getTime() - new Date(p.kaarten.get(b)!.due).getTime())
  const ruimte = Math.max(0, p.nieuwPerDag - p.vandaagNieuw)
  // stabiele volgorde: prioriteit, dan id (zo verandert de lijst niet bij elk openen)
  const nieuwAlle = kandidaten.filter((id) => !p.kaarten.has(id)).sort((a, b) => prioriteit(b) - prioriteit(a) || a.localeCompare(b))
  const nieuw = interleave(nieuwAlle, (id) => specVan(id)!.prof).slice(0, ruimte)
  const kaarten = interleave([...due.slice(0, p.maxPerSessie), ...nieuw].slice(0, p.maxPerSessie), (id) => specVan(id)!.prof as Onderdeel)
  // trainers verspreid over de sessie
  const volgorde = [...kaarten]
  p.trainers.forEach((t, i) => volgorde.splice(Math.min(volgorde.length, Math.round(((i + 1) * volgorde.length) / (p.trainers.length + 1)) + i), 0, t))
  return { volgorde, due: due.filter((id) => kaarten.includes(id)), nieuw: nieuw.filter((id) => kaarten.includes(id)), trainers: p.trainers }
}
