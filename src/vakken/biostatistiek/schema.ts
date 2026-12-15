// Zod-schema's voor de examenbank (2e bachelor/Biostatistiek/vragen). Zie voorstellen/plan_biostatistiek.md.
import { z } from 'zod'
import { CONCEPT_TAGS } from './concepten'

const concept = z.enum(CONCEPT_TAGS)

export const KaartSchema = z
  .object({
    id: z.string().regex(/^bs-[A-Za-z0-9-]+$/),
    stam: z.string().min(1),
    opties: z.array(z.string().min(1)).length(4),
    antwoord: z.number().int().min(0).max(3),
    uitleg: z.string().min(1),
    waaromFout: z.array(z.string()).length(4),
    hoofdstuk: z.number().int().min(1).max(13),
    sectie: z.string().min(1),
    concept: z.array(concept).min(1).max(2),
    type: z.enum(['beslis', 'uitvoer', 'uitspraak', 'reken', 'casus']),
    deel: z.enum(['theorie', 'werkzitting']),
    bron: z.string().min(1),
    onzeker: z.boolean(),
    bijOnzeker: z.string().default(''),
    teControleren: z.boolean(),
    negatief: z.boolean(),
  })
  .superRefine((k, ctx) => {
    if (new Set(k.opties).size !== 4) ctx.addIssue({ code: 'custom', message: `${k.id}: opties niet verschillend` })
    if (k.onzeker && !k.bijOnzeker.trim()) ctx.addIssue({ code: 'custom', message: `${k.id}: onzeker zonder bijOnzeker` })
  })

export const BankSchema = z.object({ vragen: z.array(KaartSchema) })

const stelling = z.object({ tekst: z.string().min(1), waarom: z.string() })
export const GroepSchema = z.object({
  id: z.string().regex(/^bs-m-[A-Za-z0-9-]+$/),
  concept,
  hoofdstuk: z.number().int().min(1).max(13),
  sectie: z.string().min(1),
  juist: z.array(stelling).min(1),
  fout: z.array(stelling).min(1),
  bron: z.string().min(1),
  teControleren: z.boolean().optional(),
})
export const MisvattingenSchema = z.object({ groepen: z.array(GroepSchema) })

export const CasusSchema = z.object({
  id: z.string().regex(/^bs-c-[A-Za-z0-9-]+$/),
  titel: z.string().min(1),
  tekst: z.string().min(1),
  hoofdstuk: z.number().int().min(1).max(13),
  vragen: z.array(KaartSchema).min(1),
})
export const CasussenSchema = z.object({ casussen: z.array(CasusSchema) })

export type Kaart = z.infer<typeof KaartSchema>
export type Groep = z.infer<typeof GroepSchema>
export type Casus = z.infer<typeof CasusSchema>
