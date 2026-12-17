// Gegenereerde opgaven (casusmotor, rekenen/interpreteren, drempels, radiologische tekens).
// De waarheid zit in de code of in de fiches; elke drempel draagt een letterlijk citaat uit de samenvatting
// (gen.test.ts controleert dat het citaat in de genoemde sectie staat).
import type { Rng } from '../../../lib/questions'
import type { Vaardigheid } from '../types'

/** Eén element van de casustekst. `beslissend` licht op na het antwoord, met `uitleg`. */
export type Element = { tekst: string; beslissend?: boolean; uitleg?: string }

export type GenOptie = {
  /** stabiel label (fiche-id of vaste sleutel): wordt gelogd als lab:<gekozen>@<juist> */
  id: string
  tekst: string
  juist: boolean
  /** waarom deze optie (niet) klopt */
  waarom: string
}

export type Opgave = {
  /** generator-id, bv. casus:diagnose:hcc of reken:saag */
  gen: string
  titel: string
  elementen: Element[]
  vraag: string
  opties: GenOptie[]
  /** algemene uitleg na het antwoord (bv. de berekening) */
  uitleg: string
  /** sectie-id om na te lezen */
  sectie: string
  bron: string
  /** eigen SVG-teken (gen/tekens.ts) */
  teken?: string
  /** figuur uit public/figs-spijs met maskers (fracties 0–1) over verklappende tekst */
  figuur?: { bestand: string; maskers: { x: number; y: number; b: number; h: number }[] }
}

export type Generator = {
  id: string
  naam: string
  /** H-nummer */
  nr: number
  docent: string
  vaardigheid: Vaardigheid
  /** concept voor FSRS: fiche-id of sectie-id */
  concept: string
  fiche: string
  sectie: string
  beeld: boolean
  /** de bron (fiche, beeld-item) is nog niet nagekeken: wel oefenen met label, niet in het proefexamen of het rapport */
  teControleren?: boolean
  maak: (rng: Rng) => Opgave
}

export const kies = <T,>(lijst: readonly T[], rng: Rng): T => lijst[Math.floor(rng() * lijst.length)]
/** geheel getal in [a, b] */
export const tussen = (a: number, b: number, rng: Rng) => a + Math.floor(rng() * (b - a + 1))
/** getal met één decimaal in [a, b] */
export const tussen1 = (a: number, b: number, rng: Rng) => Math.round((a + rng() * (b - a)) * 10) / 10
export const komma = (x: number, d = 1) => x.toFixed(d).replace('.', ',')
