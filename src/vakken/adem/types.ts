import type { Rng } from '../../lib/questions'

export type AdemSoort = 'juistfout' | 'mc' | 'beeld' | 'misvatting' | 'oefening' | 'oud' | 'open' | 'figuur' | 'reken'

/** Vlak over een figuur, in relatieve coördinaten 0–1 (links, boven, breedte, hoogte). */
export type Masker = [number, number, number, number]
export type AdemBeeld = { bestand: string; maskers: Masker[] }

export type Curve = { naam: string; punten: [number, number][]; streep?: boolean }
export type Grafiek = { soort: 'grafiek'; xLabel: string; yLabel: string; reeksen: Curve[]; x: [number, number]; y: [number, number]; xTicks: number[]; yTicks: number[]; xNamen?: Record<number, string>; merken?: { x: number; y: number; tekst: string; anker?: 'start' | 'middle' | 'end' }[]; titel?: string }
export type AdemVisual = Grafiek

/** Een vraag uit vragen.json (2e bachelor/MFP ademhalingsstelsel/vragen). */
export type BronVraag = {
  id: string
  hoofdstuk: number
  /** sectie-id van de samenvatting; `kop` is de kopnaam uit de bron */
  sectie: string
  kop: string
  type: 'juistfout' | 'mc' | 'beeld'
  vraag: string
  figuur?: string
  opties: string[]
  juist: number
  waarom: string[]
  teControleren: boolean
}

type Plaats = { id: string; hoofdstuk: number; sectie: string; kop: string }
export type OpenVraag = Plaats & {
  vraag: string
  tekenen: boolean
  punten: number
  puntenlijst: { punt: string; gewicht: number }[]
  modelantwoord: string
  modeltekening?: string | null
  figuur: string[]
  bronOud: string[]
  teControleren?: boolean
}
export type Misvatting = Plaats & { misvatting: string; juist: string; waarom: string }
export type Oefening = Plaats & { titel: string; uitleg: string; teControleren?: boolean } & (
  | { type: 'volgorde'; items: string[] }
  | { type: 'koppel'; paren: { links: string; rechts: string }[] }
  | { type: 'tabel'; kolommen: string[]; rijen: string[][] }
)

export type OudeVersie = { bron: string; vraag: string; opties: string[]; antwoord: string; juist: number | null; nota?: string; onvolledig?: boolean }
export type Reeks = 'leuven' | 'kulak' | 'oud-curriculum'
export type OudeMc = {
  id: string
  titel: string
  keer: number
  bronnen: string
  reeks: Reeks
  versies: OudeVersie[]
  juistTekst: string
  onzeker: boolean
  waarom: string
  fout: string[]
  sectieTekst: string
  hoofdstuk: number
  sectie: string
  /** de versie die als meerkeuzekaart geoefend wordt; ontbreekt als de opties niet bewaard zijn */
  kaart?: { versie: number; bron: string; vraag: string; opties: { tekst: string; juist: boolean; waarom: string }[] }
}
export type OudeOpen = {
  id: string
  titel: string
  keer: number
  bronnen: string
  reeks: Reeks
  versies: { bron: string; vraag: string }[]
  punten: string[]
  sectieTekst: string
  hoofdstuk: number
  sectie: string
  onzeker: boolean
  /** geen kaart: geen afvinkbaar punt in de leerstof, of de foto van de vraag ontbreekt */
  geenKaart?: boolean
  /** met de hand: welke versie de kaart wordt en welke punten afvinkbaar zijn (`buiten` = niet in de leerstof) */
  kaart?: { versie?: number; punten: string[]; buiten: string[] }
}
export type Voorbeeldvraag = { id: string; les: number; vraag: string; sectieTekst: string; hoofdstuk: number; sectie: string; zie: string[] }

// ---------- generatoren ----------
export type GenOptie = { tekst: string; juist?: boolean; waarom?: string }
export type Opgave = {
  vraag: string
  uitleg: string[]
  visual?: AdemVisual
  teControleren?: string
} & ({ opties: GenOptie[]; matrix?: never } | { matrix: { label: string; opties: string[]; juist: string; uitleg?: string }[]; opties?: never })

export type Generator = {
  /** begint met "ad:gen:" */
  id: string
  titel: string
  hoofdstuk: number
  /** sectie-id in de samenvatting */
  sectie: string
  maak: (rng: Rng) => Opgave
}
