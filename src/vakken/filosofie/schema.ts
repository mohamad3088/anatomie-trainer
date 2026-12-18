// Zod-schema's voor de vragenbank van Filosofie (bank/*.json, formaat in bank/FORMAAT.md).
// bank.ts valideert de JSON hiermee bij het laden; filosofie.test.ts controleert daarnaast de verwijzingen
// (koppen, concepttags, families, gaten in de invulzinnen, …).
import { z } from 'zod'

const tekst = z.string().trim().min(1)
export const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const id = z.string().regex(ID, 'id: kleine letters, cijfers en koppeltekens')
/** FI1 … FI11 (FI0 heeft geen vragen) */
const hoofdstuk = z.string().regex(/^FI(?:[1-9]|1[01])$/, 'hoofdstuk FI1 … FI11')
/** "H<n> › <kop>" */
const bron = z.string().regex(/^H\d+ › .+$/, 'bron "H<n> › <kop>"')
const concepten = z.array(id).min(1).max(3)
const afleider = z.object({ tekst, waarom: tekst }).strict()
const twijfel = { teControleren: z.boolean().default(false), twijfel: z.string().optional() }

export const ZinSchema = z.object({ soort: z.enum(['definitie', 'voorbeeld', 'wie', 'context']), tekst, bron }).strict()

export const BegripSchema = z
  .object({
    id,
    begrip: tekst,
    varianten: z.array(tekst),
    lijst: z.boolean(),
    woorden: z.number().int().min(1),
    familie: id.nullable(),
    omschrijving: tekst,
    zinnen: z.array(ZinSchema).min(2),
    concepten,
    bron,
    ...twijfel,
  })
  .strict()

const stellingBasis = { id, tekst, reden: tekst, concepten, bron, uitleg: z.string(), ...twijfel }
export const StellingSchema = z.discriminatedUnion('juist', [
  z.object({ ...stellingBasis, juist: z.literal(true), redenAfleiders: z.array(afleider).length(3) }).strict(),
  z.object({ ...stellingBasis, juist: z.literal(false), foutWoord: tekst, correct: tekst, correctAfleiders: z.array(afleider).length(3) }).strict(),
])

export const BouwsteenSchema = z
  .object({ id, rol: z.enum(['kader', 'kern', 'besluit']), tekst, gewicht: z.number().positive(), trefwoorden: z.array(z.array(tekst).min(1)) })
  .strict()

export const EssaySchema = z
  .object({
    id,
    soort: z.enum(['overzicht', 'dicht', 'inzicht']),
    vraag: tekst,
    punten: z.number().positive(),
    bouwstenen: z.array(BouwsteenSchema).min(3).max(7),
    afleiders: z.array(afleider).min(3).max(5),
    model: tekst,
    concepten,
    bron,
    z2: z.string().nullable(),
    eigen: z.boolean(),
    ...twijfel,
  })
  .strict()

export const PlekSchema = z.object({ waarde: tekst, familie: id, ookJuist: z.array(tekst) }).strict()
export const UitspraakSchema = z.object({ id, tekst, plekken: z.record(z.string(), PlekSchema), concepten, bron }).strict()

export const HoofdstukBankSchema = z
  .object({
    hoofdstuk,
    begrippen: z.array(BegripSchema),
    stellingen: z.array(StellingSchema),
    essays: z.array(EssaySchema),
    uitspraken: z.array(UitspraakSchema),
  })
  .strict()

export const LijstRegelSchema = z
  .object({ hoofdstuk, lijst: tekst, begrippen: z.array(z.object({ id, begrip: tekst, varianten: z.array(tekst) }).strict()).min(1) })
  .strict()

export const DenkerSchema = z
  .object({
    id,
    naam: tekst,
    soort: z.enum(['denker', 'stroming']),
    hoofdstukken: z.array(hoofdstuk).min(1),
    standpunt: tekst,
    argumenten: z.array(tekst),
    kritiek: z.array(tekst),
    kernbegrippen: z.array(id),
    waarschuwing: tekst.nullable(),
    concepten,
    bron,
    ...twijfel,
  })
  .strict()

export const LidSchema = z.object({ naam: tekst, begrip: id.nullable(), waarden: z.array(tekst), kern: tekst }).strict()
export const FamilieSchema = z
  .object({ id, naam: tekst, hoofdstukken: z.array(hoofdstuk).min(1), dimensies: z.array(tekst), leden: z.array(LidSchema).min(2), valkuil: tekst, bron })
  .strict()

export const ArgumentSchema = z
  .object({
    id,
    titel: tekst,
    wie: id.nullable(),
    hoofdstuk,
    premissen: z.array(tekst).min(1),
    conclusie: tekst,
    tegen: z.array(z.object({ tekst, wie: id.nullable(), valtWeg: z.number().int().min(0).nullable() }).strict()),
    volgorde: z.array(tekst),
    concepten,
    bron,
    ...twijfel,
  })
  .strict()

export const ExperimentSchema = z
  .object({
    id,
    naam: tekst,
    bedenker: tekst.nullable(),
    hoofdstuk,
    beschrijving: tekst,
    wilAantonen: tekst,
    tegenPositie: tekst,
    afleidersAantonen: z.array(afleider).min(3),
    concepten,
    bron,
    ...twijfel,
  })
  .strict()

export const ToepassingSchema = z
  .object({
    id,
    label: tekst,
    vraag: tekst,
    opties: z.array(z.object({ tekst, juist: z.boolean(), waarom: tekst }).strict()).min(2).max(4),
    uitleg: tekst,
    concepten,
    bron,
    ...twijfel,
  })
  .strict()

export const ExamenVraagSchema = z
  .object({
    zitting: id,
    nr: z.number().int().min(1),
    vorm: z.enum(['invul', 'essay', 'stelling']),
    verwijst: id.nullable(),
    tekst,
    antwoord: tekst.optional(),
    varianten: z.array(tekst).optional(),
    woorden: z.number().int().min(1).optional(),
    uitleg: tekst.optional(),
    hoofdstuk,
    concepten,
    bron,
    z2: z.string().optional(),
    punten: z.number().positive().optional(),
    model: tekst.optional(),
    juist: z.boolean().optional(),
    reden: tekst.optional(),
    foutWoord: tekst.optional(),
    correct: tekst.optional(),
  })
  .strict()
export const ExamenSchema = z
  .object({ zittingen: z.array(z.object({ code: id, naam: tekst, bron: tekst }).strict()).min(1), vragen: z.array(ExamenVraagSchema) })
  .strict()

export const ConceptSchema = z.object({ tag: id, naam: tekst, soort: z.enum(['begrip', 'denker', 'stroming']), hoofdstuk, bron }).strict()

export type Zin = z.infer<typeof ZinSchema>
export type Begrip = z.infer<typeof BegripSchema>
export type Stelling = z.infer<typeof StellingSchema>
export type Essay = z.infer<typeof EssaySchema>
export type Uitspraak = z.infer<typeof UitspraakSchema>
export type Plek = z.infer<typeof PlekSchema>
export type HoofdstukBank = z.infer<typeof HoofdstukBankSchema>
export type LijstRegel = z.infer<typeof LijstRegelSchema>
export type Denker = z.infer<typeof DenkerSchema>
export type Familie = z.infer<typeof FamilieSchema>
export type Lid = z.infer<typeof LidSchema>
export type Argument = z.infer<typeof ArgumentSchema>
export type Experiment = z.infer<typeof ExperimentSchema>
export type Toepassing = z.infer<typeof ToepassingSchema>
export type ExamenVraag = z.infer<typeof ExamenVraagSchema>
export type Concept = z.infer<typeof ConceptSchema>
export type Afleider = z.infer<typeof afleider>
