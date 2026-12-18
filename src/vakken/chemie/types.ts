// Chemie voor tandartsen: het datamodel van een vraag. Op het examen kies je een antwoord EN verantwoord je het
// schriftelijk; daarom heeft elke opgave twee stappen: (1) antwoord kiezen, (2) verantwoording (drie vormen).
// De waarheid zit in data en code (generatoren, handgeschreven bank, oude examens), nooit in een taalmodel.

/** CH0 = inleiding (alleen lezen), CH1–CH8 = de leerstof (H1–H8 van de samenvatting) */
export type ChemHoofdstuk = 'CH1' | 'CH2' | 'CH3' | 'CH4' | 'CH5' | 'CH6' | 'CH7' | 'CH8'
export const CHEM_HOOFDSTUKKEN: ChemHoofdstuk[] = ['CH1', 'CH2', 'CH3', 'CH4', 'CH5', 'CH6', 'CH7', 'CH8']

/** Vaardigheden (filters in Oefenen en het rapport per vaardigheid). */
export type Vaardigheid = 'diagram' | 'lechatelier' | 'rekenen' | 'structuur' | 'trends' | 'stellingen' | 'zuurbase' | 'oplossingen' | 'concept'
export const VAARDIGHEID_LABEL: Record<Vaardigheid, string> = {
  diagram: 'Diagram lezen',
  lechatelier: 'Le Châtelier',
  rekenen: 'Rekenen',
  structuur: 'Structuur en binding',
  trends: 'Trends',
  stellingen: 'Stellingen',
  zuurbase: 'Zuur-base',
  oplossingen: 'Oplossingen',
  concept: 'Begrip toepassen',
}
export const VAARDIGHEDEN = Object.keys(VAARDIGHEID_LABEL) as Vaardigheid[]

export type Moeilijkheid = 1 | 2 | 3

/** Herkomst, af te lezen aan het kaart-id: ch:gen:* (generator), ch:hand:* (handgeschreven), ch:ex:* (oud examen), ch:stel:* (stelling/misvatting). */
export type Herkomst = 'gen' | 'hand' | 'ex' | 'stel'
export const KAART_PREFIX: Record<Herkomst, string> = { gen: 'ch:gen:', hand: 'ch:hand:', ex: 'ch:ex:', stel: 'ch:stel:' }

export type Optie = {
  tekst: string
  juist: boolean
  /** waarom deze optie fout is (verplicht bij een foute optie) of waarom ze juist is */
  waarom?: string
  /** id van een benoemde misvatting (rapport: terugkerende misvattingen) */
  misvatting?: string
}

/** Een mogelijke redenering bij "kies de juiste redenering". */
export type Redenering = {
  tekst: string
  juist: boolean
  /** soort afleider: juiste antwoord om de foute reden, fout in de laatste stap, verwisseld principe */
  soort?: 'fouteReden' | 'laatsteStap' | 'verwisseld'
  waarom?: string
}

/** Eén punt van de rubriek (typ-je-verantwoording): de student vinkt zelf aan wat hij had. */
export type RubriekPunt = { tekst: string; gewicht?: number }

export type VerantwoordingsVorm = 'kies' | 'volgorde' | 'typ'
export const VORM_LABEL: Record<VerantwoordingsVorm, string> = {
  kies: 'Kies de juiste redenering',
  volgorde: 'Zet de redeneerstappen in volgorde',
  typ: 'Typ je verantwoording',
}

export type Opgave = {
  /** variant-sleutel binnen de kaart (voor `chem:gezien`); bij een generator afgeleid van de getallen en de context */
  variant: string
  hoofdstuk: ChemHoofdstuk
  /** sectie-id uit de samenvatting (ch<H>-…) */
  sectie: string
  vaardigheid: Vaardigheid
  moeilijkheid: Moeilijkheid
  /** onderwerp dat op examens terugkomt (Ag–Hg + hefboomregel, Le Châtelier, zouten in de mond, hybridisatie, pI) */
  klassieker?: boolean
  stam: string
  /** "meerdere juist": de stam zegt het, en alle juiste opties moeten aangeduid worden */
  meerdereJuist?: boolean
  opties: Optie[]
  /** de redeneerketen die de prof wil zien, in volgorde (ook de bron voor de volgorde-oefening) */
  stappen: string[]
  /** 3–4 redeneringen voor "kies de juiste redenering" (precies één juist) */
  redeneringen: Redenering[]
  /** rubriek voor de getypte verantwoording */
  rubriek: RubriekPunt[]
  modelantwoord: string
  /** "Samenvatting H7, 7.2 …; dia 42" */
  bron: string
  teControleren?: boolean
  /** eigen SVG-figuur (diagram, structuur, grafiek); getekend via de registers in ui/ (zie Figuur) */
  figuur?: Figuur
  /** id van de generator/kaart-pool waaruit de opgave komt (rapport per vaardigheid) */
  bronId?: string
  /** handgeschreven vraag: beschrijving van een schets die (nog) niet als eigen SVG getekend is */
  figuurTekst?: string
  /** oude examenvraag: de zitting ("2024-2025 januari") */
  zitting?: string
  /** oude examenvraag die onvolledig overgeleverd is: wat er aangevuld werd en waarom */
  aangevuld?: string
  /** de opties niet schudden (twee stellingen, oplopende getallen) */
  vasteVolgorde?: boolean
  /** alleen voor de tests: de invoer en de soort berekening, zodat de test het antwoord onafhankelijk herrekent */
  controle?: Record<string, number | string | boolean>
  /** vorm uit de vragenbank (mc, welkeFout, tweeStellingen …): alleen ter informatie, het blijft meerkeuze */
  vorm?: string
}

/**
 * Eigen SVG-figuur bij een opgave. `soort` kiest de tekenaar uit een register
 * (`TEKENAARS_REKEN` in ui/figuren/reken.tsx, `TEKENAARS_STRUCT` in ui/struct/index.tsx), `data` is wat die tekenaar nodig heeft.
 * Nooit een dia-afbeelding in een vraag.
 */
export type Figuur = { soort: string; data: unknown; alt?: string }

/** Uitkomst van één opgave: antwoord en verantwoording apart. */
export type Uitkomst = {
  /** 0–1: fractie juist van het antwoord (meerdere juist: alles-of-niets) */
  antwoord: number
  /** 0–1: fractie juist van de verantwoording */
  verantwoording: number
  vorm: VerantwoordingsVorm
  /** misvattingen van de gekozen foute opties (rapport: terugkerende misvattingen; sessie: extra vragen) */
  mis?: string[]
}
