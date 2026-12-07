// Alle histologiekaarten. Id's beginnen met "hs:" en zijn stabiel:
//  - hs:gen:<soort>:<naam>  één kaart per vaardigheid, telkens een nieuwe variant
//  - hs:ex:<id>             een vraag uit de oude examens
import type { KaartSpec, MaakOpties, Vraag } from '../../lib/questions'
import { maakUitExamen, maakUitGenerator } from './bouw'
import { EXAMENVRAGEN } from './data/examen'
import { GENERATOREN } from './gen'
import type { Generator } from './types'

/** Groep voor de menging in de dagelijkse sessie. */
export type HistoGroep = 'foto' | 'structuur' | 'stelling' | 'tabel' | 'techniek' | 'examen'
export type HistoSpec = KaartSpec & { sectie: string; groep: HistoGroep; foto: boolean; klassieker: boolean; lookalike: boolean }

type Maker = (opt: MaakOpties) => Vraag
const SPECS: HistoSpec[] = []
const MAKERS = new Map<string, Maker>()

function kaart(spec: Omit<HistoSpec, 'type' | 'prof' | 'fsrs'>, maak: Maker) {
  if (MAKERS.has(spec.id)) throw new Error(`dubbele kaart ${spec.id}`)
  MAKERS.set(spec.id, maak)
  SPECS.push({ ...spec, type: 'histo', prof: 'Histologie', fsrs: true })
}

export const GENERATOR_BY_ID = new Map<string, Generator>(GENERATOREN.map((g) => [g.id, g]))

function groepVan(g: Generator): HistoGroep {
  const soort = g.id.split(':')[2]
  if (soort === 'str' || soort === 'fn' || soort === 'combi') return 'structuur'
  if (soort === 'mx' || soort === 'vg') return 'tabel'
  if (soort === 'st') return 'stelling'
  if (soort === 'tech') return 'techniek'
  return 'foto'
}

for (const g of GENERATOREN) kaart({ id: g.id, hoofdstuk: `HS${g.hoofdstuk}`, soort: g.vaardigheid, sectie: g.sectie, groep: groepVan(g), foto: !!g.foto, klassieker: !!g.klassieker, lookalike: !!g.lookalike }, (opt) => maakUitGenerator(g, opt))

for (const v of EXAMENVRAGEN) kaart({ id: `hs:ex:${v.id}`, hoofdstuk: `HS${v.hoofdstuk}`, soort: v.vaardigheid, sectie: v.sectie, groep: 'examen', foto: !!v.foto, klassieker: !!v.klassieker, lookalike: false }, (opt) => maakUitExamen(v, opt))

export const HISTO_SPECS: readonly HistoSpec[] = SPECS
export const SPEC_BY_ID = new Map(SPECS.map((s) => [s.id, s]))

export function maakHistoVraag(spec: KaartSpec, opt: MaakOpties = {}): Vraag | null {
  return MAKERS.get(spec.id)?.(opt) ?? null
}
