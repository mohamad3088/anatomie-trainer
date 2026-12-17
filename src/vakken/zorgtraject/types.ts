// Heelkundig zorgtraject: gedeelde types van de trainers (generatoren) en de onderdelen van het examen.
// De vragenbank zelf (vragen/FORMAAT.md) heeft haar Zod-schema in schema.ts.

/** De vaardigheden uit vragen/FORMAAT.md (één per vraag); ook de `soort` van de kaarten. */
export type ZorgVaardigheid = 'classificeren' | 'rekenen' | 'bloedgas' | 'medicatiebeleid' | 'herkennen' | 'begrip' | 'opstel' | 'casus'
export const VAARDIGHEDEN: ZorgVaardigheid[] = ['classificeren', 'rekenen', 'bloedgas', 'medicatiebeleid', 'herkennen', 'begrip', 'opstel', 'casus']

/** ANE (H1–H4, Rex), HK (H5–H8, Wolthuis), SEM (H9, D'Hoore), IZ (H10–H13, Gunst), MULTI (H14, klinisch college). */
export type Onderdeel = 'ANE' | 'HK' | 'SEM' | 'IZ' | 'MULTI'
export const ONDERDEEL_LABEL: Record<Onderdeel, string> = {
  ANE: 'Anesthesie',
  HK: 'Heelkunde',
  SEM: 'Semiologie',
  IZ: 'Intensieve geneeskunde',
  MULTI: 'Klinisch college',
}
export const onderdeelVan = (hoofdstuk: number): Onderdeel =>
  hoofdstuk <= 4 ? 'ANE' : hoofdstuk <= 8 ? 'HK' : hoofdstuk === 9 ? 'SEM' : hoofdstuk <= 13 ? 'IZ' : 'MULTI'

/** Examenvorm (H0 en Z2): punten per onderdeel, samen op 100, geen giscorrectie. */
export const EXAMEN_PUNTEN: { onderdeel: Exclude<Onderdeel, 'MULTI'>; punten: number; docent: string }[] = [
  { onderdeel: 'HK', punten: 30, docent: 'prof. Wolthuis' },
  { onderdeel: 'ANE', punten: 30, docent: 'prof. Rex' },
  { onderdeel: 'IZ', punten: 30, docent: 'prof. Gunst' },
  { onderdeel: 'SEM', punten: 10, docent: "prof. D'Hoore" },
]

// ---------------------------------------------------------------- trainers (generatoren)

/** Een keuzemogelijkheid bij een stap. Precies één per stap is juist. */
export type Keuze = { tekst: string; juist: boolean; waarom?: string }

/** Verwijzing naar een kop van de samenvatting: wordt een link naar Lezen (via `sectieBijKop`). */
export type Kop = { h: number; kop: string }

export type TrainerStap = {
  vraag: string
  opties: Keuze[]
  /** uitleg na het antwoord (markdown) */
  uitleg: string
  /** "H13 › Compensatie" */
  bron: string
  kop: Kop
  /** de rode draad: causaal én supportief, shock herkennen, voor- en nadelen bij deze patiënt */
  rodeDraad?: string
  /** examenvalkuil (uit een "Let op" van de samenvatting) */
  valkuil?: string
  /** figuur uit public/figs-zorg/ bij de vraag (beeldvragen) */
  figuur?: string
}

/** Een gemeten waarde in de tabel boven de opgave. */
export type Waarde = { naam: string; waarde: string; eenheid?: string; normaal?: string }

export type TrainerOpgave = {
  /** id van de generator (zt:gen:…) */
  generator: string
  titel: string
  /** de casus (markdown) */
  casus: string
  waarden?: Waarde[]
  stappen: TrainerStap[]
  /** de getrokken getallen: daaruit rekenen de tests alles opnieuw na */
  data: Record<string, number | string | boolean>
}

export type TrainerGroep = 'bloedgas' | 'reken' | 'shock' | 'medicatie' | 'herkennen'
export const GROEP_LABEL: Record<TrainerGroep, string> = { bloedgas: 'Bloedgas en ionen', reken: 'Rekenen en scores', shock: 'Shockprofielen', medicatie: 'Medicatiebeleid', herkennen: 'Herkennen' }

export type Generator = {
  /** kaart-id, nooit hernoemen (voortgang): zt:gen:<naam> */
  id: string
  naam: string
  groep: TrainerGroep
  hoofdstuk: number
  /** exacte kop in de samenvatting (wordt getest) */
  kop: string
  vaardigheid: ZorgVaardigheid
  maak: (rng: () => number) => TrainerOpgave
}
