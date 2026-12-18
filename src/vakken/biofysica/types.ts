// Het vraagformaat van Biofysica. Alle vragen (bank, generatoren, oud examen) worden een BVraag; de eigen weergave
// (ui/Vraag.tsx) toont ze, de sessie (plan.ts) en het proefexamen (examen.ts) kiezen eruit. Teksten mogen inline
// LaTeX tussen $…$ bevatten (ui/Rijk.tsx). Kaart-id's beginnen met bf: en worden nooit hernoemd (voortgang).

export type Hfd = 'H0' | 'H1' | 'H2' | 'H3' | 'H4' | 'H5' | 'H6'
export const HOOFDSTUK_CODES: Hfd[] = ['H0', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6']
export const HOOFDSTUK_NAAM: Record<Hfd, string> = {
  H0: 'Het examen',
  H1: 'Voorkennis',
  H2: 'Rotationele mechanica',
  H3: 'Elasticiteit en breuken',
  H4: 'Mechanica van de fluïda',
  H5: 'Golven: geluid en licht',
  H6: 'Elektriciteit',
}

/** De vaardigheden van het rapport (hoofdstuk × vaardigheid). */
export type Vaardigheid = 'concept' | 'symbolisch' | 'numeriek' | 'rangschikken' | 'grafiek' | 'argumentatie' | 'formularium'
export const VAARDIGHEDEN: Vaardigheid[] = ['concept', 'symbolisch', 'numeriek', 'rangschikken', 'grafiek', 'argumentatie', 'formularium']
export const VAARDIGHEID_NAAM: Record<Vaardigheid, string> = {
  concept: 'Concept',
  symbolisch: 'Symbolisch',
  numeriek: 'Numeriek',
  rangschikken: 'Rangschikken',
  grafiek: 'Grafiek',
  argumentatie: 'Argumentatie',
  formularium: 'Formularium',
}
/** Vraagsoorten van het examen (EXAMENANALYSE_BIOFYSICA.md › Vraagsoorten). */
export const VRAAGSOORT_NAAM: Record<number, string> = {
  1: 'Rekenen in symbolen',
  2: 'Rekenen met getallen',
  3: 'Rangschikken',
  4: 'Reeks juist/fout',
  5: 'Concept + leg uit',
  6: 'Grafiek lezen',
}

export type Optie = {
  id: string
  /** tekst met eventueel $…$; bij `tex` is de hele tekst één formule */
  tekst: string
  tex?: boolean
  juist: boolean
  waarom: string
  /** id uit FOUTEN.json als deze optie uit een benoemde klassieke fout volgt */
  fout?: string
}
export type Redenering = { tekst: string; soort: 'sluitend' | 'onvolledig' | 'denkfout'; waarom: string; fout?: string }
export type Blokken = { wet: string; toepassing: string; conclusie: string; afleiders: string[] }
export type Gegeven = { symbool: string; waarde: string; eenheid: string; betekenis: string }

/** Eigen SVG-figuren (ui/Figuur.tsx). */
export type Lijn = { punten: [number, number][]; label?: string; stippel?: boolean }
export type Plot = {
  soort: 'plot'
  x: { label: string; min: number; max: number; ticks?: number[] }
  y: { label: string; min: number; max: number; ticks?: number[] }
  lijnen: Lijn[]
  /** losse punten met label (bv. A, B, C op een curve) */
  punten?: { x: number; y: number; label: string }[]
  /** staafdiagram in plaats van lijnen */
  staven?: { label: string; waarde: number }[]
}
export type Figuur =
  | Plot
  | { soort: 'snaar'; n: number; lengte: number; amplitude: number }
  | { soort: 'ladingen'; ladingen: { x: number; y: number; q: number }[]; punt?: { x: number; y: number } }
  | { soort: 'buis'; diameters: number[]; label?: string }
  | { soort: 'rol'; voorwerp: 'ring' | 'holleCilinder' | 'holleBol' | 'volleCilinder' | 'schijf' | 'volleBol' | 'blok' }
  | { soort: 'bron'; aantal: number; afstand: number; vermogen: number }
  | { soort: 'curve'; helling: number; afstandX: boolean }

type Meta = {
  id: string
  hoofdstuk: Hfd
  /** sectie-id in de samenvatting (Lees dit na) */
  sectie: string | null
  vaardigheid: Vaardigheid
  vraagsoort: number
  bron: string
  teControleren?: boolean
  twijfel?: string
  oudExamen?: string
  /** gebaseerd op een oude examenvraag (variant of symboolversie): chip "Gebaseerd op oud examen" */
  naarOudExamen?: string
  /** variant zonder opgavetekst (alleen gegevenslijst): niet in het proefexamen */
  zonderSituatie?: boolean
  tandContext?: string
  eigenContext?: boolean
  /** concept-id voor FSRS (bf:concept:<sectie>) */
  concept: string
  /** onvolledige oude examenvraag (Z2 vulde aan) */
  onvolledig?: boolean
}
export type MkVraag = Meta & {
  vorm: 'mk'
  titel?: string
  vraag: string
  gegeven?: Gegeven[]
  gevraagd?: string
  figuur?: Figuur
  opties: Optie[]
  redeneringen?: Redenering[]
  blokken?: Blokken
  modelantwoord?: string
  stappen?: string[]
  valkuil?: string
}
export type JfVraag = Meta & {
  vorm: 'jf'
  wet: { id: string; naam: string; latex: string; voorwaarden: string[]; valkuilen: string[] }
  vraag: string
  stellingen: { id: string; tekst: string; juist: boolean; waarom: string; fout?: string }[]
  modelantwoord?: string
}
export type RangItem = { id: string; label: string; figuur?: Figuur; waarde: number }
export type RangVraag = Meta & {
  vorm: 'rang'
  vraag: string
  items: RangItem[]
  /** van groot naar klein (anders van klein naar groot) */
  aflopend: boolean
  uitleg: string
  grootheid: string
}
export type KaartVraag = Meta & { vorm: 'kaart'; voor: string; achter: string; stappen?: string[] }
export type BVraag = MkVraag | JfVraag | RangVraag | KaartVraag

/** Uitslag van één vraag (score.ts). */
export type Uitslag = {
  punten: number
  max: number
  juist: boolean
  /** benoemde klassieke fouten die je maakte (id's uit FOUTEN.json) */
  fouten: string[]
  /** wat je koos, voor het logboek */
  gegeven?: string
}
