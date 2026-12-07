// Tellingen van de vragenbank, gebruikt door de tests en door scripts/psy/rapporten.mjs.
import { mulberry32 } from '../../lib/questions'
import { FAMILIES, GROEPEN, VRAGEN } from './data'
import { EXAMENVRAGEN } from './data/examen'
import { GENERATOREN } from './gen'
import { PSY_SPECS, maakPsyVraag, type PsySpec } from './kaarten'
import type { Vraag } from '../../lib/questions'

/** De vraag zoals de student ze ziet; bij vragen met dezelfde stam tellen figuur en juiste antwoord mee. */
export const stamVan = (v: Vraag) => [v.prompt, v.psyVisual ? JSON.stringify(v.psyVisual) : '', v.antwoordTekst].join('|')

/**
 * Aantal duidelijk verschillende vragen van een kaart, geteld door te trekken.
 * Alleen een andere naam telt niet als nieuwe variant: namen worden vóór het tellen gelijkgeschakeld.
 */
export function uniekeVarianten(spec: PsySpec, trekkingen: number, namen: readonly string[]): Map<string, string> {
  const naamloos = new RegExp(`\\b(${namen.join('|')})\\b`, 'g')
  const set = new Map<string, string>() // stam → vraagtype
  for (let i = 0; i < trekkingen; i++) {
    const v = maakPsyVraag(spec, { rng: mulberry32(i * 7919 + 13) })!
    set.set(stamVan(v).replace(naamloos, 'X'), v.soort)
  }
  return set
}

export type HoofdstukTelling = {
  hoofdstuk: number
  handgeschreven: number
  situaties: number
  vragen: number
  stelgroepen: number
  examen: number
  generatoren: number
  kaarten: number
  varianten: number
  perType: Record<string, number>
}

export function telBank(namen: readonly string[]): HoofdstukTelling[] {
  return Array.from({ length: 10 }, (_x, i) => {
    const h = i + 1
    const specs = PSY_SPECS.filter((s) => s.hoofdstuk === `PS${h}`)
    const situaties = FAMILIES.filter((f) => f.hoofdstuk === h).reduce((n, f) => n + f.begrippen.reduce((m, b) => m + b.situaties.length, 0), 0)
    const vragen = VRAGEN.filter((v) => v.hoofdstuk === h).length
    const perType: Record<string, number> = {}
    let varianten = 0
    for (const s of specs) {
      const soorten = s.kaartSoort === 'vraag' || s.kaartSoort === 'examen' ? [s.soort] : [...uniekeVarianten(s, s.kaartSoort === 'generator' && !s.familie ? 400 : 150, namen).values()]
      varianten += soorten.length
      for (const soort of soorten) perType[soort] = (perType[soort] ?? 0) + 1
    }
    return {
      hoofdstuk: h,
      handgeschreven: situaties + vragen,
      situaties,
      vragen,
      stelgroepen: GROEPEN.filter((g) => g.hoofdstuk === h).length,
      examen: EXAMENVRAGEN.filter((v) => v.hoofdstuk === h).length,
      generatoren: GENERATOREN.filter((g) => g.hoofdstuk === h).length,
      kaarten: specs.length,
      varianten,
      perType,
    }
  })
}
