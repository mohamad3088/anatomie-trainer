// De vragenbank van Ziekteleer spijsvertering zoals scripts/spijs/import.mjs ze schrijft (inhoud/*.json).
// Formaat van de bron: 3e bachelor/ziekteleer spijsvertering/vragen/FORMAAT.md. `sectie` vult het importscript in.
import type { Docent } from './inhoud'

export type Vaardigheid = 'diagnose' | 'onderzoek' | 'behandeling' | 'beeld' | 'getal' | 'niet' | 'mechanisme'
export const VAARDIGHEID_LABEL: Record<Vaardigheid, string> = {
  diagnose: 'Diagnose', onderzoek: 'Onderzoek', behandeling: 'Behandeling en beleid', beeld: 'Beeld', getal: 'Getallen en drempels', niet: 'Wat is NIET juist', mechanisme: 'Mechanisme',
}
export const VAARDIGHEDEN = Object.keys(VAARDIGHEID_LABEL) as Vaardigheid[]

export type VraagSoort = 'casus' | 'niet' | 'stelling' | 'combi' | 'begrip' | 'beeld' | 'getal' | 'mechanisme' | 'valkuil' | 'tabel' | 'volgorde'
export const VRAAGSOORT_LABEL: Record<VraagSoort, string> = {
  casus: 'Casus', niet: 'Wat is NIET juist', stelling: 'Stelling', combi: 'Combinatiestelling', begrip: 'Begrip', beeld: 'Beeld', getal: 'Getal', mechanisme: 'Mechanisme', valkuil: 'Valkuil', tabel: 'Tabel', volgorde: 'Volgorde',
}

export type BankVraag = {
  id: string
  hoofdstuk: number
  kop: string
  sectie: string
  soort: VraagSoort
  vaardigheid: Vaardigheid
  docent: Docent
  fiche: string
  /** bestandsnaam in public/figs-spijs/ of "" */
  beeld: string
  vraag: string
  opties: string[]
  juist: number
  waarom: string[]
  marker: string
  letop: string
  ezel: boolean
  /** "Z2 A1" of "Z2 I1.16": variant van een oude examenvraag */
  oudConcept: string
  /** id van de gekoppelde oude vraag (import.mjs) */
  oudId?: string
  /** waarschuwing: een label in het figuur verklapt het antwoord (maskers komen uit BEELDEN.json) */
  beeldLet?: string
  /** import.mjs: het label verklapt het antwoord en er is (nog) geen masker */
  beeldVerklapt?: boolean
  bron: string
  teControleren: boolean
}

export type Misvatting = { id: string; hoofdstuk: number; kop: string; sectie: string; fiche: string; misvatting: string; juist: string; waarom: string; letop: string; bron: string; teControleren: boolean }

export type Zitting = 'aug26' | 'jan26a' | 'jan26b' | 'aug25' | 'jan25a' | 'jan25b' | 'jan23' | 'jan21' | 'jan26c' | 'jan24oud' | 'laleman' | 'roskams'
/** volgorde = volgorde van de delen in Z2 (A–K) */
export const ZITTINGEN: { id: Zitting; deel: string; naam: string }[] = [
  { id: 'aug26', deel: 'A', naam: 'Herexamen augustus 2026' },
  { id: 'jan26a', deel: 'B', naam: 'Januari 2026, moment 1 (9 januari)' },
  { id: 'jan26b', deel: 'C', naam: 'Januari 2026, moment 2 (14 januari)' },
  { id: 'aug25', deel: 'D', naam: 'Herexamen augustus 2025' },
  { id: 'jan25a', deel: 'E', naam: 'Januari 2025, moment 1' },
  { id: 'jan25b', deel: 'F', naam: 'Januari 2025, moment 2' },
  { id: 'jan23', deel: 'G', naam: 'Januari 2023' },
  { id: 'jan21', deel: 'H', naam: 'Januari 2021' },
  { id: 'jan26c', deel: 'I', naam: 'Januari 2026, andere reeks' },
  { id: 'jan24oud', deel: 'J', naam: 'Januari 2024 (oud curriculum)' },
  { id: 'laleman', deel: 'K', naam: 'Voorbeeldvragen Laleman' },
  { id: 'roskams', deel: '', naam: 'Roskams-vragen, Drive, jaar onbekend' },
]

/** examenperiode van een zitting (twee momenten in dezelfde januari = één periode, zoals in de examenanalyse);
 *  voorbeeldvragen (Laleman, Roskams) zijn geen periode en tellen niet mee voor "klassieker" */
export const PERIODE: Record<Zitting, string | null> = {
  aug26: 'aug26', jan26a: 'jan26', jan26b: 'jan26', jan26c: 'jan26', aug25: 'aug25', jan25a: 'jan25', jan25b: 'jan25', jan24oud: 'jan24', jan23: 'jan23', jan21: 'jan21', laleman: null, roskams: null,
}

export type OudeVraag = {
  id: string
  zitting: Zitting
  zittingNaam: string
  nr: number
  /** verwijzing naar Z2 (bv. "Z2 B12") als die er is */
  z2?: string
  /** 0 = niet aan een hoofdstuk te koppelen */
  hoofdstuk: number
  kop: string
  sectie: string
  docent: Docent | ''
  vaardigheid: Vaardigheid
  fiche: string
  vraag: string
  /** leeg = geen gereconstrueerde opties: "toon antwoord"-kaart */
  opties: string[]
  /** null = antwoord niet zeker: ook een "toon antwoord"-kaart */
  juist: number | null
  waarom: string[]
  antwoord: string
  beeld: string
  beeldBeschrijving: string
  betwist: boolean
  concept: string
  bron: string
}

export type Fiche = {
  id: string
  naam: string
  synoniemen: string[]
  orgaan: string
  docenten: Docent[]
  hoofdstukken: number[]
  familie: string[]
  sectieIds: string[]
  bron: string
  teControleren: boolean
  [veld: string]: unknown
}

export type Data = { vragen: BankVraag[]; misvattingen: Misvatting[]; oud: OudeVraag[]; fiches: Fiche[] }

// ---------- OEFENINGEN_H*.json (matrixtrainer) en ALGORITMES.json (beslisbomen) ----------
type OefBasis = { id: string; hoofdstuk: number; kop: string; sectie: string; titel: string; uitleg: string; bron: string; teControleren: boolean }
export type Oefening =
  | (OefBasis & { type: 'tabel'; kolommen: string[]; rijen: string[][] })
  | (OefBasis & { type: 'koppel'; paren: { links: string; rechts: string }[] })
  | (OefBasis & { type: 'volgorde'; items: string[] })

export type AlgOptie = { tekst: string; naar?: string; juist: boolean; uitleg: string }
export type AlgStap = { situatie: string; vraag?: string; einde?: boolean; conclusie?: string; opties?: AlgOptie[] }
export type Algoritme = { id: string; titel: string; hoofdstukken: number[]; fiches: string[]; start: string; stappen: Record<string, AlgStap>; sectieIds: string[]; bron: string; teControleren: boolean }
