// Alle celbiologiekaarten. Id's beginnen met "cb:" en zijn stabiel:
//  - cb:gen:<naam>  één kaart per vaardigheid, telkens een nieuwe variant
//  - cb:ex:<id>     een vraag uit de oude examens
//  - cb:feit:<…>    een vaste feitkaart
//  - cb:stijl:<id>  een nieuwe vraag in de stijl van de oude examens (inhoud in stijl.ts, apart geladen)
import { mulberry32, type KaartSpec, type MaakOpties, type Vraag } from '../../lib/questions'
import { maakUitExamen, maakUitGenerator, naarVraag } from './bouw'
import { EXAMENVRAGEN } from './data/examen'
import { FEITKAARTEN } from './data/feitkaarten'
import stijlIndex from './data/stijl-index.json'
import { GENERATOREN } from './gen'
import { bronVan, nummerVanSectie } from './inhoud'
import type { Generator, Vaardigheid, VraagVorm } from './types'

export type CelSoort = 'generator' | 'examen' | 'feit' | 'stijl'
export type CelSpec = KaartSpec & { sectie: string; kaartSoort: CelSoort; vormen: VraagVorm[]; klassieker?: string }

type Maker = (opt: MaakOpties) => Vraag
const SPECS: CelSpec[] = []
const MAKERS = new Map<string, Maker>()

function kaart(spec: Omit<CelSpec, 'type' | 'prof' | 'fsrs'>, maak: Maker) {
  if (MAKERS.has(spec.id)) throw new Error(`dubbele kaart ${spec.id}`)
  MAKERS.set(spec.id, maak)
  SPECS.push({ ...spec, type: 'cel', prof: 'Celbiologie', fsrs: true })
}

export const GENERATOR_BY_ID = new Map<string, Generator>(GENERATOREN.map((g) => [g.id, g]))

for (const g of GENERATOREN) kaart({ id: g.id, hoofdstuk: `CB${g.hoofdstuk}`, soort: g.vaardigheid, sectie: g.sectie, kaartSoort: 'generator', vormen: g.vormen, klassieker: g.klassieker }, (opt) => maakUitGenerator(g, opt))

for (const v of EXAMENVRAGEN) kaart({ id: `cb:ex:${v.id}`, hoofdstuk: `CB${v.hoofdstuk}`, soort: v.vaardigheid, sectie: v.sectie, kaartSoort: 'examen', vormen: [v.vorm], klassieker: v.klassieker }, (opt) => maakUitExamen(v, opt))

for (const f of FEITKAARTEN) {
  const h = nummerVanSectie(f.sectie)
  kaart({ id: f.id, hoofdstuk: `CB${h}`, soort: 'feit', sectie: f.sectie, kaartSoort: 'feit', vormen: ['mc'] }, (opt) =>
    naarVraag(f.opgave, { kaartId: f.id, hoofdstuk: h, vaardigheid: 'feit', label: 'Feitkaart', sectie: f.sectie, bron: bronVan(f.sectie) }, opt.rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31)), opt),
  )
}

// alleen de index; de vragen zelf (± 1 MB) komen uit stijl.ts, dat enkel de pagina's met vragen laden
let stijlMaker: ((id: string, opt: MaakOpties) => Vraag | null) | null = null
export const zetStijlMaker = (m: NonNullable<typeof stijlMaker>) => {
  stijlMaker = m
}
for (const [id, sectie, vaardigheid, vorm, klassieker] of stijlIndex as [string, string, Vaardigheid, VraagVorm, string?][])
  SPECS.push({ id: `cb:stijl:${id}`, type: 'cel', prof: 'Celbiologie', fsrs: true, hoofdstuk: `CB${id[1]}`, soort: vaardigheid, sectie, kaartSoort: 'stijl', vormen: [vorm], klassieker })

export const CEL_SPECS: readonly CelSpec[] = SPECS
/** Kaarten die de dagplanning telt: de vragen in examenstijl zijn extra en maken je geen achterstand. */
export const PLAN_SPECS: readonly CelSpec[] = SPECS.filter((s) => s.kaartSoort !== 'stijl')
export const SPEC_BY_ID = new Map(SPECS.map((s) => [s.id, s]))

export function maakCelVraag(spec: KaartSpec, opt: MaakOpties = {}): Vraag | null {
  if (spec.id.startsWith('cb:stijl:')) {
    if (!stijlMaker) throw new Error('importeer vakken/celbiologie/stijl.ts vóór je deze vragen maakt')
    return stijlMaker(spec.id.slice(9), opt)
  }
  return MAKERS.get(spec.id)?.(opt) ?? null
}
