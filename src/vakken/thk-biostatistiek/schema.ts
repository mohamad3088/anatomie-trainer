// Tandheelkunde – Biostatistiek: Zod-schema's voor de vragenbank in bronnen/thk-biostat/vragen/ (formaat: FORMAAT.md
// daar, bindend) en voor de geïmporteerde data in data/*.json. Gebruikt door scripts/thk-biostat/import.mjs en de tests.
// Onbekende extra velden worden weggelaten (de import meldt ze).
import { z } from 'zod'
import { BLOKKEN, VAARDIGHEDEN } from './types'

const tekst = z.string().trim().min(1)
const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/, 'id: kleine letters, cijfers en koppeltekens')
const hoofdstuk = z.number().int().min(0).max(13)
const blok = z.enum(BLOKKEN)
const vaardigheid = z.enum(VAARDIGHEDEN)
const taal = z.enum(['nl', 'en']).default('nl')
const bron = z.string().regex(/^H\d+ › .+$/, 'bron moet "H<n> › kop" zijn')
const concepten = z.array(tekst).min(1).max(3)
const twijfelVelden = { teControleren: z.boolean().optional(), twijfel: z.string().optional() }

export const OptieSchema = z.object({ tekst, juist: z.boolean().optional(), waarom: z.string().trim().optional() })
export type BronOptie = z.infer<typeof OptieSchema>

/** 4 opties, precies 1 juist, alle verschillend, elke foute met een `waarom`. Geeft de fouten als tekst. */
export function optieFouten(opties: BronOptie[], aantal = 4): string[] {
  const f: string[] = []
  if (opties.length !== aantal) f.push(`${opties.length} opties in plaats van ${aantal}`)
  const juist = opties.filter((o) => o.juist === true).length
  if (juist !== 1) f.push(`${juist} juiste opties in plaats van 1`)
  const teksten = opties.map((o) => o.tekst.trim().toLowerCase())
  if (new Set(teksten).size !== teksten.length) f.push('twee opties zijn gelijk')
  for (const o of opties) if (o.juist !== true && !o.waarom) f.push(`foute optie zonder waarom: "${o.tekst.slice(0, 50)}"`)
  return f
}

export const VariantSchema = z.object({ stam: tekst, opties: z.array(OptieSchema), uitleg: tekst })

export const BankBronSchema = z.object({
  id,
  hoofdstuk,
  blok,
  vaardigheid,
  vorm: z.enum(['mc', 'foute-stelling', 'juiste-stelling']).default('mc'),
  taal,
  stam: tekst,
  opties: z.array(OptieSchema),
  uitleg: tekst,
  bron,
  concepten,
  verwar: z.string().optional(),
  oudId: z.string().optional(),
  vasteVolgorde: z.boolean().optional(),
  varianten: z.array(VariantSchema).default([]),
  ...twijfelVelden,
})

export const StellingBronSchema = z.object({
  id,
  hoofdstuk,
  blok,
  vaardigheid: vaardigheid.default('begrijpen'),
  onderwerp: tekst,
  bron,
  concepten,
  juist: z.array(tekst).min(3),
  fout: z.array(z.object({ tekst, waarom: tekst })).min(3),
  ...twijfelVelden,
})

export const DESIGNS = ['sr-ma', 'sr', 'ma', 'rct', 'cohort', 'case-control', 'cross-sectioneel', 'diagnostisch', 'case-report', 'expert'] as const
export type Design = (typeof DESIGNS)[number]
export const VRAAGTYPES = ['therapie', 'prognose', 'diagnose', 'etiologie'] as const
export type Vraagtype = (typeof VRAAGTYPES)[number]

export const ScenarioBronSchema = z.object({
  id,
  taal,
  tekst,
  design: z.enum(DESIGNS),
  vraagtype: z.enum(VRAAGTYPES),
  bias: z.array(tekst).default([]),
  hoofdstuk,
  blok,
  bron,
  concepten,
  verklapt: z.array(tekst).default([]),
  ...twijfelVelden,
})

const picoVelden = { P: tekst, I: tekst, C: tekst, O: tekst }
const pirtVelden = { P: tekst, I: tekst, R: tekst, T: tekst }
const picoBasis = {
  id,
  hoofdstuk,
  blok,
  vaardigheid: vaardigheid.default('begrijpen'),
  casus: tekst,
  vraagtype: z.enum(VRAAGTYPES).optional(),
  design: z.enum(DESIGNS).optional(),
  bron,
  concepten,
  oudId: z.string().optional(),
  ...twijfelVelden,
}
export const PicoBronSchema = z.discriminatedUnion('soort', [
  z.object({ ...picoBasis, soort: z.literal('pico'), ...picoVelden, fout: z.array(z.object({ ...picoVelden, waarom: tekst })).min(3) }),
  z.object({ ...picoBasis, soort: z.literal('pirt'), ...pirtVelden, fout: z.array(z.object({ ...pirtVelden, waarom: tekst })).min(3) }),
])

export const OudBronSchema = z.object({
  id,
  jaar: tekst,
  zitting: z.enum(['jan', 'herexamen', 'onbekend']),
  blok,
  nr: z.number().int().min(0),
  hoofdstuk,
  vaardigheid,
  vorm: z.string().optional(),
  type: z.string().optional(),
  stam: tekst,
  opties: z.array(OptieSchema),
  uitleg: tekst,
  bron,
  concepten,
  antwoordOnzeker: z.boolean().default(false),
  optiesAangevuld: z.boolean().default(false),
  reconstructieOnvolledig: z.boolean().default(false),
  klassieker: z.string().optional(),
  z2: z.string().optional(),
  verwar: z.string().optional(),
  opmerking: z.string().optional(),
  taal,
  buitenScope: z.boolean().optional(),
})

export const ConceptBronSchema = z.object({
  tag: id,
  naam: tekst,
  hoofdstuk,
  blok: z.union([blok, z.literal('algemeen')]),
  bron,
  verwar: z.array(z.string()).default([]),
})

/** Na de import: `bron` is vervangen door de sectie-id en de koptekst. */
type MetSectie<T> = Omit<T, 'bron'> & { sectie: string; kop: string }
export type BankVraag = MetSectie<z.infer<typeof BankBronSchema>>
export type StellingPool = MetSectie<z.infer<typeof StellingBronSchema>>
export type Scenario = MetSectie<z.infer<typeof ScenarioBronSchema>>
export type PicoCasus = MetSectie<z.infer<typeof PicoBronSchema>>
export type OudeVraag = MetSectie<z.infer<typeof OudBronSchema>>
export type Concept = MetSectie<z.infer<typeof ConceptBronSchema>>

/** De bestanden van de bank: naam (patroon) → schema en uitvoerbestand. */
export const BESTANDEN = {
  bank: { patroon: /^BANK_H(\d+)\.json$/, schema: BankBronSchema },
  stellingen: { patroon: /^STELLINGEN_H(\d+)\.json$/, schema: StellingBronSchema },
  scenarios: { patroon: /^SCENARIOS\.json$/, schema: ScenarioBronSchema },
  pico: { patroon: /^PICO\.json$/, schema: PicoBronSchema },
  oud: { patroon: /^OUD\.json$/, schema: OudBronSchema },
  concepten: { patroon: /^CONCEPTEN\.json$/, schema: ConceptBronSchema },
} as const
export type Soort = keyof typeof BESTANDEN
