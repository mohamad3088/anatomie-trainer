// Datamodel van het vak Psychologie voor artsen. De gedeelde vraagweergave (`Vraag`) blijft het eindformaat.
import type { Rng } from '../../lib/questions'

export type PsyType = 'herkennen' | 'omgekeerd' | 'kennis' | 'niet' | 'stellingen' | 'mechanisme' | 'rekenen' | 'onderzoek' | 'volgorde'
export const PSY_TYPES: PsyType[] = ['herkennen', 'omgekeerd', 'kennis', 'niet', 'stellingen', 'mechanisme', 'rekenen', 'onderzoek', 'volgorde']
export const TYPE_LABEL: Record<PsyType, string> = {
  herkennen: 'Situatie → begrip',
  omgekeerd: 'Begrip → situatie',
  kennis: 'Inzicht en toepassing',
  niet: 'Wat klopt (niet)?',
  stellingen: 'Twee stellingen',
  mechanisme: 'Mechanisme (combinatie)',
  rekenen: 'Rekenen',
  onderzoek: 'Onderzoek en tabellen lezen',
  volgorde: 'Stappen en volgorde',
}

export type Deel = 'I' | 'II' | 'III'
export const deelVan = (h: number): Deel => (h <= 5 ? 'I' : h <= 9 ? 'II' : 'III')
export const DEEL_LABEL: Record<Deel, string> = { I: 'Deel I (H1–H5, Van Diest)', II: 'Deel II (H6–H9, Van Diest)', III: 'Deel III (H10, Vandenberghe)' }

export type Moeilijkheid = 1 | 2 | 3

export type Begrip = {
  id: string
  naam: string
  /** korte definitie uit de samenvatting */
  def: string
  /** het kenmerk dat dit begrip van zijn buren onderscheidt */
  kenmerk: string
  /** handgeschreven situaties; {v} en {v2} worden vrouwennamen, {m} en {m2} mannennamen */
  situaties: string[]
  teControleren?: string
}

export type Familie = {
  id: string
  hoofdstuk: number
  sectie: string
  titel: string
  /** vraagzinnen onder de situatie */
  stam: string[]
  begrippen: Begrip[]
  /** families waaruit afleiders komen als de familie zelf te klein is */
  buren?: string[]
  klassieker?: string
  /** situaties lenen zich niet voor "welke situatie past bij …" */
  geenOmgekeerd?: boolean
  /** kleine families: aannemelijke maar foute namen [naam, waarom] om tot vier opties te komen */
  lokazen?: [string, string][]
}

/** Handgeschreven vraag: [id, sectie, vraag, juist, uitleg, fout1, waarom1, fout2, waarom2, fout3, waarom3, extra] */
export type Kort = [string, string, string, string, string, string, string, string, string, string, string, Extra?]

export type Extra = {
  type?: PsyType
  klassieker?: string
  teControleren?: string
  /** optievolgorde niet schudden */
  vast?: boolean
  /** oude examens: zittingen, bv. 'jan24 aug25' */
  z?: string
  /** vraag uit het curriculum van vóór 2023 */
  oud?: true
  /** opties aangevuld omdat de reconstructie onvolledig is */
  aangevuld?: true
  tabel?: string[][]
}

export type Stelgroep = {
  id: string
  hoofdstuk: number
  sectie: string
  /** "over …" */
  over: string
  waar: string[]
  /** [foute uitspraak, wat er wel klopt] */
  fout: [string, string][]
  klassieker?: string
}

export type Optie = {
  tekst: string
  juist?: boolean
  waarom?: string
  /** verwarring voor het rapport: "familie:juist>gekozen" of een valkuil-id */
  mis?: string
  /** altijd onderaan (bv. "geen van bovenstaande") */
  laatst?: boolean
}

export type PsyVisual =
  | { soort: 'tabel'; rijen: string[][]; bijschrift?: string }
  | { soort: 'forest'; rijen: { label: string; schatting: number; onder: number; boven: number }[]; maat: string; bijschrift?: string }
  | { soort: 'staven'; yLabel: string; groepen: { naam: string; waarde: number }[]; bijschrift?: string }
  | { soort: 'innames'; dagen: { naam: string; uren: number[] }[]; venster: [number, number]; bijschrift?: string }

export type Opgave = {
  vraag: string
  sub?: string
  type: PsyType
  opties: Optie[]
  uitleg: string[]
  vast?: boolean
  visual?: PsyVisual
  sectie?: string
  teControleren?: string
}

export type Generator = {
  /** begint met "ps:gen:" */
  id: string
  titel: string
  hoofdstuk: number
  type: PsyType
  sectie: string
  klassieker?: string
  maak: (rng: Rng, moeilijkheid: Moeilijkheid) => Opgave
}
