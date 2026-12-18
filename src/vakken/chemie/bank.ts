// De geïmporteerde vragenbank (scripts/chem/import.mjs → inhoud/*.json): handgeschreven vragen, oude examenvragen,
// stellingen, misvattingen en formulekaarten. Niet met de hand aanpassen: verbeter de bank en importeer opnieuw.
import formulesRuw from './inhoud/formules.json'
import handRuw from './inhoud/hand.json'
import misRuw from './inhoud/misvattingen.json'
import oudRuw from './inhoud/oud.json'
import stellingenRuw from './inhoud/stellingen.json'
import type { ChemHoofdstuk, Opgave } from './types'

export type BankVraag = { id: string; /** klassieker-thema uit de bank ("lechatelier", "pI" …) */ thema?: string; opgave: Opgave }
export type OudVraag = BankVraag & { zitting: string; nr: number; z2: string; onvolledigOvergeleverd: boolean }
export type Stelling = { id: string; hoofdstuk: ChemHoofdstuk; sectie: string; onderwerp: string; tekst: string; juist: boolean; waarom: string; misvatting?: string; bron: string; teControleren?: boolean }
export type Misvatting = { id: string; naam: string; uitleg: string; hoofdstuk: string; bron: string }
export type Formule = {
  id: string
  naam: string
  latex: string
  wanneer: string
  grootheden: { symbool: string; betekenis: string; eenheid: string }[]
  aannames: string[]
  /** alleen het PSE, de bufferformule en de kookpuntsverhoging krijg je op het examen */
  opExamen: boolean
  hoofdstuk: ChemHoofdstuk
  bron: string
}

export const HAND = handRuw as unknown as BankVraag[]
export const OUD = oudRuw as unknown as OudVraag[]
export const STELLINGEN = stellingenRuw as unknown as Stelling[]
export const MISVATTINGEN_BANK = misRuw as unknown as Misvatting[]
export const FORMULES = formulesRuw as unknown as Formule[]
