// Zod-schema's voor de vragenbank in 3e bachelor/Epidemiologie/vragen (formaat: vragen/FORMAAT.md daar).
// Onbekende extra velden blijven staan (passthrough); onbekende concepttags zijn een waarschuwing, geen fout.
import { z } from 'zod'
import { VAARDIGHEDEN } from './concepten'

const tekst = z.string().min(1)
const vier = z.array(tekst).length(4)
const vaardigheid = z.enum(VAARDIGHEDEN)
const hoofdstuk = z.number().int().min(0).max(8)

const vraagVelden = {
  id: tekst,
  hoofdstuk,
  kop: tekst,
  vaardigheid,
  tags: z.array(tekst).min(1).max(3),
  soort: z.string().optional(),
  vraag: tekst,
  opties: vier,
  juist: z.number().int().min(0).max(3),
  waarom: vier,
  verklappend: z.array(tekst).optional(),
  as: z.string().optional(),
  verwarring: z.array(tekst).optional(),
  letop: z.string().regex(/^EP\d-LO\d+$/).optional(),
  marker: z.string().optional(),
  bron: tekst,
  teControleren: z.boolean().optional(),
}

const uniekeOpties = (v: { id: string; opties: string[] }, ctx: z.RefinementCtx) => {
  if (new Set(v.opties.map((o) => o.trim())).size !== 4) ctx.addIssue({ code: 'custom', message: `${v.id}: opties niet verschillend` })
}

export const BankVraagSchema = z.object(vraagVelden).passthrough().superRefine(uniekeOpties)

export const StellingPoolSchema = z
  .object({
    id: tekst,
    hoofdstuk,
    kop: tekst,
    tags: z.array(tekst).min(1).max(3),
    concept: tekst,
    juist: z.array(tekst).min(1),
    fout: z.array(z.object({ tekst, waarom: tekst })).min(1),
    bron: tekst,
    teControleren: z.boolean().optional(),
  })
  .passthrough()

export const SjabloonSchema = z
  .object({
    id: tekst,
    vaardigheid: z.enum(['design', 'bias', 'hill', 'rothman', 'screening-bias']),
    antwoord: tekst,
    tekst,
    vraag: z.string().optional(),
    slots: z.record(z.string(), z.array(tekst).min(1)).default({}),
    verklappend: z.array(tekst).min(1),
    assen: z.record(z.string(), z.string()).default({}),
    uitleg: tekst,
    verwarring: z.array(tekst).default([]),
    /** labels die bij dit sjabloon (gedeeltelijk) verdedigbaar zijn: nooit als afleider */
    nietAlsAfleider: z.array(tekst).default([]),
    contrast: z.string().optional(),
    valkuil: z.string().optional(),
    tags: z.array(tekst).min(1).max(3),
    bron: tekst,
    teControleren: z.boolean().optional(),
  })
  .passthrough()

export const MisvattingSchema = z
  .object({ id: tekst, hoofdstuk, kop: tekst, tags: z.array(tekst).min(1).max(3), misvatting: tekst, juist: tekst, waarom: tekst, letop: z.string().optional(), bron: tekst, teControleren: z.boolean().optional() })
  .passthrough()

export const FlashcardSchema = z.object({ id: tekst, hoofdstuk, kop: tekst, tags: z.array(tekst).min(1).max(3), voor: tekst, achter: tekst, bron: tekst }).passthrough()

export const KoppelSchema = z
  .object({
    id: tekst,
    hoofdstuk,
    kop: tekst,
    titel: tekst,
    doelen: z.array(tekst).min(2),
    items: z.array(z.object({ tekst, doel: tekst, waarom: tekst, bron: z.string().optional() }).passthrough()).min(1),
  })
  .passthrough()
  .superRefine((k, ctx) => {
    for (const i of k.items) if (!k.doelen.includes(i.doel)) ctx.addIssue({ code: 'custom', message: `${k.id}: doel "${i.doel}" staat niet in doelen` })
  })

export const ArtikelSchema = z
  .object({
    id: tekst,
    design: tekst,
    titel: tekst,
    titelOpties: vier.optional(),
    abstract: tekst,
    methode: z.string().default(''),
    tabel: z.string().default(''),
    beperkingen: z.array(tekst).default([]),
    leesstappen: z.array(z.object({ stap: tekst, hint: z.string().default(''), antwoord: tekst })).default([]),
    vragen: z.array(BankVraagSchema).min(1),
    bron: tekst,
    teControleren: z.boolean().optional(),
  })
  .passthrough()

export const OudSchema = z
  .object({
    id: tekst,
    deel: z.enum(['A', 'B', 'C', 'D']),
    nr: z.number().int(),
    herkomst: tekst,
    hoofdstuk,
    kop: tekst,
    vaardigheid,
    tags: z.array(tekst).min(1).max(3),
    vraag: tekst,
    opties: vier,
    juist: z.number().int().min(0).max(3).nullable(),
    waarom: vier,
    onzeker: z.boolean().default(false),
    onzekerReden: z.string().default(''),
    klassieker: z.number().int().min(1).default(1),
    marker: z.string().optional(),
    bron: tekst,
  })
  .passthrough()
  .superRefine(uniekeOpties)
  .superRefine((v, ctx) => {
    if (v.juist === null && !v.onzeker) ctx.addIssue({ code: 'custom', message: `${v.id}: geen juist antwoord maar niet onzeker` })
    if (v.onzeker && !v.onzekerReden.trim()) ctx.addIssue({ code: 'custom', message: `${v.id}: onzeker zonder onzekerReden` })
  })

/** TAART_H3.json: eigen taartmodellen met vaste vragen. */
export const TaartSchema = z
  .object({
    id: tekst,
    hoofdstuk,
    kop: tekst,
    tags: z.array(tekst).min(1).max(3),
    titel: tekst,
    ziekte: z.string().default(''),
    taarten: z.array(z.object({ naam: tekst, componenten: z.array(tekst).min(1) })).min(1),
    uitleg: z.string().default(''),
    vragen: z.array(z.object({ id: tekst, vraag: tekst, opties: vier, juist: z.number().int().min(0).max(3), waarom: vier, antwoord: z.string().default('') }).passthrough()).min(1),
    bron: z.string().default('H3 › Voldoende oorzaken en componentoorzaken (het taartmodel)'),
    teControleren: z.boolean().optional(),
  })
  .passthrough()

export const Artikel2026Schema = z
  .object({
    id: tekst,
    titel: tekst,
    examen: z.string().default(''),
    opmerking: z.string().default(''),
    samenvatting: z.record(z.string(), z.string()),
    leesstappen: z.array(z.object({ stap: tekst, hint: z.string().default(''), antwoord: tekst })).default([]),
    /** id's van oude examenvragen (OUD.json) */
    vragen: z.array(tekst),
    bron: tekst,
    teControleren: z.boolean().optional(),
  })
  .passthrough()

export const BankSchema = z.object({
  vragen: z.array(BankVraagSchema),
  stellingen: z.array(StellingPoolSchema),
  antwoorden: z.record(z.string(), z.record(z.string(), tekst)),
  lijsten: z.record(z.string(), z.array(z.record(z.string(), z.string()))),
  sjablonen: z.array(SjabloonSchema),
  misvattingen: z.array(MisvattingSchema),
  flashcards: z.array(FlashcardSchema),
  koppel: z.array(KoppelSchema),
  taart: z.array(TaartSchema),
  artikels: z.array(ArtikelSchema),
  oud: z.array(OudSchema),
  artikel2026: Artikel2026Schema.nullable(),
  bestanden: z.array(z.string()),
})

export type BankVraag = z.infer<typeof BankVraagSchema>
export type StellingPool = z.infer<typeof StellingPoolSchema>
export type Sjabloon = z.infer<typeof SjabloonSchema>
export type Misvatting = z.infer<typeof MisvattingSchema>
export type Flashcard = z.infer<typeof FlashcardSchema>
export type Koppel = z.infer<typeof KoppelSchema>
export type Artikel = z.infer<typeof ArtikelSchema>
export type OudVraag = z.infer<typeof OudSchema>
export type Bank = z.infer<typeof BankSchema>
export type Taart = z.infer<typeof TaartSchema>
export type Artikel2026 = z.infer<typeof Artikel2026Schema>
export const LEGE_BANK: Bank = { vragen: [], stellingen: [], antwoorden: {}, lijsten: {}, sjablonen: [], misvattingen: [], flashcards: [], koppel: [], taart: [], artikels: [], oud: [], artikel2026: null, bestanden: [] }
