// Alle kaarten van Morfologie der tanden. Kaart-id's (nooit hernoemen: voortgang), zie FORMAAT.md:
//   mo:v:<vraag-id>            vaste vraag (vragen.json)              mo:ex:<id>   oude examenvraag (examenvragen.json, optioneel)
//   mo:open:<id>               open (teken)vraag (open.json)          mo:herk:<tand>  herkennen (beelden van die tand)
//   mo:stel:<tand>             stellingen/uitzonderingen per tand     mo:door:<tand>  doorbraakdrill per tand
//   mo:fdi:<soort>             FDI-drill                              mo:teken:<tand>:<aanzicht>  tekenen in kaders
//   mo:gen:<generator>         leeftijdsgeneratoren (leeftijd-*) en de vaste leeftijdsgevallen (mo:gen:<geval-id>, lf-…)
// FSRS per kaart: elke kaart is één concept met een eigen schema; generatorkaarten tonen telkens een nieuwe variant.
import type { KaartSpec, Rng, Soort } from '../../lib/questions'
import { mulberry32, shuffle } from '../../lib/questions'
import { geval, doorbraakDrill, LEEFTIJD_GENERATOREN } from './gen/doorbraak'
import { FDI_SOORTEN, fdiVraag, type FdiSoort } from './gen/fdi'
import { herkenMc, maakHerkenning, type Herkenning } from './gen/herkennen'
import { maakStelling, Tabel, variantenVoor, type StelVariant } from './gen/stellingen'
import { EXAMENVRAGEN, INHOUD, TAND } from './inhoud'
import { hoofdstukVanTand, type Opgave, type VraagSoort } from './opgave'
import type { Beeld, Examenvraag, Inhoud, Tand, Vraag } from './schema'

export const MORF_TYPE = 'morf' as const
export type Vorm = 'mc' | 'herk' | 'teken' | 'open' | 'klik'

export type MorfSpec = KaartSpec & {
  vorm: Vorm
  vraagSoort: VraagSoort
  titel: string
  /** tandgroepen en gebit waarover de kaart gaat (filters) */
  groepen: Tand['groep'][]
  gebit: Tand['gebit'][]
  tand?: string
  aanzicht?: string
  teControleren: boolean
  /** plaats in het proefexamen 10-12-2026 */
  proef?: number
  zitting?: string
  /** moeilijkheden die voor deze kaart bestaan (herkennen: van de beelden) */
  moeilijkheid: number[]
}

const spec = (s: Omit<MorfSpec, 'type' | 'prof' | 'soort' | 'fsrs'>): MorfSpec => ({ ...s, type: MORF_TYPE, prof: 'Peumans', soort: s.vraagSoort as unknown as Soort, fsrs: true })
const tandInfo = (ids: string[]) => {
  const ts = ids.map((i) => TAND.get(i)).filter((x): x is Tand => !!x)
  return { groepen: [...new Set(ts.map((t) => t.groep))], gebit: [...new Set(ts.map((t) => t.gebit))] }
}
const ALLE_GEBIT: Tand['gebit'][] = ['definitief', 'melk']

export function bouwKaarten(d: Inhoud, examen: Examenvraag[] = []) {
  const T = new Tabel(d)
  const types = d.tanden.filter((t) => !t.kort)
  const specs: MorfSpec[] = []
  const vast = (v: Vraag | Examenvraag, id: string) =>
    specs.push(spec({ id, vorm: 'mc', vraagSoort: v.soort, hoofdstuk: v.hoofdstuk, titel: 'zitting' in v ? `Examen ${v.zitting}` : v.proefexamen ? 'Proefexamen 10-12-2026' : 'Vragenbank', ...tandInfo(v.tanden ?? []), teControleren: !!v.teControleren, proef: v.proefexamen?.volgorde, zitting: 'zitting' in v ? v.zitting : undefined, moeilijkheid: [] }))
  for (const v of d.vragen) vast(v, `mo:v:${v.id}`)
  for (const v of examen) vast(v, `mo:ex:${v.id}`)
  for (const t of types) {
    const beelden = d.beelden.filter((b) => b.tand === t.id)
    if (beelden.length) specs.push(spec({ id: `mo:herk:${t.id}`, vorm: 'herk', vraagSoort: 'herkennen', hoofdstuk: hoofdstukVanTand(t), titel: 'Welke tand?', groepen: [t.groep], gebit: [t.gebit], tand: t.id, teControleren: !!t.teControleren, moeilijkheid: [...new Set(beelden.map((b) => b.moeilijkheid))].sort() }))
  }
  for (const t of types)
    if (variantenVoor(T, t).length) specs.push(spec({ id: `mo:stel:${t.id}`, vorm: 'mc', vraagSoort: 'regels', hoofdstuk: hoofdstukVanTand(t), titel: 'Uitzonderingen en stellingen', groepen: [t.groep], gebit: [t.gebit], tand: t.id, teControleren: false, moeilijkheid: [] }))
  for (const t of d.tanden) specs.push(spec({ id: `mo:door:${t.id}`, vorm: 'mc', vraagSoort: 'doorbraak', hoofdstuk: 'MO6', titel: 'Doorbraaktijden', groepen: [t.groep], gebit: [t.gebit], tand: t.id, teControleren: false, moeilijkheid: [] }))
  for (const g of LEEFTIJD_GENERATOREN) specs.push(spec({ id: `mo:gen:${g.id}`, vorm: 'mc', vraagSoort: 'doorbraak', hoofdstuk: 'MO6', titel: g.naam, groepen: [], gebit: ALLE_GEBIT, teControleren: false, moeilijkheid: [] }))
  for (const g of d.leeftijd) specs.push(spec({ id: `mo:gen:${g.id}`, vorm: 'mc', vraagSoort: 'doorbraak', hoofdstuk: 'MO6', titel: 'Leeftijd schatten', groepen: [], gebit: ALLE_GEBIT, teControleren: !!g.teControleren, moeilijkheid: [] }))
  for (const s of FDI_SOORTEN) specs.push(spec({ id: `mo:fdi:${s}`, vorm: s === 'klik' ? 'klik' : 'mc', vraagSoort: 'theorie', hoofdstuk: 'MO1', titel: 'FDI-nummering', groepen: [], gebit: ALLE_GEBIT, teControleren: false, moeilijkheid: [] }))
  for (const f of d.tekenen) {
    const t = TAND.get(f.tand) ?? d.tanden.find((x) => x.id === f.tand)
    if (!t) continue
    for (const a of f.aanzichten) specs.push(spec({ id: `mo:teken:${t.id}:${a.aanzicht}`, vorm: 'teken', vraagSoort: 'tekenen', hoofdstuk: hoofdstukVanTand(t), titel: 'Tekenen in kaders', groepen: [t.groep], gebit: [t.gebit], tand: t.id, aanzicht: a.aanzicht, teControleren: false, moeilijkheid: [] }))
  }
  for (const o of d.open) {
    const t = o.tanden.map((i) => d.tanden.find((x) => x.id === i)).find(Boolean)
    specs.push(spec({ id: `mo:open:${o.id}`, vorm: 'open', vraagSoort: 'tekenen', hoofdstuk: t ? hoofdstukVanTand(t) : 'MO6', titel: 'Open vraag', ...tandInfo(o.tanden), teControleren: !!o.teControleren, proef: o.proefexamen?.dia, moeilijkheid: [] }))
  }
  return { specs, byId: new Map(specs.map((s) => [s.id, s])), tabel: T }
}

const GEBOUWD = bouwKaarten(INHOUD, EXAMENVRAGEN)
export const MORF_KAARTEN = GEBOUWD.specs
export const KAART = GEBOUWD.byId
export const TABEL = GEBOUWD.tabel
export const VRAAG = new Map<string, Vraag | Examenvraag>([...INHOUD.vragen.map((v) => [`mo:v:${v.id}`, v] as const), ...EXAMENVRAGEN.map((v) => [`mo:ex:${v.id}`, v] as const)])
export const OPEN = new Map(INHOUD.open.map((o) => [`mo:open:${o.id}`, o]))
export const GEVAL = new Map(INHOUD.leeftijd.map((g) => [`mo:gen:${g.id}`, g]))
/** Kaarten die als gewone vraag (meerkeuze of klikken) in een reeks kunnen; tekenen en open vragen hebben hun eigen pagina. */
export const isReeksVorm = (s: MorfSpec) => s.vorm === 'mc' || s.vorm === 'klik' || s.vorm === 'herk'

/** Een vaste vraag uit vragen.json als opgave (opties geschud; een FDI-nummer als optie krijgt id f<nummer>). */
export function vasteOpgave(id: string, v: Vraag, rng: Rng): Opgave {
  const opties = shuffle(v.opties.map((o, i) => ({ id: /^\d\d$/.test(o.tekst.trim()) ? `f${o.tekst.trim()}` : `o${i}`, tekst: o.tekst, juist: o.juist, waarom: o.waarom ?? (o.juist ? undefined : 'Zie de uitleg.') })), rng)
  return { kaart: id, soort: v.soort, hoofdstuk: v.hoofdstuk, titel: KAART.get(id)?.titel ?? 'Vragenbank', vraag: v.stam, opties, uitleg: v.uitleg, bron: v.bron, beeld: v.beeld, tanden: v.tanden ?? [], teControleren: v.teControleren, twijfel: v.twijfel }
}

export type Filters = { moeilijkheid?: number[]; spiegelen?: boolean; stelVarianten?: readonly StelVariant[]; beeldFilter?: (b: Beeld) => boolean }

/** Kies een beeld voor een herkenningskaart. */
export function kiesBeeld(tand: string, rng: Rng, f: Filters = {}): Beeld | null {
  const lijst = INHOUD.beelden.filter((b) => b.tand === tand && (!f.moeilijkheid?.length || f.moeilijkheid.includes(b.moeilijkheid)) && (!f.beeldFilter || f.beeldFilter(b)))
  return lijst.length ? lijst[Math.floor(rng() * lijst.length)] : null
}

export function maakHerk(spec: MorfSpec, rng: Rng, f: Filters = {}): Herkenning | null {
  const b = kiesBeeld(spec.tand!, rng, f) ?? kiesBeeld(spec.tand!, rng)
  return b ? maakHerkenning(b, TAND, rng, f.spiegelen === false ? false : undefined) : null
}

/** De concrete meerkeuzevraag (of klikvraag) van een kaart; null voor tekenen en open vragen. */
export function maakOpgave(spec: MorfSpec, rng: Rng = mulberry32(Math.floor(Math.random() * 2 ** 31)), f: Filters = {}): Opgave | null {
  const id = spec.id
  if (spec.vorm === 'teken' || spec.vorm === 'open') return null
  const v = VRAAG.get(id)
  if (v) return vasteOpgave(id, v, rng)
  if (id.startsWith('mo:herk:')) {
    const h = maakHerk(spec, rng, f)
    return h ? herkenMc(h) : null
  }
  if (id.startsWith('mo:stel:')) {
    const t = TAND.get(spec.tand!)
    return t ? maakStelling(TABEL, t, rng, f.stelVarianten) : null
  }
  if (id.startsWith('mo:door:')) {
    const t = TAND.get(spec.tand!)
    return t ? doorbraakDrill(INHOUD.tanden, t, rng) : null
  }
  if (id.startsWith('mo:fdi:')) return fdiVraag(id.slice(7) as FdiSoort, rng)
  const g = LEEFTIJD_GENERATOREN.find((x) => `mo:gen:${x.id}` === id)
  if (g) return g.maak(INHOUD.tanden, rng)
  const lf = GEVAL.get(id)
  if (lf) return geval(INHOUD.tanden, lf, rng)
  return null
}

