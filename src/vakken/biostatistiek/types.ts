import type { Rng } from '../../lib/questions'
import type { Concept } from './concepten'

/** Een SPSS-achtige tabel. */
export type Tabel = { titel: string; kop: string[]; rijen: string[][]; voet?: string }
/** Wat er bij een vraag getoond wordt, naast de tekst. */
export type BsVisual = { tabellen?: Tabel[]; formule?: string }

export type Optie = { tekst: string; juist?: boolean; waarom?: string; mis?: string }

/** De drie assen van de beslisboom. */
export type As = 'uitkomst' | 'opzet' | 'afhankelijkheid'
export type AsRij = { as: As | 'techniek'; label: string; opties: string[]; juist: string; uitleg: string }

export type Opgave = {
  vraag: string
  sub?: string
  opties: Optie[]
  uitleg: string[]
  visual?: BsVisual
  /** TeX van de gebruikte formule, getoond na het antwoord */
  formule?: string
  /** alleen beslisboomscenario's */
  assen?: AsRij[]
  /** opties staan al in de juiste volgorde (bv. oplopende getallen) */
  vast?: boolean
  /** hoofdstuk en kopnaam in de samenvatting, als die per variant verschilt */
  les?: [number, string]
}

export type Groep = 'beslis' | 'uitvoer' | 'reken'
export type Deel = 'theorie' | 'werkzitting'

export type Generator = {
  /** begint met "bs:gen:" */
  id: string
  titel: string
  groep: Groep
  hoofdstuk: number
  /** kopnaam in de samenvatting */
  sectie: string
  concept: [Concept, ...Concept[]]
  maak: (rng: Rng) => Opgave
}

export type Soort = 'beslis' | 'uitvoer' | 'uitspraak' | 'reken' | 'casus'
export const SOORT_LABEL: Record<Soort, string> = {
  beslis: 'Welke techniek?',
  uitvoer: 'SPSS-uitvoer lezen',
  uitspraak: 'Uitspraak beoordelen',
  reken: 'Hoofdrekenen',
  casus: 'Casus',
}
export const SOORTEN_BS = Object.keys(SOORT_LABEL) as Soort[]
