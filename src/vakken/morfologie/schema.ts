// Zod-schema's voor de negen inhoudsbestanden van Morfologie der tanden (zie FORMAAT.md in deze map).
// Gebruikt door inhoud.ts (in de app) en scripts/validate_morf.ts (npm run validate).
import { z } from 'zod'

export const TAND_ID = /^t(1[1-8]|4[1-8]|5[1-5]|8[1-5])$/
const tandId = z.string().regex(TAND_ID, 'tand-id moet t11–t18, t41–t48, t51–t55 of t81–t85 zijn')
const rel = z.number().min(0).max(1)
const bron = z.string().min(1)
const twijfel = { teControleren: z.boolean().optional(), twijfel: z.string().optional() }

export const AANZICHTEN_TEKEN = ['V', 'L', 'M', 'O'] as const
const aanzichtTeken = z.enum(AANZICHTEN_TEKEN)
const aanzicht5 = z.enum(['V', 'L', 'M', 'D', 'O'])
export const HOOFDSTUK_CODES = ['MO0', 'MO1', 'MO2', 'MO3', 'MO4', 'MO5', 'MO6'] as const

/** Een lijst opties met precies één juiste. */
const opties = (min: number, max: number) =>
  z
    .array(z.object({ tekst: z.string().min(1), juist: z.boolean(), waarom: z.string().optional() }).strict())
    .min(min)
    .max(max)
    .refine((o) => o.filter((x) => x.juist).length === 1, 'precies één optie moet juist zijn')

// 1. tanden.json
export const TandSchema = z
  .object({
    id: tandId,
    fdi: z.number().int(),
    gebit: z.enum(['definitief', 'melk']),
    groep: z.enum(['snijtand', 'hoektand', 'premolaar', 'molaar', 'melkmolaar']),
    kaak: z.enum(['boven', 'onder']),
    naam: z.string().min(1),
    afk: z.string().min(1),
    kort: z.boolean().optional(),
    kern: z.string().min(1),
    wortels: z.number().int().min(1),
    wortelsVariant: z.string().optional(),
    cuspides: z.number().int().min(1).nullable(),
    cuspidesVariant: z.string().optional(),
    kenmerken: z.array(
      z
        .object({
          aanzicht: z.enum(['V', 'L', 'M', 'D', 'O', 'wortel', 'algemeen']),
          tekst: z.string().min(1),
          uitzondering: z.boolean().optional(),
          regel: z.string().optional(),
          bron,
        })
        .strict(),
    ),
    argumenten: z.array(z.string().min(1)),
    verwar: z.array(tandId),
    vergelijk: z
      .array(
        z
          .object({
            met: tandId,
            verschillen: z.array(z.object({ kenmerk: z.string(), deze: z.string(), ander: z.string(), bron }).strict()),
          })
          .strict(),
      )
      .optional(),
    tekening: z.string().optional(),
    figuren: z.array(z.string()).optional(),
    doorbraak: z.object({ van: z.number().min(0), tot: z.number().min(0), eenheid: z.enum(['maand', 'jaar']), bron }).strict().refine((d) => d.tot >= d.van, 'doorbraak: tot < van'),
    opvolger: tandId.optional(),
    voorganger: tandId.optional(),
    afmetingen: z
      .object({ kroon: z.number().positive(), wortel: z.number().positive(), mdMax: z.number().positive(), mdCerv: z.number().positive(), vlMax: z.number().positive(), vlCerv: z.number().positive(), curvM: z.number().min(0), curvD: z.number().min(0) })
      .strict()
      .optional(),
    ...twijfel,
  })
  .strict()
  .refine((t) => t.id === `t${t.fdi}`, { message: 'id moet t<fdi> zijn' })
  .refine((t) => (t.gebit === 'melk') === t.fdi >= 50, { message: 'gebit past niet bij het FDI-nummer' })
export type Tand = z.infer<typeof TandSchema>
export const TandenSchema = z.array(TandSchema)

// 2. kenmerken.json
export const KenmerkentabelSchema = z
  .object({
    kolommen: z.array(z.object({ id: z.string().min(1), naam: z.string().min(1), zin: z.string().includes('{w}'), vraag: z.string().includes('{w}'), groepen: z.array(z.string()).optional() }).strict()),
    cellen: z.array(z.object({ tand: tandId, kolom: z.string().min(1), waarde: z.string().min(1), uitzondering: z.boolean().optional(), bron, teControleren: z.boolean().optional() }).strict()),
  })
  .strict()
export type Kenmerkentabel = z.infer<typeof KenmerkentabelSchema>

// 3. regels.json
export const RegelSchema = z
  .object({ id: z.string().min(1), regel: z.string().min(1), uitzonderingen: z.array(z.object({ tanden: z.array(tandId), tekst: z.string().min(1) }).strict()), bron, kolom: z.string().optional() })
  .strict()
export type Regel = z.infer<typeof RegelSchema>
export const RegelsSchema = z.array(RegelSchema)

// 4. vragen.json
export const VraagSchema = z
  .object({
    id: z.string().min(1),
    soort: z.enum(['herkennen', 'regels', 'doorbraak', 'theorie']),
    hoofdstuk: z.enum(HOOFDSTUK_CODES),
    stam: z.string().min(1),
    beeld: z.string().optional(),
    opties: opties(4, 5),
    uitleg: z.string().min(1),
    bron,
    tanden: z.array(tandId).optional(),
    proefexamen: z.object({ dia: z.number().int(), volgorde: z.number().int() }).strict().optional(),
    z2: z.string().optional(),
    ...twijfel,
  })
  .strict()
export type Vraag = z.infer<typeof VraagSchema>
export const VragenSchema = z.array(VraagSchema)
/** Later: examenvragen.json (oude examens van Apollonia): hetzelfde formaat met de zitting erbij. Optioneel bestand. */
export const ExamenvraagSchema = VraagSchema.extend({ zitting: z.string().min(1) }).strict()
export type Examenvraag = z.infer<typeof ExamenvraagSchema>
export const ExamenvragenSchema = z.array(ExamenvraagSchema)

// 5. open.json
export const OpenVraagSchema = z
  .object({
    id: z.string().min(1),
    vraag: z.string().min(1),
    /** leeg bij een theorievraag over geen bepaalde tand (bv. Z2 C20) */
    tanden: z.array(tandId),
    /** pad onder public/figs-morf/ (herkenningsvraag met beeld, bv. pe-43); niet in FORMAAT.md maar door de vragenmaker gebruikt */
    beeld: z.string().optional(),
    teken: z.array(z.object({ tand: tandId, aanzichten: z.array(aanzichtTeken).min(1) }).strict()).optional(),
    model: z.string().min(1),
    checklist: z.array(z.object({ tekst: z.string().min(1), gewicht: z.number().positive(), aanzicht: z.enum(['V', 'L', 'M', 'O', 'algemeen']).optional() }).strict()).min(1),
    bron,
    proefexamen: z.object({ dia: z.number().int() }).strict().optional(),
    teControleren: z.boolean().optional(),
  })
  .strict()
  .refine((o) => Math.abs(o.checklist.reduce((s, c) => s + c.gewicht, 0) - 4) < 1e-6, { message: 'de gewichten van de checklist tellen niet op tot 4' })
export type OpenVraag = z.infer<typeof OpenVraagSchema>
export const OpenVragenSchema = z.array(OpenVraagSchema)

// 6. tekenen.json
export const TekenFicheSchema = z
  .object({
    tand: tandId,
    aanzichten: z.array(z.object({ aanzicht: aanzichtTeken, checklist: z.array(z.object({ tekst: z.string().min(1), bron, uitzondering: z.boolean().optional() }).strict()).min(1) }).strict()).min(1),
    pulpa: z.string().min(1),
  })
  .strict()
export type TekenFiche = z.infer<typeof TekenFicheSchema>
export const TekenenSchema = z.array(TekenFicheSchema)

// 7. leeftijd.json
export const LeeftijdsgevalSchema = z
  .object({
    id: z.string().min(1),
    leeftijdVan: z.number().min(0),
    leeftijdTot: z.number().min(0),
    aanwezig: z.array(z.number().int()),
    beeld: z.string().optional(),
    vraag: z.string().optional(),
    opties: opties(2, 6).optional(),
    redenering: z.string().min(1),
    bron,
    teControleren: z.boolean().optional(),
  })
  .strict()
  .refine((g) => g.leeftijdTot >= g.leeftijdVan, { message: 'leeftijdTot < leeftijdVan' })
export type Leeftijdsgeval = z.infer<typeof LeeftijdsgevalSchema>
export const LeeftijdSchema = z.array(LeeftijdsgevalSchema)

// 8. beelden.json
const vak = z.object({ x: rel, y: rel, w: rel, h: rel })
export const BeeldSchema = z
  .object({
    id: z.string().min(1),
    bestand: z.string().min(1),
    breedte: z.number().int().positive(),
    hoogte: z.number().int().positive(),
    tand: tandId,
    fdi: z.number().int(),
    aanzichten: z.array(aanzicht5).min(1),
    panelen: z.array(vak.extend({ aanzicht: aanzicht5, mesiaal: z.enum(['links', 'rechts', 'boven', 'onder']).optional() }).strict()),
    soort: z.enum(['foto', 'tekening', 'model', 'schema']),
    maskers: z.array(vak.strict()).optional(),
    spiegelbaar: z.boolean(),
    antwoordBron: z.enum(['les', 'dia', 'proefexamen', 'zelf']),
    uitleg: z.string().optional(),
    bron,
    moeilijkheid: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    teControleren: z.boolean().optional(),
  })
  .strict()
export type Beeld = z.infer<typeof BeeldSchema>
export const BeeldenSchema = z.array(BeeldSchema)

// 9. tekeningen.json
export const TekeningSchema = z
  .object({
    tand: tandId,
    bestand: z.string().min(1),
    breedte: z.number().int().positive(),
    hoogte: z.number().int().positive(),
    kaders: z.array(vak.extend({ aanzicht: aanzichtTeken }).strict()),
    grens: z.array(z.object({ aanzicht: z.enum(['V', 'L', 'M']), y: rel }).strict()).optional(),
    punten: z.array(z.object({ id: z.string().min(1), label: z.string().min(1), aanzicht: aanzichtTeken, x: rel, y: rel, straal: z.number().positive().optional(), bron }).strict()),
  })
  .strict()
export type Tekening = z.infer<typeof TekeningSchema>
export const TekeningenSchema = z.array(TekeningSchema)

/** Bestandsnaam (zonder .json) → schema. De volgorde is die van FORMAAT.md. */
export const SCHEMAS = {
  tanden: TandenSchema,
  kenmerken: KenmerkentabelSchema,
  regels: RegelsSchema,
  vragen: VragenSchema,
  open: OpenVragenSchema,
  tekenen: TekenenSchema,
  leeftijd: LeeftijdSchema,
  beelden: BeeldenSchema,
  tekeningen: TekeningenSchema,
} as const
export type InhoudNaam = keyof typeof SCHEMAS
export const INHOUD_NAMEN = Object.keys(SCHEMAS) as InhoudNaam[]

/** Lege waarde voor een bestand dat er (nog) niet is. */
export const LEEG: { [K in InhoudNaam]: z.infer<(typeof SCHEMAS)[K]> } = {
  tanden: [],
  kenmerken: { kolommen: [], cellen: [] },
  regels: [],
  vragen: [],
  open: [],
  tekenen: [],
  leeftijd: [],
  beelden: [],
  tekeningen: [],
}

export type Inhoud = typeof LEEG

/**
 * Verwijzingen tussen de bestanden: tand-id's bestaan, kolommen en regels bestaan, de proefexamen-volgorde is uniek.
 * `bestaat(pad)` zegt of een pad onder public/figs-morf/ bestaat (in de app niet nodig: dan altijd true).
 */
export function controleerVerwijzingen(d: Inhoud, bestaat: (pad: string) => boolean = () => true): string[] {
  const fouten: string[] = []
  const tanden = new Set(d.tanden.map((t) => t.id))
  const heeftTanden = tanden.size > 0
  const tand = (id: string, waar: string) => {
    if (heeftTanden && !tanden.has(id)) fouten.push(`${waar}: tand ${id} bestaat niet in tanden.json`)
  }
  const dubbel = (ids: string[], waar: string) => {
    const gezien = new Set<string>()
    for (const id of ids) {
      if (gezien.has(id)) fouten.push(`${waar}: dubbel id ${id}`)
      gezien.add(id)
    }
  }
  dubbel(d.tanden.map((t) => t.id), 'tanden')
  const regels = new Set(d.regels.map((r) => r.id))
  for (const t of d.tanden) {
    for (const v of t.verwar) tand(v, `tanden ${t.id}.verwar`)
    for (const v of t.vergelijk ?? []) tand(v.met, `tanden ${t.id}.vergelijk`)
    if (t.opvolger) tand(t.opvolger, `tanden ${t.id}.opvolger`)
    if (t.voorganger) tand(t.voorganger, `tanden ${t.id}.voorganger`)
    for (const k of t.kenmerken) if (k.regel && d.regels.length && !regels.has(k.regel)) fouten.push(`tanden ${t.id}: regel ${k.regel} bestaat niet in regels.json`)
    if (t.tekening && !bestaat(`fig/${t.tekening}`)) fouten.push(`tanden ${t.id}: tekening fig/${t.tekening} ontbreekt`)
    for (const f of t.figuren ?? []) if (!bestaat(`fig/${f}`)) fouten.push(`tanden ${t.id}: figuur fig/${f} ontbreekt`)
  }
  const kolommen = new Set(d.kenmerken.kolommen.map((k) => k.id))
  dubbel(d.kenmerken.kolommen.map((k) => k.id), 'kenmerken.kolommen')
  dubbel(d.kenmerken.cellen.map((c) => `${c.tand}/${c.kolom}`), 'kenmerken.cellen')
  for (const c of d.kenmerken.cellen) {
    tand(c.tand, `kenmerken ${c.kolom}`)
    if (!kolommen.has(c.kolom)) fouten.push(`kenmerken: kolom ${c.kolom} bestaat niet`)
  }
  dubbel(d.regels.map((r) => r.id), 'regels')
  for (const r of d.regels) {
    for (const u of r.uitzonderingen) for (const t of u.tanden) tand(t, `regels ${r.id}`)
    if (r.kolom && d.kenmerken.kolommen.length && !kolommen.has(r.kolom)) fouten.push(`regels ${r.id}: kolom ${r.kolom} bestaat niet`)
  }
  dubbel(d.vragen.map((v) => v.id), 'vragen')
  dubbel(d.vragen.filter((v) => v.proefexamen).map((v) => String(v.proefexamen!.volgorde)), 'vragen (proefexamen-volgorde)')
  for (const v of d.vragen) {
    for (const t of v.tanden ?? []) tand(t, `vragen ${v.id}`)
    if (v.beeld && !bestaat(v.beeld)) fouten.push(`vragen ${v.id}: beeld ${v.beeld} ontbreekt`)
  }
  dubbel(d.open.map((o) => o.id), 'open')
  for (const o of d.open) {
    for (const t of o.tanden) tand(t, `open ${o.id}`)
    for (const t of o.teken ?? []) tand(t.tand, `open ${o.id}.teken`)
    if (o.beeld && !bestaat(o.beeld)) fouten.push(`open ${o.id}: beeld ${o.beeld} ontbreekt`)
  }
  dubbel(d.tekenen.map((t) => t.tand), 'tekenen')
  for (const t of d.tekenen) tand(t.tand, 'tekenen')
  dubbel(d.leeftijd.map((g) => g.id), 'leeftijd')
  for (const g of d.leeftijd) if (g.beeld && !bestaat(g.beeld)) fouten.push(`leeftijd ${g.id}: beeld ${g.beeld} ontbreekt`)
  dubbel(d.beelden.map((b) => b.id), 'beelden')
  for (const b of d.beelden) {
    tand(b.tand, `beelden ${b.id}`)
    if (!bestaat(b.bestand)) fouten.push(`beelden ${b.id}: bestand ${b.bestand} ontbreekt`)
  }
  dubbel(d.tekeningen.map((t) => t.tand), 'tekeningen')
  for (const t of d.tekeningen) {
    tand(t.tand, 'tekeningen')
    if (!bestaat(`fig/${t.bestand}`)) fouten.push(`tekeningen ${t.tand}: bestand fig/${t.bestand} ontbreekt`)
  }
  return fouten
}
