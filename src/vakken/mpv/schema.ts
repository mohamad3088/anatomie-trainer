// Zod-schema's van de vragenbank (2e bachelor/Medische praktijkvoering/vragen/FORMAAT.md). Gebruikt door
// scripts/mpv/import.mjs (controle bij het inlezen) en door bank.ts (type van data/bank.json).
import { z } from 'zod'
import { OPEN_TYPES, VAARDIGHEDEN } from './types'

const tekst = z.string().trim().min(1)
const hoofdstuk = z.number().int().min(0).max(14)

const Gemeen = {
  id: z.string().regex(/^mp-[a-z0-9-]+$/i, 'id begint met mp-'),
  hoofdstuk,
  kop: tekst,
  vaardigheid: z.enum(VAARDIGHEDEN),
  tags: z.array(z.string().min(1)).default([]),
  bron: tekst,
  teControleren: z.boolean().default(false),
  uitleg: z.string().default(''),
}

const VignetteBasis = z.object({
  ...Gemeen,
  vorm: z.enum(['een', 'kies', 'rangschik', 'sorteer']),
  casus: z.string().default(''),
  vraag: tekst,
  opties: z.array(tekst).min(3).max(10),
  juist: z.array(z.number().int().min(0)).default([]),
  volgorde: z.array(z.number().int().min(0)).nullable().default(null),
  bakken: z.array(tekst).nullable().default(null),
  bakVan: z.array(z.number().int().min(0)).nullable().default(null),
  waarom: z.array(z.string()),
})

type V = z.infer<typeof VignetteBasis>
/** Vorm-afhankelijke regels (FORMAAT.md §1). */
function vormRegels(v: V, ctx: z.RefinementCtx) {
  const n = v.opties.length
  const fout = (message: string, path: string) => ctx.addIssue({ code: 'custom', message, path: [path] })
  if (v.waarom.length !== n) fout(`waarom heeft ${v.waarom.length} items, opties ${n}`, 'waarom')
  if (new Set(v.opties.map((o) => o.toLowerCase())).size !== n) fout('twee opties zijn gelijk', 'opties')
  if (v.juist.some((i) => i >= n)) fout('index buiten de opties', 'juist')
  if ((v.vorm === 'een' || v.vorm === 'kies') && n < 4) fout('een keuzevraag heeft minstens 4 opties', 'opties')
  if (v.vorm === 'een' && v.juist.length !== 1) fout('"een" vraagt precies één juiste index', 'juist')
  if (v.vorm === 'kies' && (v.juist.length < 2 || new Set(v.juist).size !== v.juist.length)) fout('"kies" vraagt minstens twee verschillende juiste indexen', 'juist')
  if (v.vorm === 'rangschik') {
    const o = v.volgorde ?? []
    if (o.length !== n || new Set(o).size !== n || o.some((i) => i >= n)) fout('"rangschik": volgorde moet alle opties precies één keer bevatten', 'volgorde')
  }
  if (v.vorm === 'sorteer') {
    const b = v.bakken ?? []
    if (b.length < 2) fout('"sorteer" vraagt minstens twee bakken', 'bakken')
    if ((v.bakVan ?? []).length !== n || (v.bakVan ?? []).some((i) => i >= b.length)) fout('"sorteer": bakVan moet per optie een geldige bak geven', 'bakVan')
  }
}

export const VignetteSchema = VignetteBasis.superRefine(vormRegels)
export type Vignette = z.infer<typeof VignetteSchema>

export const OudSchema = VignetteBasis.extend({
  deel: z.enum(['B', 'C']),
  thema: tekst,
  jaren: z.array(z.string()).default([]),
  onzeker: z.boolean().default(false),
  z2: z.string().default(''),
}).superRefine(vormRegels)
export type Oud = z.infer<typeof OudSchema>

export const BouwsteenSchema = z.object({
  id: z.string().min(1),
  skelet: z.number().int().min(0),
  tekst,
  gewicht: z.number().positive(),
  trefwoorden: z.array(z.array(z.string())).default([]),
  bron: z.string().default(''),
})
export type Bouwsteen = z.infer<typeof BouwsteenSchema>

export const OpenSchema = z
  .object({
    id: z.string().regex(/^mp-[a-z0-9-]+$/i),
    type: z.enum(OPEN_TYPES),
    herkomst: z.enum(['examen', 'eigen']),
    jaren: z.array(z.string()).default([]),
    z2: z.string().default(''),
    casus: tekst,
    vraag: tekst,
    woordlimiet: z.number().int().positive(),
    skelet: z.array(tekst).min(2),
    bouwstenen: z.array(BouwsteenSchema).min(2),
    keuzes: z.array(z.object({ skelet: z.number().int().min(0), opties: z.array(tekst).min(2), juist: z.number().int().min(0), waarom: z.array(z.string()).optional() })).default([]),
    oorzaken: z.array(z.object({ tekst, graat: tekst })).default([]),
    modelantwoord: tekst,
    bron: tekst,
    teControleren: z.boolean().default(false),
    /** casus met een ander model dan de vier examentypes (bv. Gastmans en Denier, H8): wel oefenen, niet in het proefexamen */
    buitenModel: z.boolean().optional(),
  })
  .superRefine((o, ctx) => {
    for (const [i, b] of o.bouwstenen.entries()) if (b.skelet >= o.skelet.length) ctx.addIssue({ code: 'custom', message: `bouwsteen ${b.id}: skelet ${b.skelet} bestaat niet`, path: ['bouwstenen', i] })
    for (const [i, k] of o.keuzes.entries()) if (k.juist >= k.opties.length || k.skelet >= o.skelet.length) ctx.addIssue({ code: 'custom', message: 'keuze: juist of skelet buiten bereik', path: ['keuzes', i] })
  })
export type OpenVraag = z.infer<typeof OpenSchema>

export const FlashcardSchema = z.object({
  id: z.string().regex(/^mp-[a-z0-9-]+$/i),
  hoofdstuk,
  kop: tekst,
  tags: z.array(z.string()).default([]),
  vraag: tekst,
  antwoord: tekst,
  bron: tekst,
  teControleren: z.boolean().default(false),
})
export type Flashcard = z.infer<typeof FlashcardSchema>

export const ModelkaartSchema = z.object({
  id: z.string().regex(/^mp-[a-z0-9-]+$/i),
  naam: tekst,
  hoofdstuk,
  kop: tekst,
  wanneer: tekst,
  kern: z.array(tekst).min(1),
  valkuil: z.string().default(''),
  vraag: z.string().default(''),
  bron: tekst,
})
export type Modelkaart = z.infer<typeof ModelkaartSchema>

/** Welke bestanden in vragen/ bij welk schema horen. */
export const BESTANDEN = {
  vignettes: { patroon: /^VIGNETTES_.*\.json$/i, schema: VignetteSchema },
  oud: { patroon: /^OUD.*\.json$/i, schema: OudSchema },
  open: { patroon: /^OPEN.*\.json$/i, schema: OpenSchema },
  flashcards: { patroon: /^FLASHCARDS.*\.json$/i, schema: FlashcardSchema },
  modelkaarten: { patroon: /^MODELKAARTEN.*\.json$/i, schema: ModelkaartSchema },
} as const

export type Bank = {
  bestanden: string[]
  vignettes: Vignette[]
  oud: Oud[]
  open: OpenVraag[]
  flashcards: Flashcard[]
  modelkaarten: Modelkaart[]
}
