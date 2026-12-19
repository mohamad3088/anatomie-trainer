// De dagelijkse sessie van MFP bloedsomloop (puur: geen databank, geen React).
// - Vragenbank en oude examens: FSRS per vraag (kaart-id `bl:<bank-id>`), ook oude vragen met `telt: false` (oefenen mag).
// - Trainers: FSRS per concept (kaart-id `bl:concept:<trainer>:<concept>`, concept uit `Generator.concept`); elke keer een
//   nieuwe variant van de minst geziene generator van dat concept (log op `bl:gen:<naam>`).
// - Nieuwe kaarten: klassiekers eerst, dan om beurt over de vier delen (gewogen zoals het examen).
// - Interleaving: nooit twee keer na elkaar hetzelfde deel als het anders kan.
import { State } from 'ts-fsrs'
import type { KaartRec } from '../../lib/db'
import { shuffle, type Rng } from '../../lib/questions'
import type { Generator, Moeilijkheid, TrainerNaam } from './trainers/types'

export const DELEN = ['Fysiologie', 'Biofysica', 'Morfologie', 'Bloed en hemostase'] as const
/** Gewicht van een deel bij nieuwe kaarten (examen 2022–2026; biofysica = open rekenvraag). */
export const DEEL_GEWICHT: Record<string, number> = { Fysiologie: 0.55, Biofysica: 0.1, Morfologie: 0.18, 'Bloed en hemostase': 0.17 }

/** Een kaart uit de bank of de oude examens zoals de planner ze ziet (een deel van BloedSpec). */
export type PlanKaart = { id: string; hoofdstuk: string; deel: string; vorm: string; klassieker: boolean; teControleren: boolean; herkomst: 'bank' | 'oud' }

export type TrainerConcept = {
  /** kaart-id van het concept (nooit hernoemen) */
  id: string
  trainer: TrainerNaam
  concept: string
  /** namen van de generatoren met dit concept */
  generatoren: string[]
  titel: string
  sectie: string
  deel: string
}

export const conceptKaartId = (trainer: string, concept: string) => `bl:concept:${trainer}:${concept}`
export const isConceptKaart = (id: string) => id.startsWith('bl:concept:')

/** Alle trainerconcepten uit de generatoren. `deelVan(sectie)` geeft het deel (Fysiologie …). */
export function trainerConcepten(gens: readonly Generator[], deelVanSectie: (sectie: string) => string): TrainerConcept[] {
  const m = new Map<string, TrainerConcept>()
  for (const g of gens) {
    const id = conceptKaartId(g.trainer, g.concept)
    const c = m.get(id)
    if (c) c.generatoren.push(g.naam)
    else m.set(id, { id, trainer: g.trainer, concept: g.concept, generatoren: [g.naam], titel: g.titel, sectie: g.sectie, deel: deelVanSectie(g.sectie) })
  }
  // titel: bij één generator diens titel, anders het concept in woorden
  for (const c of m.values()) if (c.generatoren.length > 1) c.titel = c.concept.charAt(0).toUpperCase() + c.concept.slice(1).replace(/-/g, ' ')
  return [...m.values()]
}

export type Reden = 'herhaling' | 'nieuw' | 'zwak'
export type SessieItem =
  | { soort: 'kaart'; id: string; deel: string; vorm: string; reden: Reden }
  | { soort: 'trainer'; id: string; concept: string; trainer: TrainerNaam; generator: string; moeilijkheid: Moeilijkheid; deel: string; reden: Reden }

export type BloedPlan = { items: SessieItem[]; herhalen: number; nieuw: number; zwak: number; trainers: number; minuten: number }

/** Geschatte minuten per item: meerkeuze 0,5, flashcard 0,25, open 3, trainer 1 (rekenen 2). */
export function minutenVoor(items: SessieItem[]): number {
  const m = items.reduce((s, it) => s + (it.soort === 'trainer' ? (it.trainer === 'rekenen' ? 2 : 1) : it.vorm === 'open' ? 3 : it.vorm === 'kernfeit' ? 0.25 : 0.5), 0)
  return items.length ? Math.max(1, Math.round(m)) : 0
}

/** Om beurt per deel, gewogen: het deel dat het verst achterstaat op zijn gewicht komt eerst. */
function gewogenRondgang<T>(perDeel: Map<string, T[]>, n: number): T[] {
  const uit: T[] = []
  const genomen = new Map<string, number>()
  while (uit.length < n) {
    const kand = [...perDeel].filter(([, l]) => l.length)
    if (!kand.length) break
    kand.sort(([a], [b]) => (genomen.get(a) ?? 0) / (DEEL_GEWICHT[a] ?? 0.1) - (genomen.get(b) ?? 0) / (DEEL_GEWICHT[b] ?? 0.1))
    const [deel, lijst] = kand[0]
    uit.push(lijst.shift()!)
    genomen.set(deel, (genomen.get(deel) ?? 0) + 1)
  }
  return uit
}

/** Volgorde waarin twee opeenvolgende items zo weinig mogelijk hetzelfde deel hebben (en trainers en vragen wisselen). */
export function interleave(items: SessieItem[], rng: Rng = Math.random): SessieItem[] {
  const groepen = new Map<string, SessieItem[]>()
  for (const it of shuffle(items, rng)) {
    const k = `${it.deel}|${it.soort}`
    groepen.set(k, [...(groepen.get(k) ?? []), it])
  }
  const uit: SessieItem[] = []
  let vorige: SessieItem | null = null
  while ([...groepen.values()].some((l) => l.length)) {
    const kand = [...groepen.values()].filter((l) => l.length).sort((a, b) => b.length - a.length)
    const kies = kand.find((l) => !vorige || (l[0].deel !== vorige.deel && l[0].soort !== vorige.soort)) ?? kand.find((l) => !vorige || l[0].deel !== vorige.deel) ?? kand[0]
    vorige = kies.shift()!
    uit.push(vorige)
  }
  return uit
}

const isDue = (k: KaartRec, now: Date) => k.state !== State.New && k.due.getTime() <= (k.state === State.Review ? now.getTime() : now.getTime() + 20 * 60 * 1000)

/** Moeilijkheid van de volgende variant: nieuw of net vergeten = basis/gemiddeld, stevig gekend = examenniveau. */
export function moeilijkheidVoor(k: KaartRec | undefined): Moeilijkheid {
  if (!k || k.state === State.New) return 1
  if (k.laatsteRating === 1 || k.state !== State.Review) return 2
  return k.stability >= 7 ? 3 : 2
}

export function planBloed(p: {
  kaarten: readonly PlanKaart[]
  concepten: readonly TrainerConcept[]
  recs: Map<string, KaartRec>
  /** hoe vaak elke kaart-id (ook bl:gen:<naam>) al beantwoord is */
  gezien: Map<string, number>
  now: Date
  nieuwPerDag: number
  conceptenPerDag: number
  maxPerSessie: number
  hoofdstukken?: string[] | null
  rng?: Rng
}): BloedPlan {
  const rng = p.rng ?? Math.random
  const dag = new Date(p.now)
  dag.setHours(0, 0, 0, 0)
  const vandaag = (id: string) => (p.recs.get(id)?.eersteKeer ?? 0) >= dag.getTime()
  const kaarten = p.kaarten.filter((k) => !p.hoofdstukken || p.hoofdstukken.includes(k.hoofdstuk))
  const kaartItem = (k: PlanKaart, reden: Reden): SessieItem => ({ soort: 'kaart', id: k.id, deel: k.deel, vorm: k.vorm, reden })

  // vragen: vervallen, nieuw, zwak
  const due = kaarten.filter((k) => { const r = p.recs.get(k.id); return !!r && isDue(r, p.now) }).sort((a, b) => p.recs.get(a.id)!.due.getTime() - p.recs.get(b.id)!.due.getTime())
  const nieuwRest = Math.max(0, p.nieuwPerDag - kaarten.filter((k) => vandaag(k.id)).length)
  // klassiekers eerst, dan de bank (oude vragen zitten ook als klassieker erin), te controleren achteraan; per deel om beurt
  const kandidaten = shuffle(kaarten.filter((k) => !p.recs.has(k.id)), rng).sort((a, b) => Number(b.klassieker) - Number(a.klassieker) || Number(a.teControleren) - Number(b.teControleren))
  const klassiek = kandidaten.filter((k) => k.klassieker && !k.teControleren)
  const rest = kandidaten.filter((k) => !klassiek.includes(k))
  const perDeel = (l: PlanKaart[]) => {
    const m = new Map<string, PlanKaart[]>()
    for (const k of l) m.set(k.deel, [...(m.get(k.deel) ?? []), k])
    return m
  }
  let nieuw = gewogenRondgang(perDeel(klassiek), nieuwRest)
  nieuw = [...nieuw, ...gewogenRondgang(perDeel(rest), nieuwRest - nieuw.length)]
  // hoogstens één nieuwe open vraag per dag (die duren lang)
  let open = 0
  nieuw = nieuw.filter((k) => k.vorm !== 'open' || open++ < 1)
  const dueIds = new Set(due.map((k) => k.id))
  const zwak = kaarten
    .filter((k) => { const r = p.recs.get(k.id); return !!r && !dueIds.has(k.id) && r.state !== State.New && r.lapses >= 2 })
    .sort((a, b) => p.recs.get(b.id)!.lapses - p.recs.get(a.id)!.lapses)
    .slice(0, 5)

  // trainers: per concept één opgave
  const concepten = p.concepten.filter((c) => !p.hoofdstukken || p.hoofdstukken.some((h) => c.sectie.startsWith(`bl${h.replace(/\D/g, '')}-`)))
  const cDue = concepten.filter((c) => { const r = p.recs.get(c.id); return !!r && isDue(r, p.now) }).sort((a, b) => p.recs.get(a.id)!.due.getTime() - p.recs.get(b.id)!.due.getTime())
  const cRest = Math.max(0, p.conceptenPerDag - concepten.filter((c) => vandaag(c.id)).length)
  const cPerDeel = new Map<string, TrainerConcept[]>()
  for (const c of shuffle(concepten.filter((x) => !p.recs.has(x.id)), rng)) cPerDeel.set(c.deel, [...(cPerDeel.get(c.deel) ?? []), c])
  const cNieuw = gewogenRondgang(cPerDeel, cRest)
  const cDueIds = new Set(cDue.map((c) => c.id))
  const cZwak = concepten.filter((c) => { const r = p.recs.get(c.id); return !!r && !cDueIds.has(c.id) && r.lapses >= 2 }).sort((a, b) => p.recs.get(b.id)!.lapses - p.recs.get(a.id)!.lapses).slice(0, 2)
  const trainerItem = (c: TrainerConcept, reden: Reden): SessieItem => {
    const gen = shuffle(c.generatoren, rng).sort((a, b) => (p.gezien.get(`bl:gen:${a}`) ?? 0) - (p.gezien.get(`bl:gen:${b}`) ?? 0))[0]
    return { soort: 'trainer', id: c.id, concept: c.concept, trainer: c.trainer, generator: gen, moeilijkheid: moeilijkheidVoor(p.recs.get(c.id)), deel: c.deel, reden }
  }

  // binnen het maximum: eerst herhalingen, dan nieuw, dan zwak
  const lijst: SessieItem[] = []
  const voeg = (items: SessieItem[]) => { for (const it of items) if (lijst.length < p.maxPerSessie) lijst.push(it) }
  voeg(due.map((k) => kaartItem(k, 'herhaling')))
  voeg(cDue.map((c) => trainerItem(c, 'herhaling')))
  voeg(cNieuw.map((c) => trainerItem(c, 'nieuw')))
  voeg(nieuw.map((k) => kaartItem(k, 'nieuw')))
  voeg(cZwak.map((c) => trainerItem(c, 'zwak')))
  voeg(zwak.map((k) => kaartItem(k, 'zwak')))
  const items = interleave(lijst, rng)
  return {
    items,
    herhalen: items.filter((i) => i.reden === 'herhaling').length,
    nieuw: items.filter((i) => i.reden === 'nieuw').length,
    zwak: items.filter((i) => i.reden === 'zwak').length,
    trainers: items.filter((i) => i.soort === 'trainer').length,
    minuten: minutenVoor(items),
  }
}

/** Beoordeling van een trainerconcept uit één uitslag: alles juist = Goed, minstens de helft = Moeilijk, anders Opnieuw. */
export const conceptRating = (punten: number, max: number): 1 | 2 | 3 => (max > 0 && punten >= max ? 3 : max > 0 && punten / max >= 0.5 ? 2 : 1)
