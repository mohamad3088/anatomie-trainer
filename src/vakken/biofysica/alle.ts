// Alle vragen en generatoren van Biofysica samen: de pool per concept (FSRS per concept, plan.ts), de filters van
// Oefenen en de bouwstenen van het proefexamen. `maak(id, rng)` bouwt een vraag op uit haar kaart-id.
import type { Rng } from '../../lib/questions'
import { ARGUMENTATIE, concept, FORMULARIUMVRAGEN, GRAFIEKVRAGEN, jfReeks, OEFENINGEN, OUDE_VRAGEN, WETTEN, WETTEN_MET_REEKS } from './bank'
import { FORMULARIUM_GENERATOREN } from './gen/formularium'
import { GRAFIEK_GENERATOREN } from './gen/grafiek'
import { RANGSCHIK } from './gen/rang'
import { bronVraag, GENERATOREN } from './gen/reken'
import { sectieBijKop } from './inhoud'
import { wiskundeVraag } from './tex'
import type { BVraag, Hfd, Vaardigheid } from './types'

/** Eén oefenbaar item: een vaste vraag of een generator. */
export type Item = {
  id: string
  hoofdstuk: Hfd
  sectie: string | null
  concept: string
  vaardigheid: Vaardigheid
  vraagsoort: number
  /** welke bank of generator */
  soort: 'argumentatie' | 'grafiek' | 'formularium' | 'oefening' | 'variant' | 'symbool' | 'juistfout' | 'rangschik' | 'grafiekgen' | 'formgen' | 'oud'
  oud: boolean
  teControleren: boolean
  onvolledig: boolean
  maak: (rng: Rng) => BVraag | null
}

const sectieVan = (h: Hfd, kop: string | null) => (kop ? sectieBijKop(Number(h.slice(1)), kop) : null)
const vast = (v: BVraag, soort: Item['soort']): Item => ({
  id: v.id,
  hoofdstuk: v.hoofdstuk,
  sectie: v.sectie,
  concept: v.concept,
  vaardigheid: v.vaardigheid,
  vraagsoort: v.vraagsoort,
  soort,
  oud: !!v.oudExamen,
  teControleren: !!v.teControleren,
  onvolledig: !!v.onvolledig,
  maak: () => v,
})
/** Een generator krijgt sectie en concept bij registratie. */
function gen<T extends Omit<BVraag, 'sectie' | 'concept'>>(g: { id: string; hoofdstuk: Hfd; sectieKop: string | null; maak: (rng: Rng) => T }, prefix: string, soort: Item['soort'], vaardigheid: Vaardigheid, vraagsoort: number): Item {
  const sectie = sectieVan(g.hoofdstuk, g.sectieKop)
  const c = concept(sectie, g.hoofdstuk)
  return { id: `${prefix}${g.id}`, hoofdstuk: g.hoofdstuk, sectie, concept: c, vaardigheid, vraagsoort, soort, oud: false, teControleren: false, onvolledig: false, maak: (rng) => ({ ...g.maak(rng), sectie, concept: c }) as unknown as BVraag }
}

const RUW: Item[] = [
  ...ARGUMENTATIE.map((v) => vast(v, 'argumentatie')),
  ...GRAFIEKVRAGEN.map((v) => vast(v, 'grafiek')),
  ...FORMULARIUMVRAGEN.map((v) => vast(v, 'formularium')),
  ...OUDE_VRAGEN.map((v) => vast(v, 'oud')),
  ...OEFENINGEN.map((o) => vast(bronVraag(o), 'oefening')),
  ...GENERATOREN.map((g): Item => {
    const o = OEFENINGEN.find((x) => x.id === g.oefening)!
    return { id: g.id, hoofdstuk: g.hoofdstuk, sectie: g.sectie, concept: concept(g.sectie, g.hoofdstuk), vaardigheid: g.soort === 'symbool' ? 'symbolisch' : 'numeriek', vraagsoort: g.soort === 'symbool' ? 1 : 2, soort: g.soort === 'symbool' ? 'symbool' : 'variant', oud: o.herkomst === 'oud examen', teControleren: !!o.teControleren, onvolledig: false, maak: g.maak }
  }),
  ...WETTEN_MET_REEKS.map((w): Item => {
    const wet = WETTEN.find((x) => x.id === w)!
    return { id: `bf:jf:${w}`, hoofdstuk: wet.hoofdstuk as Hfd, sectie: wet.sectieId, concept: concept(wet.sectieId, wet.hoofdstuk), vaardigheid: 'concept', vraagsoort: 4, soort: 'juistfout', oud: false, teControleren: false, onvolledig: false, maak: (rng) => jfReeks(w, rng) }
  }),
  ...RANGSCHIK.map((g) => gen(g, 'bf:rang:', 'rangschik', 'rangschikken', 3)),
  ...GRAFIEK_GENERATOREN.map((g) => gen(g, 'bf:gen:gr-', 'grafiekgen', 'grafiek', 6)),
  ...FORMULARIUM_GENERATOREN.map((g) => gen(g, 'bf:gen:form-', 'formgen', 'formularium', 1)),
]

/** Alle getoonde tekst in wiskunde: ruwe indices en LaTeX-opdrachten buiten $…$ komen in KaTeX (tex.ts). Vaste vragen één keer. */
export const ITEMS: Item[] = RUW.map((it) => {
  if (it.soort === 'argumentatie' || it.soort === 'grafiek' || it.soort === 'formularium' || it.soort === 'oud' || it.soort === 'oefening') {
    let v: BVraag | null | undefined
    return { ...it, maak: (rng) => (v === undefined ? (v = (() => { const x = it.maak(rng); return x && wiskundeVraag(x) })()) : v) }
  }
  return { ...it, maak: (rng) => { const x = it.maak(rng); return x && wiskundeVraag(x) } }
})

export const ITEM = new Map(ITEMS.map((i) => [i.id, i]))

/** Bouw de vraag voor een kaart-id (null als het id niet (meer) bestaat). */
export function maak(id: string, rng: Rng = Math.random): BVraag | null {
  return ITEM.get(id)?.maak(rng) ?? null
}

/** Pool per concept voor de dagelijkse sessie: alles behalve onvolledige oude vragen. */
export const POOL = new Map<string, Item[]>()
for (const it of ITEMS) if (!it.onvolledig) (POOL.get(it.concept) ?? POOL.set(it.concept, []).get(it.concept)!).push(it)
export const CONCEPTEN = [...POOL.keys()]
export const HOOFDSTUK_VAN_CONCEPT = new Map(ITEMS.map((i) => [i.concept, i.hoofdstuk]))
