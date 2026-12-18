// Sessie en dagplanning. FSRS plant per concept (`pm:concept:<slug>`); per concept dat aan de beurt is komen er tot 3
// vragen van verschillende vorm, minst geziene eerst. Zorgplan- en rekenvragen wisselen af met families en misvattingen.
import { State } from 'ts-fsrs'
import type { KaartRec } from '../../lib/db'
import { shuffle, type KaartSpec, type Rng } from '../../lib/questions'
import { MIN_DAGEN_VOOR_3_HERHALINGEN, parseDatum } from '../../lib/planning'
import { ACTIEVE_CONCEPTEN, POOL, type PmzItem, type Vorm } from './alle'
import { CONCEPT, HOOFDSTUK_GEWICHT, conceptHoofdstuk, conceptKaartId } from './concepten'

export const PER_CONCEPT = 3
export type PlanItem = { concept: string; item: PmzItem }
export type Plan = { due: string[]; nieuw: string[]; zwak: string[]; volgorde: PlanItem[] }

/** Een concept-'kaart' voor nieuweKaart(). */
export const conceptSpec = (slug: string): KaartSpec => ({ id: conceptKaartId(slug), hoofdstuk: CONCEPT.get(slug)?.hoofdstuk ?? 'PM0', prof: slug, type: 'pmz', soort: 'overig', fsrs: true })

/** Toepassen (zorgplan, rekenen, patiënten) tegenover begrijpen (families, misvattingen, begrippen, oude vragen). */
const groep = (v: Vorm) => (v === 'zorgplan' || v === 'reken' || v === 'dossier' ? 'a' : 'b')

/** Volgorde van nieuwe concepten: zwaarste hoofdstuk eerst, binnen een hoofdstuk in de volgorde van de lijst. */
export const nieuwVolgorde = (concepten: string[]) =>
  [...concepten].sort((a, b) => (HOOFDSTUK_GEWICHT[conceptHoofdstuk(b)] ?? 0) - (HOOFDSTUK_GEWICHT[conceptHoofdstuk(a)] ?? 0) || conceptHoofdstuk(a) - conceptHoofdstuk(b))

export function planPmz(p: {
  kaarten: Map<string, KaartRec>
  gezien: Map<string, number>
  now: Date
  nieuwPerDag: number
  maxPerSessie: number
  hoofdstukken: string[] | null
  rng?: Rng
}): Plan {
  const rng = p.rng ?? Math.random
  const concepten = ACTIEVE_CONCEPTEN.filter((c) => !p.hoofdstukken || p.hoofdstukken.includes(CONCEPT.get(c)!.hoofdstuk))
  const rec = (c: string) => p.kaarten.get(conceptKaartId(c))
  const grens = p.now.getTime() + 20 * 60 * 1000
  const due = concepten
    .filter((c) => { const k = rec(c); return !!k && k.state !== State.New && k.due.getTime() <= (k.state === State.Review ? p.now.getTime() : grens) })
    .sort((a, b) => rec(a)!.due.getTime() - rec(b)!.due.getTime())
  const dag = new Date(p.now)
  dag.setHours(0, 0, 0, 0)
  const vandaagGestart = concepten.filter((c) => (rec(c)?.eersteKeer ?? 0) >= dag.getTime()).length
  const nieuw = nieuwVolgorde(concepten.filter((c) => !rec(c))).slice(0, Math.max(0, p.nieuwPerDag - vandaagGestart))
  const zwak = concepten.filter((c) => { const k = rec(c); return !!k && k.lapses >= 2 && !due.includes(c) }).sort((a, b) => rec(b)!.lapses - rec(a)!.lapses).slice(0, 3)

  const gekozen = new Set<string>()
  const perConcept = [...due, ...nieuw, ...zwak].map((concept) => {
    // generatoren maken telkens een nieuwe variant: die slijten trager
    const sleets = (it: PmzItem) => (p.gezien.get(it.id) ?? 0) / (it.vorm === 'zorgplan' || it.vorm === 'reken' ? 3 : 1)
    const pool = shuffle(POOL.get(concept) ?? [], rng).sort((a, b) => sleets(a) - sleets(b))
    const uit: PmzItem[] = []
    for (const streng of [true, false])
      for (const it of pool)
        if (uit.length < PER_CONCEPT && !gekozen.has(it.sleutel) && !uit.includes(it) && (!streng || !uit.some((x) => x.vorm === it.vorm))) uit.push(it)
    for (const it of uit) gekozen.add(it.sleutel)
    return uit.map((item) => ({ concept, item }))
  })

  // om de beurt een vraag per concept; daarna zo schikken dat toepassen en begrijpen afwisselen
  const ruw: PlanItem[] = []
  for (let ronde = 0; ronde < PER_CONCEPT; ronde++) ruw.push(...shuffle(perConcept.flatMap((l) => (l[ronde] ? [l[ronde]] : [])), rng))
  return { due, nieuw, zwak, volgorde: wissel(ruw).slice(0, p.maxPerSessie) }
}

/** Interleaving: neem telkens de eerste vraag die niet van dezelfde groep (of hetzelfde concept) is als de vorige. */
export function wissel(rij: PlanItem[]): PlanItem[] {
  const rest = [...rij]
  const uit: PlanItem[] = []
  while (rest.length) {
    const vorige = uit[uit.length - 1]
    let i = vorige ? rest.findIndex((x) => groep(x.item.vorm) !== groep(vorige.item.vorm) && x.concept !== vorige.concept) : 0
    if (i < 0) i = rest.findIndex((x) => x.concept !== vorige!.concept)
    if (i < 0) i = 0
    uit.push(rest.splice(i, 1)[0])
  }
  return uit
}

// ---------- dagplanning tot het examen ----------
const DAG = 86_400_000
export type PlanDag = { datum: Date; nieuw: string[]; herhaling: boolean }

/**
 * Verdeel de nog niet gestarte concepten over de dagen tot de deadline (examen − 14 dagen): zo krijgt elk concept
 * nog minstens 3 herhalingen (FSRS: ±1, 3 en 7–10 dagen). Daarna alleen herhalen.
 */
export function dagPlanning(nogNieuw: string[], nu: Date, examendatum: string): { dagen: PlanDag[]; deadline: Date; perDag: number } {
  const vandaag = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate())
  const examen = parseDatum(examendatum)
  const deadline = new Date(examen.getTime() - MIN_DAGEN_VOOR_3_HERHALINGEN * DAG)
  const nDagen = Math.max(0, Math.round((examen.getTime() - vandaag.getTime()) / DAG))
  const nIntro = Math.max(1, Math.round((deadline.getTime() - vandaag.getTime()) / DAG) + 1)
  const volgorde = nieuwVolgorde(nogNieuw)
  const perDag = Math.ceil(volgorde.length / nIntro)
  const dagen: PlanDag[] = []
  for (let i = 0; i < nDagen; i++) {
    const datum = new Date(vandaag.getTime() + i * DAG)
    const nieuw = datum.getTime() <= deadline.getTime() || i === 0 ? volgorde.splice(0, perDag) : []
    dagen.push({ datum, nieuw, herhaling: true })
  }
  return { dagen, deadline, perDag }
}
