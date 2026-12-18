// Puntentelling van Medische praktijkvoering. Puur, getest in score.test.ts.
// Geen giscorrectie: leeg of fout = 0, nooit negatief. Het voorvinken van een rooster gebruikt raakt() van zorgtraject.
import { raakt } from '../zorgtraject/score'
import type { Opgave } from './types'

export { raakt }

/** Het antwoord op een gesloten vraag. Indexen verwijzen naar de opties van de Opgave (niet naar de getoonde volgorde). */
export type Antwoord =
  | { vorm: 'een'; keuze: number | null }
  | { vorm: 'kies'; keuzes: number[] }
  | { vorm: 'rangschik'; volgorde: number[] }
  | { vorm: 'sorteer'; bakken: (number | null)[] }

/**
 * Rangschikken: deelpunten naar afstand. Score = 1 − (som van |gegeven plaats − juiste plaats|) / (de grootst mogelijke som),
 * dus een volledig omgekeerde volgorde geeft 0 en één verwisseling van twee buren nog bijna alles.
 */
export function scoreRangschik(juist: number[], gegeven: number[]): number {
  const n = juist.length
  if (n < 2 || gegeven.length !== n) return 0
  const plaats = new Map(juist.map((x, i) => [x, i]))
  let som = 0
  for (const [i, x] of gegeven.entries()) {
    const j = plaats.get(x)
    if (j === undefined) return 0
    som += Math.abs(i - j)
  }
  const max = Math.floor((n * n) / 2)
  return Math.max(0, 1 - som / max)
}

/** Fractie (0–1) voor een gesloten vraag. */
export function scoreOpgave(o: Opgave, a: Antwoord): number {
  switch (o.vorm) {
    case 'een':
      return a.vorm === 'een' && a.keuze !== null && a.keuze === o.juist[0] ? 1 : 0
    case 'kies': {
      if (a.vorm !== 'kies') return 0
      // hoogstens k keuzes tellen; elke juiste keuze is 1/k (deelpunten: schatting, het examen zegt niets over "kies k")
      const k = o.juist.length
      const gekozen = [...new Set(a.keuzes)].slice(0, k)
      return gekozen.filter((i) => o.juist.includes(i)).length / k
    }
    case 'rangschik':
      return a.vorm === 'rangschik' ? scoreRangschik(o.volgorde ?? [], a.volgorde) : 0
    case 'sorteer': {
      if (a.vorm !== 'sorteer' || !o.bakVan) return 0
      return o.bakVan.filter((b, i) => a.bakken[i] === b).length / o.bakVan.length
    }
  }
}

/** Is de vraag volledig juist? (voor de teller juist/fout) */
export const volledig = (f: number) => f >= 0.999

/** Rooster van een open vraag: som van de aangevinkte gewichten gedeeld door het totaal. */
export function roosterFractie(bouwstenen: { gewicht: number }[], aan: number[]): number {
  const totaal = bouwstenen.reduce((s, b) => s + b.gewicht, 0)
  if (!totaal) return 0
  return [...new Set(aan)].filter((i) => i >= 0 && i < bouwstenen.length).reduce((s, i) => s + bouwstenen[i].gewicht, 0) / totaal
}

/** Minimum aantal woorden voor het voorvinken van een volledig antwoord (Blurten, proefexamen). */
export const MIN_WOORDEN_VOORVINKEN = 25
const FUNCTIEWOORDEN = new Set('de het een en of is zijn was wordt worden van in op met dat die dit deze te voor niet geen ze zij hij je jij ik we wij u er naar bij om aan als ook dan maar door uit over tot omdat want zodat haar hem hun zich mijn zijn mag kan moet wil zal heeft hebben had'.split(' '))

const woordenVan = (t: string) => t.toLowerCase().split(/[^a-z\u00c0-\u017f]+/).filter(Boolean)

/**
 * Het deel van de tekst dat uit echte zinnen bestaat: stukken (tussen . ! ? ; of regeleinden) van minstens 4 woorden
 * met minstens één functiewoord (de, een, is, …). Een lijst losse trefwoorden ("mens, methode, materiaal") valt zo weg.
 */
export function zinsdelen(tekst: string): string {
  return tekst
    .split(/[.!?;\n\u2022]+/)
    .map((d) => d.trim())
    .filter((d) => telWoorden(d) >= 4 && woordenVan(d).some((w) => FUNCTIEWOORDEN.has(w)))
    .join('. ')
}

/** Lijkt de tekst op lopende tekst? Genoeg woorden, en genoeg functiewoorden (de, een, is, …) in de zinsdelen. */
export function isLopendeTekst(tekst: string, minWoorden = MIN_WOORDEN_VOORVINKEN): boolean {
  if (telWoorden(tekst) < minWoorden) return false
  const woorden = woordenVan(zinsdelen(tekst))
  if (woorden.length < Math.min(minWoorden, 12)) return false
  return woorden.filter((w) => FUNCTIEWOORDEN.has(w)).length / woorden.length >= 0.15
}

/**
 * Bouwstenen die de tekst raakt (voorvinken; de student bevestigt zelf). Alleen bij lopende tekst van minstens
 * `minWoorden` woorden, en de trefwoorden moeten in een zinsdeel staan, niet in een losse woordenlijst.
 */
export function voorgevinkt(tekst: string, bouwstenen: { trefwoorden: string[][] }[], minWoorden = MIN_WOORDEN_VOORVINKEN): number[] {
  if (!isLopendeTekst(tekst, minWoorden)) return []
  const z = zinsdelen(tekst)
  return bouwstenen.flatMap((b, i) => (raakt(z, b.trefwoorden) ? [i] : []))
}

/** Woorden tellen zoals een tekstverwerker: alles tussen spaties. */
export const telWoorden = (t: string) => t.trim().split(/\s+/).filter(Boolean).length

/**
 * Labels voor de verwarringen in het rapport: `lab:<gekozen>@<juist>`. Alleen bij korte opties (namen van een model,
 * een fase, een kader, een ICF-component): lange zinnen zijn geen "begrip" dat je verwart.
 */
export function verwarLabel(o: Opgave, a: Antwoord): string | undefined {
  const kort = (t: string) => t.replace(/[*"]/g, '').trim().slice(0, 50)
  const mag = (t: string) => t.length <= 45
  if (o.vorm === 'een' && a.vorm === 'een' && a.keuze !== null && a.keuze !== o.juist[0]) {
    const g = o.opties[a.keuze]
    const j = o.opties[o.juist[0]]
    return mag(g) && mag(j) ? `lab:${kort(g)}@${kort(j)}` : undefined
  }
  if (o.vorm === 'sorteer' && a.vorm === 'sorteer' && o.bakken && o.bakVan) {
    const fout = o.bakVan.flatMap((b, i) => (a.bakken[i] !== null && a.bakken[i] !== b ? [`lab:${kort(o.bakken![a.bakken[i]!])}@${kort(o.bakken![b])}`] : []))
    return fout.length ? fout.join('|') : undefined
  }
  return undefined
}

/** Labels uit een log (`gegevenId` of `gegeven`) terug ontleden. */
export const leesLabels = (t: string | undefined): { gekozen: string; juist: string }[] =>
  (t ?? '').split('|').flatMap((x) => {
    const m = /^lab:(.*)@(.*)$/.exec(x)
    return m ? [{ gekozen: m[1], juist: m[2] }] : []
  })
