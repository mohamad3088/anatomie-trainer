// Brug tussen de gedeelde SessieRunner (lib/vakken.ts → maakVraagVoor) en de kaarten van MFP bloedsomloop.
// kaarten.ts registreert zich hier bij het laden; zo blijven de vragenbank en de oude examens (± 2 MB) in de luie
// chunk van het vak en niet in de hoofdbundel. Wie bloedkaarten in een SessieRunner zet, importeert eerst kaarten.ts
// (dat doen Oefenen en Oude examens; de sessie en het proefexamen van fase 4 moeten dat ook).
import type { KaartSpec, MaakOpties, Vraag } from '../../lib/questions'

type Maker = (spec: KaartSpec, opt: MaakOpties) => Vraag | null
let maker: Maker | null = null

export const zetBloedMaker = (m: Maker) => {
  maker = m
}
export const maakBloedVraag: Maker = (spec, opt) => maker?.(spec, opt) ?? null
