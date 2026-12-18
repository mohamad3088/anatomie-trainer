// Vaste kenmerken per bron (uit de opgave met seed 1): sectie, soort, aantal opties, NIET-vorm en concepttags.
// Tags komen uit de bank (`concepten`); generatoren en wat-als krijgen hier een vaste tag, zodat het proefexamen
// de A-concepten ook met een grafiek of rekenvraag kan dekken. Puur en lui berekend (maak() van ~1300 bronnen).
import { mulberry32 } from '../../lib/questions'
import { BEGRIPPEN, OUD, STELLINGEN, type OudSoort } from './bank'
import { HOOFDSTUK_VAN_SECTIE } from './inhoud'
import { BRONNEN, type Bron } from './opgaven'

export type Meta = { sectie: string; soort: OudSoort; opties: number; juist: number; niet: boolean; tags: string[]; figuur: boolean }

const BANK_TAGS = new Map<string, string[]>()
for (const o of OUD) BANK_TAGS.set(o.id, o.concepten)
for (const s of STELLINGEN) { BANK_TAGS.set(s.id, s.concepten); BANK_TAGS.set(`bt:wf:${s.id.slice(3)}`, s.concepten) }
for (const b of BEGRIPPEN) BANK_TAGS.set(`bt:bgm:${b.id.slice(6)}`, b.concepten)

/** vaste tags van generatoren en wat-als (eerste regel die past) */
const GEN_TAGS: [RegExp, string[]][] = [
  [/^bt:gr:o2-/, ['dissociatiecurve', 'bohr-effect']],
  [/^bt:hk:stadium$/, ['embryostadia', 'klieving']],
  [/^bt:hk:potentie$/, ['stamcelpotentie']],
  [/^bt:rk:(bd|diameter)$/, ['bloeddrukformule', 'bloeddruk']],
  [/^bt:rk:co$/, ['cardiale-output']],
  [/^bt:rk:summatie$/, ['summatie']],
  [/^bt:gr:ap-/, ['actiepotentiaal']],
  [/^bt:gr:osmo-/, ['lus-van-henle', 'tegenstroom']],
  [/^bt:gr:maaltijd$/, ['insuline-glucagon']],
  [/^bt:hk:mol:triglyceride$/, ['triglyceride', 'structuurformules']],
  [/^bt:hk:mol:/, ['structuurformules']],
  [/^bt:ex:transplant:/, ['transplantatie-experiment', 'determinatie']],
  [/^bt:wa:bloeddruk:/, ['bloeddruk']],
]

const CACHE = new Map<string, Meta | null>()
export function metaVan(b: Bron): Meta | null {
  if (CACHE.has(b.id)) return CACHE.get(b.id)!
  const o = b.maak(mulberry32(1))
  const m: Meta | null = o
    ? {
        sectie: o.sectie, soort: o.soort, opties: o.opties.length, juist: o.opties.filter((x) => x.juist).length,
        niet: b.id.endsWith(':niet') || /\bNIET\b/.test(o.stam),
        tags: BANK_TAGS.get(b.id) ?? GEN_TAGS.find(([re]) => re.test(b.id))?.[1] ?? [],
        figuur: !!(o.visueel || o.figuur?.dia),
      }
    : null
  CACHE.set(b.id, m)
  return m
}

/** Bronnen die meetellen voor sessie, proefexamen en rapport: niet onvolledig, niet te controleren, met een sectie. */
export const telbaar = (b: Bron) => b.telMee && !b.teControleren && !!metaVan(b)?.sectie

/** Sessie per concept: een concept = een sectie van de samenvatting met minstens één telbare bron. */
export type Concept = { id: string; hoofdstuk: string; klassieker: boolean; bronnen: Bron[] }
let CONCEPTEN: Concept[] | null = null
export function concepten(): Concept[] {
  if (CONCEPTEN) return CONCEPTEN
  const m = new Map<string, Concept>()
  for (const b of BRONNEN) {
    if (!telbaar(b)) continue
    const s = metaVan(b)!.sectie
    const c = m.get(s) ?? { id: s, hoofdstuk: HOOFDSTUK_VAN_SECTIE.get(s) ?? b.hoofdstuk, klassieker: false, bronnen: [] }
    c.bronnen.push(b)
    if (b.klassieker) c.klassieker = true
    m.set(s, c)
  }
  return (CONCEPTEN = [...m.values()])
}
export const conceptKaartId = (sectie: string) => `bt:concept:${sectie}`
