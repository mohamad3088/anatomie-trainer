// Datamodel van het vak Histologie. Vraagvormen en hulpfuncties zijn die van celbiologie (basis.ts);
// het eindformaat is de gedeelde `Vraag`.
import { z } from 'zod'
import type { Rng } from '../../lib/questions'
import type { Moeilijkheid, Opgave as BasisOpgave } from '../celbiologie/types'

export type { Moeilijkheid, Optie, VraagVorm } from '../celbiologie/types'

export type Vaardigheid = 'herkennen' | 'structuur' | 'stellingen' | 'techniek' | 'volgorde'
export const VAARDIGHEDEN: Vaardigheid[] = ['herkennen', 'structuur', 'stellingen', 'techniek', 'volgorde']
export const VAARDIGHEID_LABEL: Record<Vaardigheid, string> = {
  herkennen: 'Herkennen op foto',
  structuur: 'Structuren aanduiden',
  stellingen: 'Stellingen en tabellen',
  techniek: 'Technieken (H1)',
  volgorde: 'Volgorde',
}

export const HOOFDSTUKKEN = [1, 3, 4, 5, 6, 7, 8, 9] as const
export type HoofdstukNr = (typeof HOOFDSTUKKEN)[number]
export const HOOFDSTUK_TITEL: Record<number, string> = {
  1: 'Methoden en technieken',
  3: 'Cel-cel- en cel-matrixinteracties',
  4: 'Epitheelweefsel',
  5: 'Klierweefsel',
  6: 'Bindweefsel, vet en kraakbeen',
  7: 'Beenweefsel',
  8: 'Spierweefsel',
  9: 'Zenuwweefsel',
}

// ---------- preparatenbank ----------
const rel = z.number().min(0).max(1)
export const PreparaatSchema = z.object({
  id: z.string(),
  bestand: z.string(),
  /** pixelafmetingen van het bestand */
  b: z.number().int().positive(),
  h: z.number().int().positive(),
  bron: z.string().min(1),
  /** 0 = werkzittingpreparaat (meerdere hoofdstukken) */
  hoofdstuk: z.number().int(),
  weefsel: z.string(),
  orgaan: z.string().optional(),
  kleuring: z.string().optional(),
  doorsnede: z.enum(['dwars', 'overlangs', 'schuin']).optional(),
  vergroting: z.enum(['laag', 'middel', 'hoog']).optional(),
  /** nummer van het werkzittingpreparaat */
  preparaat: z.number().int().optional(),
  /** foto van een poll uit de les */
  poll: z.boolean().optional(),
  examenfoto: z.string().optional(),
  /** false: niet gebruiken voor "Wat is dit?" */
  herken: z.boolean().optional(),
  structuren: z.array(z.object({ id: z.string(), x: rel, y: rel, r: rel.optional() })),
  maskers: z.array(z.object({ x: rel, y: rel, w: rel, h: rel })).optional(),
  labelsGeschat: z.boolean().optional(),
  teControleren: z.string().optional(),
})
export type Preparaat = z.infer<typeof PreparaatSchema>

export const WeefselSchema = z.object({
  id: z.string(),
  naam: z.string(),
  synoniemen: z.array(z.string()).optional(),
  /** familie: hieruit komen de eerste afleiders */
  groep: z.string(),
  hoofdstuk: z.number().int(),
  /** herkenningstekens, inclusief tips uit de les */
  kenmerken: z.array(z.string()).min(1),
  voorkomen: z.string().optional(),
  lijktOp: z.array(z.string()).optional(),
  sectie: z.string(),
  bron: z.string().min(1),
})
export type Weefsel = z.infer<typeof WeefselSchema>

export type Structuur = {
  id: string
  naam: string
  uitleg: string
  /** functie van de cel/structuur ("wat doet dit?") */
  functie?: string
  hoofdstuk: HoofdstukNr
  sectie: string
  /** structuren waarmee je ze kan verwarren */
  verwar?: string[]
}

// ---------- fotoweergave ----------
/** Een deterministische variant van een preparaatfoto (uitsnede, draai, spiegeling, tint). */
export type HistoBeeld = {
  prep: string
  bestand: string
  b: number
  h: number
  /** [x, y, breedte, hoogte] relatief aan het bestand */
  uitsnede: [number, number, number, number]
  rot: 0 | 90 | 180 | 270
  spiegel: boolean
  /** 0..1: lichte geelzweem zoals op sommige examenfoto's */
  tint: number
  markers?: { x: number; y: number; label: string }[]
  maskers?: { x: number; y: number; w: number; h: number }[]
  label?: string
  /** eerst een detail tonen, op vraag uitzoomen */
  detail?: [number, number, number, number]
  benaderd?: boolean
}

export type Opgave = Omit<BasisOpgave, 'visual' | 'figuur'> & { beelden?: HistoBeeld[] }

export type Generator = {
  /** begint met "hs:gen:" */
  id: string
  titel: string
  hoofdstuk: HoofdstukNr
  vaardigheid: Vaardigheid
  sectie: string
  bron?: string
  /** toont altijd een foto */
  foto?: boolean
  /** oefent een verwarringspaar */
  lookalike?: boolean
  klassieker?: boolean
  maak: (rng: Rng, moeilijkheid: Moeilijkheid) => Opgave
}

export type ExamenVraag = {
  /** zonder voorvoegsel; de kaart krijgt "hs:ex:<id>" */
  id: string
  /** waar de vraag voorkwam, bv. "jan2026a" */
  zittingen: string[]
  /** uit het oude curriculum */
  oud?: boolean
  hoofdstuk: HoofdstukNr
  vaardigheid: Vaardigheid
  klassieker?: boolean
  vraag: string
  sub?: string
  /** eerste optie met juist: true; "waarom" bij elke foute */
  opties: { tekst: string; juist?: boolean; waarom?: string }[]
  uitleg: string
  sectie: string
  vast?: boolean
  /** dia die het meest op de examenfoto lijkt */
  foto?: { prep: string; structuur?: string }
  /** opties gereconstrueerd omdat de reconstructie onvolledig is */
  aangevuld?: boolean
  teControleren?: string
}
