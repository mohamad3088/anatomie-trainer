// Zod-schema's voor de vragenbank in "3e bachelor/inleiding tot de anesthesiologie, heelkunde en intensieve geneeskunde/vragen"
// (formaat: vragen/FORMAAT.md daar). Onbekende extra velden blijven staan (passthrough).
// Gebruikt door scripts/zorg/import.mjs (nog niet gedraaid: de bank wordt nog geschreven) en de tests.
import { z } from 'zod'
import { VAARDIGHEDEN } from './types'

const tekst = z.string().min(1)
const onderdeel = z.enum(['ANE', 'HK', 'SEM', 'IZ', 'MULTI'])
const hoofdstuk = z.number().int().min(0).max(14)
const vaardigheid = z.enum(VAARDIGHEDEN)
const jaren = z.array(tekst).default([])
const z2 = z.array(z.number().int().min(1).max(130)).default([])
/** 0,5-stappen */
const gewicht = z.number().positive().refine((g) => Number.isInteger(g * 2), 'gewicht in stappen van 0,5')

/** Velden die overal kunnen (FORMAAT.md, "Velden die overal kunnen"). */
const basis = {
  id: z.string().regex(/^zt-/, 'id begint met zt-'),
  onderdeel,
  hoofdstuk,
  kop: tekst,
  vaardigheid: vaardigheid.optional(),
  tags: z.array(tekst).max(3).default([]),
  jaren,
  z2,
  herhaal: z.number().int().min(0).optional(),
  bron: tekst,
  teControleren: z.boolean().default(false),
}

function optiesKloppen(v: { id: string; opties: string[]; juist: number; waarom?: string[] }, ctx: z.RefinementCtx) {
  if (v.juist >= v.opties.length) ctx.addIssue({ code: 'custom', message: `${v.id}: juist (${v.juist}) buiten de opties` })
  if (new Set(v.opties.map((o) => o.trim())).size !== v.opties.length) ctx.addIssue({ code: 'custom', message: `${v.id}: opties niet verschillend` })
  if (v.waarom && v.waarom.length !== v.opties.length) ctx.addIssue({ code: 'custom', message: `${v.id}: waarom niet even lang als opties` })
}

// 1. MKV_<deel>.json
export const MkvSchema = z
  .object({ ...basis, vraag: tekst, opties: z.array(tekst).min(2).max(6), juist: z.number().int().min(0), waarom: z.array(tekst), uitleg: z.string().default('') })
  .passthrough()
  .superRefine(optiesKloppen)

// 2. STELLINGEN_<deel>.json
export const StellingSchema = z
  .object({
    ...basis,
    tekst,
    juist: z.boolean(),
    verbetering: z.string().optional(),
    afleiders: z.array(tekst).optional(),
    uitleg: z.string().default(''),
  })
  .passthrough()
  .superRefine((s, ctx) => {
    if (s.juist) return
    if (!s.verbetering?.trim()) ctx.addIssue({ code: 'custom', message: `${s.id}: foute stelling zonder verbetering` })
    if ((s.afleiders?.length ?? 0) < 3) ctx.addIssue({ code: 'custom', message: `${s.id}: foute stelling heeft 3 afleiders nodig` })
  })

// 3. KERNFEITEN_<deel>.json
export const KernfeitSchema = z.object({ ...basis, vraag: tekst, antwoord: tekst }).passthrough()

// 4. HOOFDVRAGEN.json (en de bouwstenen van kortopen-vragen)
export const BouwsteenSchema = z
  .object({
    id: tekst,
    kop: z.string().optional(),
    tekst,
    gewicht,
    /** AND van OR-groepen, kleine letters */
    trefwoorden: z.array(z.array(tekst).min(1)).default([]),
    bron: z.string().optional(),
  })
  .passthrough()

/** In casussen en korte open vragen mag de bouwsteen-id ontbreken (FORMAAT.md toont daar geen id). */
export const KortBouwsteenSchema = BouwsteenSchema.extend({ id: z.string().optional() })

const somGewicht = (b: { gewicht: number }[]) => Math.round(b.reduce((s, x) => s + x.gewicht, 0) * 2) / 2

export const HoofdvraagSchema = z
  .object({
    id: z.string().regex(/^zt-hv-/),
    onderdeel,
    hoofdstuk,
    vraag: tekst,
    varianten: z.array(tekst).default([]),
    jaren,
    z2,
    herhaal: z.number().int().min(0).optional(),
    skelet: z.array(tekst).min(2),
    bouwstenen: z.array(BouwsteenSchema).min(3),
    modelantwoord: tekst,
    bron: tekst,
    teControleren: z.boolean().default(false),
  })
  .passthrough()
  .superRefine((h, ctx) => {
    if (somGewicht(h.bouwstenen) !== 10) ctx.addIssue({ code: 'custom', message: `${h.id}: gewichten tellen op tot ${somGewicht(h.bouwstenen)}, niet 10` })
    for (const b of h.bouwstenen) if (b.kop && !h.skelet.includes(b.kop)) ctx.addIssue({ code: 'custom', message: `${b.id}: kop "${b.kop}" staat niet in het skelet` })
    if (new Set(h.bouwstenen.map((b) => b.id)).size !== h.bouwstenen.length) ctx.addIssue({ code: 'custom', message: `${h.id}: dubbele bouwsteen-id` })
  })

// 5. CASUSSEN.json
const casusBasis = { id: tekst, onderdeel, vraag: tekst, uitleg: z.string().default(''), bron: tekst }
const BELEID = ['stoppen', 'doorgeven', 'aanpassen', 'stressdosis', 'stoppen-overbruggen'] as const
export const CasusVraagSchema = z.discriminatedUnion('vorm', [
  z.object({ ...casusBasis, vorm: z.literal('mkv'), opties: z.array(tekst).min(2), juist: z.number().int().min(0), waarom: z.array(tekst) }).passthrough(),
  z
    .object({ ...casusBasis, vorm: z.literal('classificeer'), schaal: tekst, opties: z.array(tekst).min(2), juist: z.number().int().min(0), waarom: z.union([z.array(tekst), tekst]), aanvaardbaar: z.array(z.number().int()).optional() })
    .passthrough(),
  z
    .object({
      ...casusBasis,
      vorm: z.literal('medicatiebeleid'),
      middelen: z.array(z.object({ middel: tekst, beleid: z.enum(BELEID), dagen: z.string().nullable().optional(), reden: tekst, bron: z.string().optional() }).passthrough()).min(1),
    })
    .passthrough(),
  z.object({ ...casusBasis, vorm: z.literal('rangschik'), items: z.array(tekst).min(2) }).passthrough(),
  z.object({ ...casusBasis, vorm: z.literal('sorteer'), bakken: z.array(tekst).min(2), items: z.array(z.object({ tekst, bak: tekst })).min(2) }).passthrough(),
  z
    .object({
      ...casusBasis,
      vorm: z.literal('bloedgas'),
      waarden: z.record(z.string(), z.number()),
      stappen: z.array(z.object({ vraag: tekst, opties: z.array(tekst).min(2), juist: z.number().int().min(0), uitleg: z.string().default('') }).passthrough()).min(1),
    })
    .passthrough(),
  z.object({ ...casusBasis, vorm: z.literal('kortopen'), modelantwoord: tekst, bouwstenen: z.array(KortBouwsteenSchema).min(1), punten: z.number().positive().optional() }).passthrough(),
  z.object({ ...casusBasis, vorm: z.literal('getal'), antwoord: z.number(), marge: z.number().min(0), eenheid: z.string().default(''), uitwerking: z.string().default('') }).passthrough(),
])
export const CasusSchema = z
  .object({
    id: z.string().regex(/^zt-cs-/),
    titel: tekst,
    herkomst: z.enum(['examen', 'klinisch-college', 'les', 'variant']),
    jaren,
    z2,
    patient: tekst,
    voorgeschiedenis: z.array(z.string()).default([]),
    medicatie: z.array(z.string()).default([]),
    labo: z.record(z.string(), z.union([z.number(), z.string()])).default({}),
    stappen: z.array(z.object({ titel: tekst, onderdeel, info: z.string().default(''), vragen: z.array(CasusVraagSchema).min(1) }).passthrough()).min(1),
    bron: tekst,
    teControleren: z.boolean().default(false),
  })
  .passthrough()

// 6. HERKENNEN.json
export const HerkenSchema = z
  .object({
    id: z.string().regex(/^zt-hk-/),
    onderdeel,
    titel: tekst,
    doelen: z.array(tekst).min(2),
    items: z.array(z.object({ tekst, doel: tekst, waarom: z.string().optional(), bron: z.string().optional(), figuur: z.string().optional() }).passthrough()).min(1),
  })
  .passthrough()
  .superRefine((h, ctx) => {
    for (const i of h.items) if (!h.doelen.includes(i.doel)) ctx.addIssue({ code: 'custom', message: `${h.id}: doel "${i.doel}" staat niet in doelen` })
  })

// 7. MEDICATIE.json
export const MedicatieSchema = z
  .object({
    id: z.string().regex(/^zt-med-/),
    middel: tekst,
    klasse: z.string().optional(),
    standaard: z.enum(BELEID),
    dagen: z.string().nullable().optional(),
    reden: tekst,
    uitzonderingen: z.array(z.object({ situatie: tekst, beleid: tekst, reden: z.string().optional() }).passthrough()).default([]),
    bron: tekst,
  })
  .passthrough()

// 8. OUD.json en OUD_INDEX.json
export const OudSchema = z.union([
  MkvSchema.and(z.object({ soort: z.literal('mkv') })),
  StellingSchema.and(z.object({ soort: z.literal('stelling') })),
  KernfeitSchema.and(z.object({ soort: z.literal('kernfeit') })),
  z.object({ ...basis, soort: z.literal('kortopen'), vraag: tekst, modelantwoord: tekst, bouwstenen: z.array(KortBouwsteenSchema).min(1), punten: z.number().positive().default(2) }).passthrough(),
])
export const OudIndexSchema = z.array(
  z.object({ z2: z.number().int().min(1).max(130), jaren: z.array(z.string()).default([]), onderdeel, type: z.string(), ids: z.array(tekst).min(1) }).passthrough(),
)

export type Mkv = z.infer<typeof MkvSchema>
export type Stelling = z.infer<typeof StellingSchema>
export type Kernfeit = z.infer<typeof KernfeitSchema>
export type Hoofdvraag = z.infer<typeof HoofdvraagSchema>
export type Casus = z.infer<typeof CasusSchema>
export type CasusVraag = z.infer<typeof CasusVraagSchema>
export type Herken = z.infer<typeof HerkenSchema>
export type Medicatie = z.infer<typeof MedicatieSchema>
export type Oud = z.infer<typeof OudSchema>

/** De bestanden van de bank: patroon van de bestandsnaam → schema (gebruikt door scripts/zorg/import.mjs). */
export const BESTANDEN = {
  mkv: { patroon: /^MKV_[A-Za-z0-9_]+\.json$/, schema: MkvSchema },
  stellingen: { patroon: /^STELLINGEN_[A-Za-z0-9_]+\.json$/, schema: StellingSchema },
  kernfeiten: { patroon: /^KERNFEITEN_[A-Za-z0-9_]+\.json$/, schema: KernfeitSchema },
  hoofdvragen: { patroon: /^HOOFDVRAGEN\.json$/, schema: HoofdvraagSchema },
  casussen: { patroon: /^CASUSSEN\.json$/, schema: CasusSchema },
  herkennen: { patroon: /^HERKENNEN\.json$/, schema: HerkenSchema },
  medicatie: { patroon: /^MEDICATIE\.json$/, schema: MedicatieSchema },
  oud: { patroon: /^OUD\.json$/, schema: OudSchema },
} as const
export type BankSoort = keyof typeof BESTANDEN

/** data/bank.json zoals scripts/zorg/import.mjs die schrijft: per soort een lijst, plus de index van de oude vragen. */
export const BankSchema = z.object({
  bestanden: z.array(z.string()),
  mkv: z.array(MkvSchema),
  stellingen: z.array(StellingSchema),
  kernfeiten: z.array(KernfeitSchema),
  hoofdvragen: z.array(HoofdvraagSchema),
  casussen: z.array(CasusSchema),
  herkennen: z.array(HerkenSchema),
  medicatie: z.array(MedicatieSchema),
  oud: z.array(OudSchema),
  oudIndex: OudIndexSchema,
})
export type Bank = z.infer<typeof BankSchema>
