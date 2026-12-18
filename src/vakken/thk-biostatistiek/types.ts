// Tandheelkunde – Biostatistiek: het gemeenschappelijke opgaveformaat. Elke vraag die de site toont (bankvraag,
// stellingen, designscenario, PICO, oude examenvraag en later de generatoren van fase 3b) wordt een `Opgave`.
// Staat volledig los van de andere vakken: niets importeren uit andere vakmappen.

export const BLOKKEN = ['vandamme', 'verbeke', 'molenberghs', 'verbakel', 'werkzitting'] as const
export type Blok = (typeof BLOKKEN)[number]
export const BLOK_LABEL: Record<Blok, string> = {
  vandamme: 'Vandamme (EBD, designs, bias)',
  verbeke: 'Verbeke (homeopathietest)',
  molenberghs: 'Molenberghs (theorie)',
  verbakel: 'Verbakel (RCT, review, diagnostiek)',
  werkzitting: 'Werkzittingen (SPSS)',
}
/** Kort label voor chips en keuzelijsten. */
export const BLOK_KORT: Record<Blok, string> = { vandamme: 'Vandamme', verbeke: 'Verbeke', molenberghs: 'Molenberghs', verbakel: 'Verbakel', werkzitting: 'Werkzittingen' }

export const VAARDIGHEDEN = ['herkennen', 'aflezen', 'rekenen', 'begrijpen'] as const
export type Vaardigheid = (typeof VAARDIGHEDEN)[number]
export const VAARDIGHEID_LABEL: Record<Vaardigheid, string> = {
  herkennen: 'Herkennen (design, bias, toets)',
  aflezen: 'Aflezen (SPSS-uitvoer, tabel, plot)',
  rekenen: 'Rekenen (hoofdrekenen, formule)',
  begrijpen: 'Begrijpen (stellingen, interpretatie)',
}

export type Taal = 'nl' | 'en'

export type OpgaveOptie = {
  tekst: string
  juist: boolean
  /** waarom deze optie fout is (bij elke foute optie) */
  waarom?: string
  /** korte vaste sleutel voor de verwarringsmatrix (`lab:<gekozen>@<juist>`); zonder sleutel: een slug van de tekst */
  sleutel?: string
}

export type Opgave = {
  /** kaart-id (tbs:…) */
  id: string
  /** unieke sleutel van deze variant binnen de kaart (onthouden in gezien.ts) */
  variant: string
  hoofdstuk: number
  blok: Blok
  vaardigheid: Vaardigheid
  /** markdown + $KaTeX$ + markdown-tabellen */
  stam: string
  visual?: { soort: string; data: unknown }
  opties: OpgaveOptie[]
  /** opties niet schudden (bv. oplopende getallen) */
  vasteVolgorde?: boolean
  uitleg: string
  /** sectie-id in de samenvatting (link "Lees dit na") */
  sectie: string
  /** koptekst van die sectie */
  kop: string
  concepten: string[]
  verwar?: string
  teControleren?: boolean
  twijfel?: string
  oudId?: string
  taal?: Taal
  /** groeps-id van een vraag die in meerdere jaren terugkwam */
  klassieker?: string
  /** korte omschrijving bovenaan de kaart (soort vraag) */
  label?: string
  /** de stam verklapt het antwoord (designscenario met verklappende woorden): label "makkelijk" */
  makkelijk?: boolean
  /** antwoord van een oude examenvraag niet zeker: oefenen mag, telt niet in de sessie */
  onzeker?: boolean
}

/** Een generator maakt telkens een nieuwe opgave (fase 3b). Kaart-id `tbs:gen:<id>`. */
export type Generator = {
  /** slug, stabiel (nooit hernoemen: voortgang) */
  id: string
  naam: string
  hoofdstuk: number
  blok: Blok
  vaardigheid: Vaardigheid
  concepten: string[]
  sectie: string
  maak: (rng: () => number) => Opgave
}

/** Blok bij een hoofdstuk (FORMAAT.md). */
export function blokVan(h: number): Blok {
  if (h === 4) return 'verbeke'
  if (h >= 5 && h <= 10) return 'molenberghs'
  if (h === 11 || h === 12) return 'verbakel'
  if (h === 13) return 'werkzitting'
  return 'vandamme'
}
