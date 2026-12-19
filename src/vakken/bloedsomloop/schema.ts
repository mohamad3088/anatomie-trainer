// Zod-schema's van de vragenbank (../2e bachelor/MFP bloedsomloop/vragen/H*.json, formaat FORMAAT.md daar) en van de
// oude examens (OUD_KOPPELING.json). Puur: gebruikt door scripts/bloed/import.mjs, scripts/bloed/oud.mjs en de tests.
import { z } from 'zod'

export const VAARDIGHEDEN = ['feit', 'redeneren', 'rekenen', 'ecg', 'grafiek', 'anatomie-route'] as const
export const MC_SOORTEN = ['feit', 'niet', 'combi', 'casus', 'reken', 'mechanisme', 'valkuil'] as const
export const MARKERS = ['les', 'werkzitting', 'kennisclip', 'cursus', 'proefexamen', 'dia', 'aanvulling', ''] as const

const tekst = z.string().trim().min(1)
const basis = {
  id: z.string().regex(/^bl-h\d{1,2}-(mc|st|cs|open|kf)-[0-9a-z-]+$/),
  sectie: z.string().regex(/^bl\d{1,2}-[a-z0-9-]+$/),
  bron: tekst,
  vaardigheid: z.enum(VAARDIGHEDEN),
  klassieker: z.boolean().optional(),
  marker: z.enum(MARKERS).optional(),
  teControleren: z.boolean().optional(),
}
const vier = {
  opties: z.array(tekst).length(4),
  juist: z.number().int().min(0).max(3),
  waarom: z.array(z.string()).length(4),
  uitleg: tekst,
}
const uniekeOpties = (v: { id: string; opties: string[] }, ctx: z.RefinementCtx) => {
  if (new Set(v.opties.map((o) => o.trim().toLowerCase())).size !== v.opties.length) ctx.addIssue({ code: 'custom', message: `${v.id}: opties niet verschillend` })
}

export const McSchema = z.object({ ...basis, soort: z.enum(MC_SOORTEN), vraag: tekst, ...vier }).strict().superRefine(uniekeOpties)
export const StellingSchema = z.object({ ...basis, stelling: tekst, juist: z.boolean(), verbetering: tekst, uitleg: tekst }).strict()
export const DeelvraagSchema = z
  .object({ ...basis, id: z.string().regex(/^bl-h\d{1,2}-cs-\d+-[a-z]$/), bron: tekst.optional(), soort: z.enum(MC_SOORTEN).optional(), vraag: tekst, ...vier })
  .strict()
  .superRefine(uniekeOpties)
export const CasusSchema = z.object({ id: basis.id, sectie: basis.sectie, bron: tekst, titel: tekst, casus: tekst, marker: basis.marker, deelvragen: z.array(DeelvraagSchema).min(2).max(5) }).strict()
export const OpenSchema = z
  .object({ ...basis, vraag: tekst, punten: z.number().positive(), puntenlijst: z.array(z.object({ punt: tekst, gewicht: z.number().positive() }).strict()).min(2), modelantwoord: tekst, teken: tekst.optional() })
  .strict()
  .superRefine((v, ctx) => {
    const som = v.puntenlijst.reduce((a, p) => a + p.gewicht, 0)
    if (Math.abs(som - v.punten) > 1e-6) ctx.addIssue({ code: 'custom', message: `${v.id}: gewichten tellen op tot ${som}, niet tot ${v.punten} punten` })
  })
export const KernfeitSchema = z.object({ ...basis, voor: tekst, achter: tekst }).strict()

export const HoofdstukSchema = z
  .object({
    hoofdstuk: z.number().int().min(1).max(16),
    mc: z.array(McSchema),
    stellingen: z.array(StellingSchema),
    casussen: z.array(CasusSchema),
    open: z.array(OpenSchema),
    kernfeiten: z.array(KernfeitSchema),
  })
  .strict()

export const UitzonderingSchema = z.object({ sectie: basis.sectie, reden: tekst }).strict()

export type Mc = z.infer<typeof McSchema>
export type Stelling = z.infer<typeof StellingSchema>
export type Deelvraag = z.infer<typeof DeelvraagSchema>
export type Casus = z.infer<typeof CasusSchema>
export type Open = z.infer<typeof OpenSchema>
export type Kernfeit = z.infer<typeof KernfeitSchema>
export type BankHoofdstuk = z.infer<typeof HoofdstukSchema>
export type Uitzondering = z.infer<typeof UitzonderingSchema>

/**
 * Controleert de bank als geheel: schema per bestand, hoofdstuknummer = bestandsnaam, unieke id's (ook deelvragen),
 * id past bij het hoofdstuk, sectie bestaat, uitzonderingen verwijzen naar bestaande secties.
 * `bestanden`: bestandsnaam → geparste JSON. Geeft een lijst fouten (leeg = goed) en de gevalideerde hoofdstukken.
 */
export function controleerBank(bestanden: Record<string, unknown>, secties: Set<string>, uitzonderingen: Record<string, unknown> = {}) {
  const fouten: string[] = []
  const hoofdstukken: BankHoofdstuk[] = []
  const ids = new Map<string, string>()
  const zie = (id: string, waar: string) => {
    if (ids.has(id)) fouten.push(`${waar}: dubbele id ${id} (ook in ${ids.get(id)})`)
    else ids.set(id, waar)
  }
  for (const [naam, data] of Object.entries(bestanden).sort(([a], [b]) => a.localeCompare(b, 'nl', { numeric: true }))) {
    const r = HoofdstukSchema.safeParse(data)
    if (!r.success) {
      for (const i of r.error.issues.slice(0, 30)) {
        const pad = i.path
        const item = (data as Record<string, { id?: string }[]>)?.[pad[0] as string]?.[pad[1] as number]
        fouten.push(`${naam} ${pad.join('.')}${item?.id ? ` (${item.id})` : ''}: ${i.message}`)
      }
      continue
    }
    const h = r.data
    const verwacht = /H(\d+)\.json$/.exec(naam)?.[1]
    if (verwacht && Number(verwacht) !== h.hoofdstuk) fouten.push(`${naam}: hoofdstuk ${h.hoofdstuk} past niet bij de bestandsnaam`)
    const pre = `bl-h${h.hoofdstuk}-`
    const items: { id: string; sectie: string }[] = [...h.mc, ...h.stellingen, ...h.open, ...h.kernfeiten, ...h.casussen, ...h.casussen.flatMap((c) => c.deelvragen)]
    for (const it of items) {
      zie(it.id, naam)
      if (!it.id.startsWith(pre)) fouten.push(`${naam} ${it.id}: id hoort met ${pre} te beginnen`)
      if (!secties.has(it.sectie)) fouten.push(`${naam} ${it.id}: sectie ${it.sectie} bestaat niet in de samenvatting`)
    }
    for (const c of h.casussen) for (const d of c.deelvragen) if (!d.id.startsWith(`${c.id}-`)) fouten.push(`${naam} ${d.id}: deelvraag-id hoort met ${c.id}- te beginnen`)
    hoofdstukken.push(h)
  }
  const uit: Uitzondering[] = []
  for (const [naam, data] of Object.entries(uitzonderingen)) {
    const r = z.array(UitzonderingSchema).safeParse(data)
    if (!r.success) {
      fouten.push(`${naam}: ${r.error.issues[0]?.message ?? 'ongeldig'}`)
      continue
    }
    for (const u of r.data) {
      if (!secties.has(u.sectie)) fouten.push(`${naam}: uitzondering voor onbekende sectie ${u.sectie}`)
      if (uit.some((x) => x.sectie === u.sectie)) fouten.push(`${naam}: sectie ${u.sectie} staat dubbel in de uitzonderingen`)
      uit.push(u)
    }
  }
  return { fouten, hoofdstukken: hoofdstukken.sort((a, b) => a.hoofdstuk - b.hoofdstuk), uitzonderingen: uit }
}

// ---------- oude examens (OUD_KOPPELING.json) ----------
export const PARTIMS = ['fysiologie', 'biofysica', 'morfologie', 'hematologie'] as const
export const OUD_TYPES = ['mc', 'open', 'afbeelding', 'rekenvraag'] as const
export const OudBronSchema = z
  .object({
    id: z.string().regex(/^bl-ex-\d{4}-[12]-[A-Za-z0-9.-]+$/),
    jaar: z.string().regex(/^\d{4}-\d{4}$/),
    zit: z.union([z.literal(1), z.literal(2)]),
    n: tekst,
    deel: tekst,
    partim: z.enum(PARTIMS),
    type: z.enum(OUD_TYPES),
    onderwerp: z.string(),
    vraag: tekst,
    opties: z.array(tekst),
    letters: z.array(z.string()),
    juist: z.number().int().min(0).nullable(),
    uitwerking: tekst,
    hoofdstukken: z.array(z.string().regex(/^H\d{1,2}$/)),
    sectie: z.string().nullable(),
    onvolledig: z.boolean(),
    betwist: z.boolean(),
    optiesOnzeker: z.boolean(),
    beeldZonderAfbeelding: z.boolean(),
    trainer: z.object({ naam: z.string(), instelling: tekst }).strict().nullable(),
    klassieker: z.string().nullable(),
    z2Anker: z.string().optional(),
  })
  .strict()
  .superRefine((v, ctx) => {
    if (v.juist !== null && v.juist >= v.opties.length) ctx.addIssue({ code: 'custom', message: `${v.id}: juist ${v.juist} buiten de opties` })
    if (v.letters.length !== v.opties.length) ctx.addIssue({ code: 'custom', message: `${v.id}: letters en opties verschillen in aantal` })
  })
export type OudBron = z.infer<typeof OudBronSchema>
