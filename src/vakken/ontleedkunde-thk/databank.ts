// De relatiedatabank: entiteiten en feiten als drietallen (subject, relatie, object), per hoofdstuk in databank/H*.json
// (formaat: databank/FORMAAT.md). Hier worden ze gevalideerd (Zod), samengevoegd en geïndexeerd.
// bouwDatabank is een zuivere functie: de tests kunnen er eigen data in steken.
import { z } from 'zod'

export const SOORTEN = ['bot', 'botonderdeel', 'opening', 'spier', 'zenuw', 'arterie', 'vene', 'lymfe', 'klep', 'ganglion', 'regio', 'wervel'] as const
export type SoortEntiteit = (typeof SOORTEN)[number]
export const SOORT_LABEL: Record<SoortEntiteit, string> = {
  bot: 'Bot', botonderdeel: 'Botonderdeel', opening: 'Opening', spier: 'Spier', zenuw: 'Zenuw', arterie: 'Arterie', vene: 'Vene', lymfe: 'Lymfe', klep: 'Hartklep', ganglion: 'Ganglion', regio: 'Regio of orgaan', wervel: 'Wervel',
}
export const RELATIES = ['loopt_door', 'innerveert', 'tak_van', 'origo', 'insertie', 'functie', 'soort_zenuw', 'mondt_uit_in', 'ligt_op_niveau', 'deel_van', 'articuleert_met', 'gevoel_van'] as const
export type Relatie = (typeof RELATIES)[number]
export const RELATIE_LABEL: Record<Relatie, string> = {
  loopt_door: 'Opening', innerveert: 'Innervatie', tak_van: 'Takken', origo: 'Origo', insertie: 'Insertie', functie: 'Functie', soort_zenuw: 'Soort zenuw',
  mondt_uit_in: 'Uitmonding', ligt_op_niveau: 'Niveau', deel_van: 'Onderdelen', articuleert_met: 'Gewrichten', gevoel_van: 'Gevoel (sensibel)',
}
export const REGIO_LABEL = { hoofdhals: 'Hoofd-hals', lichaam: 'Lichaam' } as const
export type Regio = keyof typeof REGIO_LABEL

/** Voorvoegsel van een id per soort (FORMAAT.md); `object` met zo'n voorvoegsel moet een entiteit zijn. */
export const VOORVOEGSEL: Record<SoortEntiteit, string> = {
  bot: 'bot-', botonderdeel: 'bd-', opening: 'op-', spier: 'm-', zenuw: 'n-', arterie: 'a-', vene: 'v-', lymfe: 'l-', klep: 'k-', ganglion: 'g-', regio: 'r-', wervel: 'w-',
}
const ID = /^(bot|bd|op|m|n|a|v|l|k|g|r|w)-[a-z0-9]+(-[a-z0-9]+)*$/
export const isEntiteitId = (x: string) => ID.test(x)

const tekst = z.string().trim().min(1)
export const EntiteitSchema = z.object({
  id: z.string().regex(ID, 'ongeldig entiteit-id'),
  naam: tekst,
  synoniemen: z.array(tekst).optional(),
  soort: z.enum(SOORTEN),
  regio: z.enum(['hoofdhals', 'lichaam']),
  hoofdstuk: z.string().regex(/^H[1-7]$/),
  bron: tekst,
  buitenExamen: z.boolean().optional(),
}).passthrough()
export const FeitSchema = z.object({
  id: z.string().regex(/^H[1-7]-f\d{3,4}$/),
  subject: z.string().regex(ID),
  relatie: z.enum(RELATIES),
  object: tekst,
  bron: tekst,
  letOp: z.string().optional(),
  teControleren: z.boolean().optional(),
  twijfel: z.string().optional(),
}).passthrough()
export const VerwarringSchema = z.object({ a: z.string().regex(ID), b: z.string().regex(ID), uitleg: tekst, bron: tekst }).passthrough()
export const RouteSchema = z.object({ id: z.string().regex(/^route-[a-z0-9-]+$/), titel: tekst, stappen: z.array(tekst).min(3), bron: tekst, teControleren: z.boolean().optional() }).passthrough()
export const StellingSchema = z.object({
  id: z.string().regex(/^H[1-7]-s\d{2,3}$/),
  stelling: tekst,
  waar: z.boolean(),
  uitleg: tekst,
  bron: tekst,
  callout: z.enum(['letop', 'ezelsbruggetje', 'cursusfout']),
  teControleren: z.boolean().optional(),
}).passthrough()
export const BestandSchema = z.object({
  hoofdstuk: z.string().regex(/^H[1-7]$/),
  entiteiten: z.array(EntiteitSchema),
  feiten: z.array(FeitSchema),
  verwarringen: z.array(VerwarringSchema).default([]),
  routes: z.array(RouteSchema).default([]),
  stellingen: z.array(StellingSchema).default([]),
})

export type Entiteit = z.infer<typeof EntiteitSchema>
export type Feit = z.infer<typeof FeitSchema>
export type Verwarring = z.infer<typeof VerwarringSchema>
export type Route = z.infer<typeof RouteSchema>
export type Stelling = z.infer<typeof StellingSchema>

/** Het "thuis"-hoofdstuk van een soort: bij dubbele entiteiten wint die versie (FORMAAT.md). */
const THUIS: Record<SoortEntiteit, string[]> = {
  bot: ['H1', 'H2'], botonderdeel: ['H1', 'H2'], opening: ['H1', 'H2'], wervel: ['H2', 'H1'], spier: ['H3', 'H4', 'H5'], arterie: ['H6'], vene: ['H6'], lymfe: ['H6'], klep: ['H6'],
  zenuw: ['H7'], ganglion: ['H7'], regio: [],
}

export type Databank = {
  entiteiten: Map<string, Entiteit>
  feiten: Feit[]
  verwarringen: Verwarring[]
  routes: Route[]
  stellingen: Stelling[]
  /** problemen die de validatie vond (leeg = in orde) */
  fouten: string[]
  /** wat niet fout is maar wel opvalt (dubbele entiteit met andere soort …) */
  meldingen: string[]
}

const normNaam = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim()

export function bouwDatabank(bestanden: unknown[]): Databank {
  const fouten: string[] = []
  const meldingen: string[] = []
  const delen: z.infer<typeof BestandSchema>[] = []
  for (const [i, b] of bestanden.entries()) {
    const r = BestandSchema.safeParse(b)
    if (!r.success) {
      fouten.push(`bestand ${i}: ${r.error.issues.slice(0, 5).map((x) => `${x.path.join('.')}: ${x.message}`).join('; ')}`)
      continue
    }
    delen.push(r.data)
  }
  delen.sort((a, b) => a.hoofdstuk.localeCompare(b.hoofdstuk))

  // entiteiten samenvoegen: thuisversie wint, synoniemen worden samengevoegd
  const entiteiten = new Map<string, Entiteit>()
  for (const d of delen)
    for (const e of d.entiteiten) {
      const oud = entiteiten.get(e.id)
      if (!oud) { entiteiten.set(e.id, { ...e, synoniemen: [...new Set(e.synoniemen ?? [])] }); continue }
      if (oud.soort !== e.soort) meldingen.push(`${e.id}: soort ${oud.soort} (${oud.hoofdstuk}) en ${e.soort} (${e.hoofdstuk})`)
      const thuis = THUIS[e.soort]
      const nieuwWint = thuis.includes(e.hoofdstuk) && !thuis.includes(oud.hoofdstuk)
      const basis = nieuwWint ? e : oud
      const ander = nieuwWint ? oud : e
      const syn = [...new Set([...(basis.synoniemen ?? []), ...(ander.synoniemen ?? []), ...(normNaam(ander.naam) !== normNaam(basis.naam) ? [ander.naam] : [])])]
      entiteiten.set(e.id, { ...basis, synoniemen: syn, buitenExamen: basis.buitenExamen || ander.buitenExamen || undefined })
    }

  const feiten: Feit[] = []
  const gezien = new Set<string>()
  const sleutels = new Set<string>()
  for (const d of delen)
    for (const f of d.feiten) {
      if (gezien.has(f.id)) fouten.push(`dubbel feit-id ${f.id}`)
      gezien.add(f.id)
      if (!f.id.startsWith(d.hoofdstuk + '-')) fouten.push(`${f.id}: id hoort bij ${d.hoofdstuk}`)
      if (!entiteiten.has(f.subject)) fouten.push(`${f.id}: subject ${f.subject} bestaat niet`)
      if (isEntiteitId(f.object) && !entiteiten.has(f.object)) fouten.push(`${f.id}: object ${f.object} bestaat niet`)
      if (!/^H[1-7] › ./.test(f.bron)) fouten.push(`${f.id}: bron "${f.bron}" heeft niet de vorm "H<n> › <kop>"`)
      if (f.subject === f.object) fouten.push(`${f.id}: subject = object`)
      // hetzelfde drietal twee keer (bv. in twee hoofdstukken) telt maar één keer
      const k = `${f.subject}|${f.relatie}|${isEntiteitId(f.object) ? f.object : normNaam(f.object)}`
      if (sleutels.has(k)) continue
      sleutels.add(k)
      feiten.push(f)
    }

  const verwarringen = delen.flatMap((d) => d.verwarringen).filter((v) => {
    const ok = entiteiten.has(v.a) && entiteiten.has(v.b) && v.a !== v.b
    if (!ok) fouten.push(`verwarring ${v.a}/${v.b}: entiteit bestaat niet`)
    return ok
  })
  const routes = delen.flatMap((d) => d.routes)
  const stellingen = delen.flatMap((d) => d.stellingen)
  for (const [lijst, naam] of [[routes.map((r) => r.id), 'route'], [stellingen.map((s) => s.id), 'stelling']] as const) {
    const dubbel = lijst.filter((x, i) => lijst.indexOf(x) !== i)
    for (const x of new Set(dubbel)) fouten.push(`dubbel ${naam}-id ${x}`)
  }
  for (const r of routes) if (new Set(r.stappen).size !== r.stappen.length) fouten.push(`${r.id}: twee keer dezelfde stap`)
  return { entiteiten, feiten, verwarringen, routes, stellingen, fouten, meldingen }
}

// ---------- de echte data ----------
const RUW = import.meta.glob('./databank/H*.json', { eager: true, import: 'default' }) as Record<string, unknown>
export const DB: Databank = bouwDatabank(Object.keys(RUW).sort().map((k) => RUW[k]))

export const naamVan = (id: string, db: Databank = DB) => db.entiteiten.get(id)?.naam ?? id
/** Alle namen waaronder een antwoord goed gerekend wordt. */
export const namenVan = (e: Entiteit) => [e.naam, ...(e.synoniemen ?? [])]
/** Object van een feit als tekst (entiteit → naam). */
export const objectTekst = (f: Pick<Feit, 'object'>, db: Databank = DB) => (isEntiteitId(f.object) ? naamVan(f.object, db) : f.object)
