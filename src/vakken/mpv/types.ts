// Medische praktijkvoering: gedeelde types. Een gesloten vraag (uit de bank of een generator) is altijd een `Opgave`
// in de vorm van het examen: een casus met 6 à 8 opties, één juist, "kies de k beste", "rangschik" of "sorteer in bakken".

/** De vaardigheden uit vragen/FORMAAT.md (één per vraag); ook de `soort` van de logs. */
export const VAARDIGHEDEN = ['aandachtspunt', 'cirkels', 'rekenen', 'emd', 'indicatoren', 'veiligheid', 'palliatief', 'gezondheidsmodel', 'communicatie', 'sdm', 'ethiek', 'diversiteit', 'modelherkenning', 'begrip'] as const
export type Vaardigheid = (typeof VAARDIGHEDEN)[number]
export const VAARDIGHEID_LABEL: Record<Vaardigheid, string> = {
  aandachtspunt: 'Centraal aandachtspunt',
  cirkels: 'Binnen- of buitencirkel',
  rekenen: 'Rekenen (LR, kracht, nakans)',
  emd: 'EMD (deelcontacten, episodes, SOEP)',
  indicatoren: 'Indicatoren en audit',
  veiligheid: 'Patiëntveiligheid',
  palliatief: 'Palliatieve zorg',
  gezondheidsmodel: 'Gezondheidsmodellen (VTV, Jylhä, ICF, balans)',
  communicatie: 'Communicatie: de beste zin',
  sdm: 'Shared decision making',
  ethiek: 'Ethiek',
  diversiteit: 'Diversiteit en sociale zekerheid',
  modelherkenning: 'Welk model past?',
  begrip: 'Begrip',
}

export type Vorm = 'een' | 'kies' | 'rangschik' | 'sorteer'
export const VORM_LABEL: Record<Vorm, string> = { een: 'Eén juist', kies: 'Kies de k beste', rangschik: 'Rangschikken', sorteer: 'Sorteren' }

/** De vier types open vragen (deel A van Z2). */
export const OPEN_TYPES = ['views', 'visgraat', 'kaders', 'ars'] as const
export type OpenType = (typeof OPEN_TYPES)[number]
export const OPEN_LABEL: Record<OpenType, string> = {
  views: 'Conflict de-escaleren met VIEWS',
  visgraat: 'Incident analyseren met de visgraat',
  kaders: 'Ethisch dilemma met de vier kaders',
  ars: 'Spiritualiteit met het ars-moriendimodel',
}
export const OPEN_HOOFDSTUK: Record<OpenType, number> = { views: 2, visgraat: 11, kaders: 6, ars: 12 }

/** Een gesloten vraag, klaar om te tonen. Indexen verwijzen naar `opties` zoals hier (de weergave husselt zelf). */
export type Opgave = {
  /** kaart-id: mp:v:<id> (bank, oud) of mp:gen:<naam> (generator) */
  kaart: string
  hoofdstuk: number
  kop: string
  vaardigheid: Vaardigheid
  tags: string[]
  vorm: Vorm
  casus: string
  vraag: string
  opties: string[]
  /** "een": precies één index; "kies": k indexen */
  juist: number[]
  /** "rangschik": alle indexen in de juiste volgorde */
  volgorde?: number[] | null
  /** "sorteer": namen van de bakken en per optie de index van de juiste bak */
  bakken?: string[] | null
  bakVan?: number[] | null
  /** per optie waarom ze (niet) juist is */
  waarom: string[]
  uitleg: string
  bron: string
  teControleren?: boolean
  /** oude examenvraag */
  oud?: { deel: 'B' | 'C'; thema: string; jaren: string[]; onzeker: boolean; z2: string }
  /** de getrokken getallen van een generator (de tests rekenen ermee na) */
  data?: Record<string, number | string | boolean>
}

export type Generator = {
  /** kaart-id, nooit hernoemen (voortgang): mp:gen:<naam> */
  id: string
  naam: string
  groep: TrainerGroep
  hoofdstuk: number
  /** exacte ###- of ####-kop in de samenvatting (wordt getest) */
  kop: string
  vaardigheid: Vaardigheid
  tags: string[]
  maak: (rng: () => number) => Opgave
}

export type TrainerGroep = 'redeneren' | 'emd' | 'kwaliteit'
export const GROEP_LABEL: Record<TrainerGroep, string> = { redeneren: 'Klinisch redeneren', emd: 'Het EMD', kwaliteit: 'Kwaliteit en indicatoren' }
