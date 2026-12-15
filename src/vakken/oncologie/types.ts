// Types van Oncologie: de bron-JSON (vragenbank van de vragenmaker) en de kaartsoorten.

/** Soort vraag volgens FORMAAT.md (voor het rapport). */
export type BankSoort = 'begrip' | 'situatie' | 'zeker-fout' | 'stelling' | 'combi' | 'casus' | 'tabel' | 'reken' | 'volgorde' | 'studie' | 'figuur' | 'valkuil' | 'mechanisme' | 'getal'
/** Alle soorten die in het rapport en in Oefenen voorkomen: bankvragen plus de andere kaartsoorten. */
export type OncoSoort = BankSoort | 'misvatting' | 'familie' | 'begrippen' | 'oefening' | 'open' | 'oud' | 'kruis' | 'generator'

/** Welke soort kaart het is (id-voorvoegsel). */
export type KaartSoort = 'vraag' | 'casus' | 'misvatting' | 'familie' | 'element' | 'oefening' | 'open' | 'oud' | 'kruis' | 'stelling' | 'generator'

export type MarkerWaarde = 'les' | 'dia' | 'aanvulling' | ''

export type BronVraag = {
  id: string
  hoofdstuk: number
  /** sectie-id (door import.mjs uit `kop` bepaald) */
  sectie: string
  kop: string
  type: 'mc' | 'juistfout'
  soort: BankSoort
  vraag: string
  opties: string[]
  juist: number
  waarom: string[]
  marker?: MarkerWaarde
  letop?: string
  familie?: string
  bron: string
  teControleren?: boolean
  /** kruisvragen: de andere hoofdstukken waar de vraag over gaat */
  ook?: number[]
}

export type Kernpunt = { punt: string; gewicht: number }
export type OpenVraag = {
  id: string
  hoofdstuk: number
  sectie: string
  kop: string
  vraag: string
  punten: number
  puntenlijst: Kernpunt[]
  modelantwoord: string
  marker?: MarkerWaarde
  bron: string
  teControleren?: boolean
  /** oude open examenvragen (OUD.json) */
  herkomst?: string
  jaar?: number
  set?: 'huidig' | 'oud-vak'
}

export type Misvatting = { id: string; hoofdstuk: number; sectie: string; kop: string; misvatting: string; juist: string; waarom: string; letop?: string; familie?: string }

type Plaats = { id: string; hoofdstuk: number; sectie: string; kop: string; titel: string; uitleg: string; teControleren?: boolean }
export type Oefening = Plaats & (
  | { type: 'volgorde'; items: string[] }
  | { type: 'koppel'; paren: { links: string; rechts: string }[] }
  | { type: 'tabel'; kolommen: string[]; rijen: string[][] }
)

export type FamilieLid = { naam: string; waarden: string[]; kenmerk: string }
export type Familie = { id: string; hoofdstuk: number; sectie: string; kop?: string; titel: string; dimensies: string[]; leden: FamilieLid[]; bron: string }

export type Element = {
  id: string
  hoofdstuk: number
  sectie: string
  kop: string
  term: string
  definitie: string
  onderscheidt?: string
  lijktOp?: string[]
  marker?: MarkerWaarde
  bron: string
}

/** Oude examenvraag (OUD.json): `set` huidig = in de huidige leerstof, `oud-vak` = vroeger vak hematologie-oncologie. */
export type OudeVraag = {
  id: string
  set: 'huidig' | 'oud-vak'
  herkomst: string
  jaar: number
  hoofdstuk: number
  sectie: string
  kop: string
  vraag: string
  opties: string[]
  /** null = antwoord niet vast */
  juist: number | null
  waarom: string[]
  /** hoe vaak (in verschillende jaren) de vraag terugkwam */
  keer?: number
  onzeker?: boolean
  teControleren?: boolean
  bron?: string
  /** toon-antwoord-kaart: modeltekst als er geen vaste optie is */
  antwoord?: string
  /** open examenvraag: kernpunten en model (dan zijn er geen opties) */
  puntenlijst?: Kernpunt[]
  punten?: number
  modelantwoord?: string
}

// ---------- generatoren ----------
export type GenOptie = { tekst: string; juist?: boolean; waarom?: string }
export type OncoVisual =
  | { soort: 'overleving'; titel?: string; reeksen: { naam: string; ab: number; kleur: number }[]; dosisMax: number; markeer?: number[] }
  | { soort: 'bragg'; titel?: string; markeer?: { x: number; tekst: string }[] }
  | { soort: 'waterfall'; titel?: string; staven: { pct: number; nieuw?: boolean }[] }
  | { soort: 'tnm'; titel?: string; rijen: { label: string; cellen: string[] }[]; kolommen: string[] }
  | { soort: 'apoptose'; titel?: string; ontbreekt: number }
  | { soort: 'tumorgroei'; titel?: string; punten: { t: number; v: number }[]; cycli: number[]; logSchaal?: boolean }
  | { soort: 'kruistabel'; titel?: string; a: number; b: number; c: number; d: number; rijen: [string, string]; kolommen: [string, string] }

export type Opgave = {
  vraag: string
  uitleg: string[]
  opties: GenOptie[]
  visual?: OncoVisual
  teControleren?: string
  /** gegevens waarmee de test de waarheid onafhankelijk narekent */
  meta?: Record<string, number | string | boolean>
}

export type Generator = {
  /** begint met "on:gen:" */
  id: string
  titel: string
  hoofdstuk: number
  /** sectie-id in de samenvatting */
  sectie: string
  soort: BankSoort
  maak: (rng: () => number) => Opgave
}
