// Rapport: zuivere aggregaties over de logs van dit vak (alleen "tbs:"), getest in rapport.test.ts.
// Onzekere oude vragen (antwoord onzeker of zonder opties) en te controleren vragen tellen nergens mee.
// "lab:<gekozen>@<juist>" (LogRec.gegeven) en het `verwar`-veld van een vraag voeden de verwarringsparen.
import type { LogRec } from '../../lib/db'
import { EXAMEN_BLOKKEN, STRAF, type ExamenBlokId } from './examen'
import { BLOKKEN, VAARDIGHEDEN, type Blok, type Vaardigheid } from './types'

/** wat het rapport van een kaart moet weten */
export type KaartInfo = { blok: Blok; vaardigheid: Vaardigheid; concepten: string[]; sectie: string; telMee: boolean; verwar?: string }
export type Info = (kaartId: string) => KaartInfo | undefined

/** logs die meetellen: van dit vak, met een gekende kaart die niet onzeker en niet te controleren is */
export const telbaar = (logs: readonly LogRec[], info: Info) => logs.filter((l) => l.kaartId.startsWith('tbs:') && info(l.kaartId)?.telMee === true)

export type Groep = { n: number; juist: number; pct: number | null; /** verschil in procentpunt: recente antwoorden tegenover de vorige (null = te weinig) */ trend: number | null }
const TREND_N = 15
const pctVan = (j: number, n: number) => (n ? Math.round((100 * j) / n) : null)

function groep(logs: readonly LogRec[]): Groep {
  const r = [...logs].sort((a, b) => a.ts - b.ts)
  const juist = r.filter((l) => l.rating > 1).length
  const recent = r.slice(-TREND_N)
  const vorig = r.slice(-2 * TREND_N, -TREND_N)
  const pj = (x: LogRec[]) => (100 * x.filter((l) => l.rating > 1).length) / x.length
  const trend = recent.length >= 5 && vorig.length >= 5 ? Math.round(pj(recent) - pj(vorig)) : null
  return { n: r.length, juist, pct: pctVan(juist, r.length), trend }
}

/** per blok van de vragenbank (Vandamme, Verbeke, Molenberghs, Verbakel, Werkzittingen) */
export function perBlok(logs: readonly LogRec[], info: Info): Record<Blok, Groep> {
  const t = telbaar(logs, info)
  return Object.fromEntries(BLOKKEN.map((b) => [b, groep(t.filter((l) => info(l.kaartId)!.blok === b))])) as Record<Blok, Groep>
}

/** per vaardigheid (herkennen, aflezen, rekenen, begrijpen) */
export function perVaardigheid(logs: readonly LogRec[], info: Info): Record<Vaardigheid, Groep> {
  const t = telbaar(logs, info)
  return Object.fromEntries(VAARDIGHEDEN.map((v) => [v, groep(t.filter((l) => info(l.kaartId)!.vaardigheid === v))])) as Record<Vaardigheid, Groep>
}

// ---------------------------------------------------------------- voorspelde examenscore
/** zoveel recente antwoorden per examenblok tellen voor de voorspelling */
export const RECENT = 60
const EXAMEN_BLOK: Record<Blok, ExamenBlokId> = { vandamme: 'tandheelkundig', verbeke: 'tandheelkundig', molenberghs: 'theorie', verbakel: 'verbakel', werkzitting: 'werkzitting' }

export type Voorspelling = {
  /** verwachte score op 20 (alles beantwoord, giscorrectie −1/3) */
  op20: number
  /** 90 %-interval op 20 */
  laag: number
  hoog: number
  /** per examenblok: antwoorden en geschatte kans op juist */
  blokken: { id: ExamenBlokId; vragen: number; n: number; kans: number }[]
  /** te weinig gegevens: het interval is breed en de voorspelling is een ruwe schatting */
  weinig: boolean
  n: number
}

/**
 * Voorspelde examenscore, gewogen naar het aantal vragen per blok op het examen (6 tandheelkundig, 18 theorie,
 * 9 werkzittingen, 7 Verbakel). Per blok een Beta(1 + juist, 1 + fout)-schatting van de kans op juist uit de
 * recentste RECENT antwoorden (geen gegevens = 50 % met maximale onzekerheid). Verwachte punten per vraag:
 * p − (1 − p)/3. De onzekerheid telt twee dingen: hoe zeker de kans geschat is, en het toeval van 40 vragen.
 */
export function voorspel(logs: readonly LogRec[], info: Info): Voorspelling {
  const t = [...telbaar(logs, info)].sort((a, b) => b.ts - a.ts)
  let verwacht = 0
  let variantie = 0
  const blokken: Voorspelling['blokken'] = []
  const totaal = EXAMEN_BLOKKEN.reduce((s, b) => s + b.vragen, 0)
  for (const b of EXAMEN_BLOKKEN) {
    const r = t.filter((l) => EXAMEN_BLOK[info(l.kaartId)!.blok] === b.id).slice(0, RECENT)
    const j = r.filter((l) => l.rating > 1).length
    const a = 1 + j
    const c = 1 + r.length - j
    const p = a / (a + c)
    const varP = (a * c) / ((a + c) ** 2 * (a + c + 1))
    const k = 1 + STRAF // verschil in punten tussen juist en fout
    verwacht += b.vragen * (p - (1 - p) * STRAF)
    variantie += b.vragen ** 2 * k ** 2 * varP + b.vragen * k ** 2 * p * (1 - p)
    blokken.push({ id: b.id, vragen: b.vragen, n: r.length, kans: p })
  }
  const naar20 = (x: number) => Math.max(0, Math.min(20, Math.round(((20 * x) / totaal) * 10) / 10))
  const sd = Math.sqrt(variantie)
  return {
    op20: naar20(verwacht),
    laag: naar20(verwacht - 1.645 * sd),
    hoog: naar20(verwacht + 1.645 * sd),
    blokken,
    weinig: t.length < 40 || blokken.some((b) => b.n < 8),
    n: t.length,
  }
}

// ---------------------------------------------------------------- dit vergeet je steeds
export type Vergeten = { sleutel: string; fout: number; n: number; laatsteFout: boolean; sectie: string }

/** concepten die je minstens twee keer fout had (en waarvan de laatste keer fout was of minstens 40 % fout), meest fout eerst */
export function vergeetConcepten(logs: readonly LogRec[], info: Info): Vergeten[] {
  const m = new Map<string, { fout: number; n: number; laatst: number; laatsteFout: boolean; sectie: string }>()
  for (const l of [...telbaar(logs, info)].sort((a, b) => a.ts - b.ts)) {
    const i = info(l.kaartId)!
    for (const c of i.concepten) {
      const e = m.get(c) ?? { fout: 0, n: 0, laatst: 0, laatsteFout: false, sectie: i.sectie }
      e.n++
      if (l.rating === 1) e.fout++
      e.laatsteFout = l.rating === 1
      e.laatst = l.ts
      m.set(c, e)
    }
  }
  return [...m]
    .filter(([, e]) => e.fout >= 2 && (e.laatsteFout || e.fout / e.n >= 0.4))
    .map(([c, e]) => ({ sleutel: c, fout: e.fout, n: e.n, laatsteFout: e.laatsteFout, sectie: e.sectie }))
    .sort((a, b) => b.fout - a.fout || b.fout / b.n - a.fout / a.n)
}

/** vragen (kaarten) die je minstens twee keer fout had */
export function vergeetVragen(logs: readonly LogRec[], info: Info): Vergeten[] {
  const m = new Map<string, Vergeten>()
  for (const l of [...telbaar(logs, info)].sort((a, b) => a.ts - b.ts)) {
    const e = m.get(l.kaartId) ?? { sleutel: l.kaartId, fout: 0, n: 0, laatsteFout: false, sectie: info(l.kaartId)!.sectie }
    e.n++
    if (l.rating === 1) e.fout++
    e.laatsteFout = l.rating === 1
    m.set(l.kaartId, e)
  }
  return [...m.values()].filter((e) => e.fout >= 2).sort((a, b) => b.fout - a.fout)
}

// ---------------------------------------------------------------- verwarringsparen
/** optiesleutels (generatoren, scenario's) → concepttag */
export const SLEUTEL_CONCEPT: Record<string, string> = {
  mcnemar: 'mcnemar', chi2: 'chi2-onafhankelijkheid', chi2cc: 'chi2-onafhankelijkheid', chi2fisher: 'chi2-onafhankelijkheid', fisher: 'fisher-exact', cmh: 'cmh',
  tongepaard: 'ongepaarde-t', tgepaard: 'gepaarde-t', regressie: 'regressie', anova: 'anova',
  rct: 'design-rct', cohort: 'design-cohort', 'case-control': 'design-case-control', 'cross-sectioneel': 'design-cross-sectioneel', diagnostisch: 'design-diagnostisch', 'sr-ma': 'sr', sr: 'sr', ma: 'ma',
  bias: 'bias', imprecisie: 'imprecisie',
  selectie: 'selectiebias', recall: 'recall-bias', informatie: 'informatiebias', spectrum: 'spectrumbias', verificatie: 'verificatiebias', publicatie: 'publicatiebias', observer: 'observer-bias',
}
/** de bekende valkuilen: altijd getoond, ook met 0 */
export const BEKENDE_PAREN: [string, string][] = [
  ['mcnemar', 'chi2-onafhankelijkheid'],
  ['design-cohort', 'design-case-control'],
  ['sensitiviteit', 'ppv'],
  ['bias', 'imprecisie'],
  ['standaardafwijking', 'standaardfout'],
  ['gepaarde-t', 'ongepaarde-t'],
]
export const paarSleutel = (a: string, b: string) => [a, b].sort().join('↔')

export type Paar = { a: string; b: string; n: number; bekend: boolean }

/**
 * Verwarringsparen (ongeordend) uit de foute antwoorden: (1) lab:<gekozen>@<juist> als beide sleutels een concept
 * zijn (rechtstreeks of via SLEUTEL_CONCEPT); (2) anders het `verwar`-veld van de vraag met haar eerste concept.
 * `bekendePaartjes` (uit de `verwar`-velden van de concepten) en BEKENDE_PAREN markeren bekende valkuilen.
 */
export function verwarringsparen(logs: readonly LogRec[], info: Info, isConcept: (tag: string) => boolean, bekendePaartjes: [string, string][] = []): Paar[] {
  const tag = (k: string) => (isConcept(k) ? k : SLEUTEL_CONCEPT[k] && isConcept(SLEUTEL_CONCEPT[k]) ? SLEUTEL_CONCEPT[k] : null)
  const m = new Map<string, Paar>()
  const bekend = new Set([...BEKENDE_PAREN, ...bekendePaartjes].map(([a, b]) => paarSleutel(a, b)))
  const tel = (a: string, b: string) => {
    if (a === b) return
    const k = paarSleutel(a, b)
    const [x, y] = [a, b].sort()
    const e = m.get(k) ?? { a: x, b: y, n: 0, bekend: bekend.has(k) }
    e.n++
    m.set(k, e)
  }
  for (const l of telbaar(logs, info)) {
    if (l.rating !== 1) continue
    const i = info(l.kaartId)!
    const g = l.gegeven?.match(/^lab:(.+)@(.+)$/)
    const a = g ? tag(g[1]) : null
    const b = g ? tag(g[2]) : null
    if (a && b) tel(a, b)
    else if (i.verwar && i.concepten[0]) tel(i.concepten[0], i.verwar)
  }
  for (const [a, b] of BEKENDE_PAREN) if (!m.has(paarSleutel(a, b))) m.set(paarSleutel(a, b), { a: [a, b].sort()[0], b: [a, b].sort()[1], n: 0, bekend: true })
  return [...m.values()].sort((x, y) => y.n - x.n || Number(y.bekend) - Number(x.bekend) || x.a.localeCompare(y.a))
}

// ---------------------------------------------------------------- leesvoortgang
export type LeesRij = { id: string; titel: string; secties: number; gelezen: number; begrepen: number }
export function leesPerHoofdstuk(hoofdstukken: readonly { id: string; titel: string; secties: { id: string }[] }[], lees: Record<string, { gelezen?: number; begrepen?: number }>): LeesRij[] {
  return hoofdstukken.map((h) => ({
    id: h.id,
    titel: h.titel,
    secties: h.secties.length,
    gelezen: h.secties.filter((s) => lees[s.id]?.gelezen || lees[s.id]?.begrepen).length,
    begrepen: h.secties.filter((s) => lees[s.id]?.begrepen).length,
  }))
}
