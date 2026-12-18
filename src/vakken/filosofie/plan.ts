// De dagelijkse sessie van Filosofie (puur, getest in plan.test.ts). FSRS plant alleen per concept (fi:concept:<tag>);
// per concept dat aan de beurt is (vervallen, nieuw of zwak) komen er 1–3 opgaven van verschillende vorm (invul,
// omgekeerd, stelling, generatorstelling, trainer, argument, experiment), minst geziene eerst. Interleave over de
// hoofdstukken: twee opgaven na elkaar komen zo weinig mogelijk uit hetzelfde hoofdstuk. FI0 doet niet mee.
// Eén essay per sessie, als aparte stap ("Open dit essay"). De rating van het concept volgt uit de resultaten.
import { State } from 'ts-fsrs'
import type { KaartRec, LogRec } from '../../lib/db'
import { parseDatum } from '../../lib/planning'
import { shuffle, type Rng } from '../../lib/questions'
import { HERHAALBAAR, type Item, type Vorm } from './kaarten'

export const SESSIE_VORMEN: readonly Vorm[] = ['invul', 'omgekeerd', 'stelling', 'gen', 'trainer', 'argument', 'experiment']
/** hoeveel opgaven per concept: nieuw 3, een herhaling of zwak concept 2 (telkens van een andere vorm) */
export const PER_CONCEPT = { nieuw: 3, herhaling: 2 } as const
/** dagen voor het examen waarop alle concepten gestart moeten zijn */
export const MARGE_DAGEN = 7

export type Concept = { tag: string; hoofdstuk: string }
export type PlanItem = { concept: string; item: Item }
export type Plan = { due: string[]; nieuw: string[]; zwak: string[]; volgorde: PlanItem[]; essay: string | null }

const hNr = (h: string) => Number(h.replace('FI', ''))
export const isLeerstof = (h: string) => /^FI(?:[1-9]|1[01])$/.test(h)

/** De sleutel `kaartId|vorm` van een log (zoals de items van Oefenen; een generatorstelling logt soort "stelling"). */
export function logSleutel(l: Pick<LogRec, 'kaartId' | 'soort'>): string {
  const vorm = ['invul', 'omgekeerd', 'trainer', 'argument', 'experiment', 'toepassing', 'essay'].includes(l.soort)
    ? l.soort
    : l.kaartId.startsWith('fi:gen:')
      ? 'gen'
      : l.kaartId.startsWith('fi:ess:')
        ? 'essay'
        : 'stelling'
  return `${l.kaartId}|${vorm}`
}
/** Hoe vaak elk item (`kaartId|vorm`) al beantwoord werd. */
export function telGezien(logs: readonly Pick<LogRec, 'kaartId' | 'soort'>[]): Map<string, number> {
  const m = new Map<string, number>()
  for (const l of logs) {
    const k = logSleutel(l)
    m.set(k, (m.get(k) ?? 0) + 1)
  }
  return m
}

/**
 * Volgorde waarin nieuwe concepten starten: per hoofdstuk eerst de concepten van het voorbeeldexamen, dan die met de
 * meeste opgaven (de centrale begrippen), bij gelijke stand alfabetisch; daarna om beurt één per hoofdstuk (FI1 → FI11),
 * zodat de hoofdstukken door elkaar starten. Deterministisch: de sessie en de planning tonen dezelfde volgorde.
 */
export function nieuwVolgorde(concepten: readonly Concept[], gewicht: (tag: string) => number, examen: ReadonlySet<string>): string[] {
  const per = new Map<string, string[]>()
  for (const c of concepten) if (isLeerstof(c.hoofdstuk)) per.set(c.hoofdstuk, [...(per.get(c.hoofdstuk) ?? []), c.tag])
  const lijsten = [...per.entries()]
    .sort((a, b) => hNr(a[0]) - hNr(b[0]))
    .map(([, l]) => [...l].sort((a, b) => Number(examen.has(b)) - Number(examen.has(a)) || gewicht(b) - gewicht(a) || a.localeCompare(b)))
  const uit: string[] = []
  for (let r = 0; lijsten.some((l) => l.length > r); r++) for (const l of lijsten) if (l[r]) uit.push(l[r])
  return uit
}

/** Rating van een concept uit de uitslagen van zijn opgaven in deze sessie: alles juist = 3, minstens de helft = 2, anders 1. */
export function conceptRating(uitslagen: readonly ('juist' | 'bijna' | 'fout')[]): 1 | 2 | 3 {
  if (!uitslagen.length) return 1
  const f = uitslagen.reduce((s, u) => s + (u === 'juist' ? 1 : u === 'bijna' ? 0.5 : 0), 0) / uitslagen.length
  return f === 1 ? 3 : f >= 0.5 ? 2 : 1
}

/**
 * Opgaven voor één concept: eerst verschillende vormen, minst geziene eerst (bij gelijke stand willekeurig); vaste
 * opgaven vóór generatoren en trainers (die gaan breder dan het concept); `teControleren` achteraan.
 */
export function kiesOpgaven(pool: readonly Item[], n: number, gezien: ReadonlyMap<string, number>, bezet: ReadonlySet<string>, rng: Rng): Item[] {
  const rang = (it: Item) => (gezien.get(it.sleutel) ?? 0) * 4 + (HERHAALBAAR.has(it.vorm) ? 2 : 0) + (it.teControleren ? 3 : 0)
  const kand = shuffle(pool.filter((it) => !bezet.has(it.sleutel)), rng).sort((a, b) => rang(a) - rang(b))
  const uit: Item[] = []
  for (const streng of [true, false])
    for (const it of kand) if (uit.length < n && !uit.includes(it) && (!streng || !uit.some((x) => x.vorm === it.vorm))) uit.push(it)
  return uit
}

/** Volgorde waarin twee opeenvolgende opgaven zo weinig mogelijk uit hetzelfde hoofdstuk of van hetzelfde concept komen. */
export function interleave<T extends PlanItem>(rij: readonly T[], rng: Rng): T[] {
  const rest = shuffle([...rij], rng)
  const uit: T[] = []
  while (rest.length) {
    const vorige = uit.at(-1)
    let i = rest.findIndex((x) => !vorige || (x.item.hoofdstuk !== vorige.item.hoofdstuk && x.concept !== vorige.concept))
    if (i < 0) i = rest.findIndex((x) => x.concept !== vorige?.concept)
    if (i < 0) i = 0
    uit.push(...rest.splice(i, 1))
  }
  return uit
}

/** Het essay van de sessie: een essay over een concept van vandaag (anders uit een hoofdstuk van vandaag), minst geoefend eerst. */
export function kiesEssay(
  concepten: readonly string[],
  hoofdstukken: ReadonlySet<string>,
  essays: readonly { id: string; hoofdstuk: string; concepten: string[]; teControleren: boolean }[],
  gezien: ReadonlyMap<string, number>,
  rng: Rng,
): string | null {
  if (!concepten.length) return null
  const tags = new Set(concepten)
  const ok = essays.filter((e) => !e.teControleren && isLeerstof(e.hoofdstuk))
  const raak = ok.filter((e) => e.concepten.some((c) => tags.has(c)))
  const kand = raak.length ? raak : ok.filter((e) => hoofdstukken.has(e.hoofdstuk))
  if (!kand.length) return null
  const n = (e: { id: string }) => gezien.get(`fi:ess:${e.id}|essay`) ?? 0
  const min = Math.min(...kand.map(n))
  const best = kand.filter((e) => n(e) === min)
  return best[Math.floor(rng() * best.length)].id
}

export function planFilo(p: {
  concepten: readonly Concept[]
  /** opgaven per concepttag (alleen de vormen van de sessie) */
  pool: ReadonlyMap<string, Item[]>
  kaarten: ReadonlyMap<string, KaartRec>
  gezien: ReadonlyMap<string, number>
  /** concepttags van het voorbeeldexamen (starten eerst) */
  examen: ReadonlySet<string>
  essays: readonly { id: string; hoofdstuk: string; concepten: string[]; teControleren: boolean }[]
  now: Date
  nieuwPerDag: number
  maxPerSessie: number
  rng?: Rng
}): Plan {
  const rng = p.rng ?? Math.random
  const concepten = p.concepten.filter((c) => isLeerstof(c.hoofdstuk) && (p.pool.get(c.tag)?.length ?? 0) > 0)
  const rec = (tag: string) => p.kaarten.get(`fi:concept:${tag}`)
  const grens = p.now.getTime() + 20 * 60 * 1000
  const due = concepten
    .map((c) => c.tag)
    .filter((t) => {
      const k = rec(t)
      return !!k && k.state !== State.New && k.due.getTime() <= (k.state === State.Review ? p.now.getTime() : grens)
    })
    .sort((a, b) => rec(a)!.due.getTime() - rec(b)!.due.getTime())
  const dag = new Date(p.now)
  dag.setHours(0, 0, 0, 0)
  const vandaagGestart = concepten.filter((c) => (rec(c.tag)?.eersteKeer ?? 0) >= dag.getTime()).length
  const gewicht = (t: string) => p.pool.get(t)?.length ?? 0
  const nieuw = nieuwVolgorde(concepten.filter((c) => !rec(c.tag)), gewicht, p.examen).slice(0, Math.max(0, p.nieuwPerDag - vandaagGestart))
  const zwak = concepten
    .map((c) => c.tag)
    .filter((t) => {
      const k = rec(t)
      return !!k && k.lapses >= 2 && !due.includes(t)
    })
    .sort((a, b) => rec(b)!.lapses - rec(a)!.lapses)
    .slice(0, 3)

  const bezet = new Set<string>()
  const lijsten: PlanItem[][] = []
  for (const [tags, n] of [[due, PER_CONCEPT.herhaling], [nieuw, PER_CONCEPT.nieuw], [zwak, PER_CONCEPT.herhaling]] as const)
    for (const concept of tags) {
      const gekozen = kiesOpgaven(p.pool.get(concept) ?? [], n, p.gezien, bezet, rng)
      for (const it of gekozen) if (!HERHAALBAAR.has(it.vorm)) bezet.add(it.sleutel)
      if (gekozen.length) lijsten.push(gekozen.map((item) => ({ concept, item })))
    }
  // eerst de eerste opgave van elk concept (vervallen eerst), dan de tweede, …: bij een volle sessie valt de staart weg
  const volgorde: PlanItem[] = []
  for (let ronde = 0; ronde < PER_CONCEPT.nieuw && volgorde.length < p.maxPerSessie; ronde++) {
    const rij = interleave(lijsten.flatMap((l) => (l[ronde] ? [l[ronde]] : [])), rng)
    volgorde.push(...rij.slice(0, p.maxPerSessie - volgorde.length))
  }
  const inSessie = [...new Set(volgorde.map((x) => x.concept))]
  const essay = kiesEssay(inSessie, new Set(volgorde.map((x) => x.item.hoofdstuk)), p.essays, p.gezien, rng)
  return { due, nieuw, zwak, volgorde, essay }
}

// ---------------------------------------------------------------- planning tot het examen
const DAG = 86_400_000
export type PlanDag = { datum: Date; nieuw: string[] }
/**
 * Nieuwe concepten gelijk gespreid tot `marge` dagen voor het examen (zodat elk concept daarna nog terugkomt); de dagen
 * erna alleen herhalen. `perDag` = nodige aantal nieuwe concepten per dag.
 */
export function dagPlanning(nogNieuw: readonly string[], nu: Date, examendatum: string, marge = MARGE_DAGEN): { dagen: PlanDag[]; deadline: Date; perDag: number; dagenTotExamen: number } {
  const vandaag = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate())
  const examen = parseDatum(examendatum)
  const deadline = new Date(examen.getTime() - marge * DAG)
  const dagenTotExamen = Math.max(0, Math.round((examen.getTime() - vandaag.getTime()) / DAG))
  const introDagen = Math.max(1, Math.round((deadline.getTime() - vandaag.getTime()) / DAG) + 1)
  const rest = [...nogNieuw]
  const perDag = rest.length ? Math.ceil(rest.length / introDagen) : 0
  const dagen: PlanDag[] = []
  for (let i = 0; i < Math.max(dagenTotExamen, 1); i++) {
    const datum = new Date(vandaag.getTime() + i * DAG)
    dagen.push({ datum, nieuw: datum.getTime() <= deadline.getTime() || i === 0 ? rest.splice(0, perDag) : [] })
  }
  return { dagen, deadline, perDag, dagenTotExamen }
}
