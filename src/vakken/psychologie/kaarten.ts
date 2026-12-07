// Alle psychologiekaarten. Id's beginnen met "ps:" en zijn stabiel (nooit hernoemen):
//  - ps:vig:<familie>.<begrip>   een begrip herkennen in een situatie
//  - ps:vig:q:<id>               een handgeschreven vraag
//  - ps:stel:<groep>             een groep uitspraken
//  - ps:gen:<naam>               een generator (ook ps:gen:omgekeerd:<familie>)
//  - ps:ex:<id>                  een vraag uit de oude examens
import type { KaartSpec, MaakOpties, Vraag } from '../../lib/questions'
import { aantalStelVarianten, maakOmgekeerd, maakUitBegrip, maakUitExamen, maakUitGenerator, maakUitGroep, maakUitKort, stelVormen } from './bouw'
import { FAMILIES, GROEPEN, VRAGEN } from './data'
import { EXAMENVRAGEN } from './data/examen'
import { GENERATOREN } from './gen'
import { klassiekerVan } from './klassiekers'
import type { Familie, PsyType } from './types'

export type PsyKaartSoort = 'begrip' | 'vraag' | 'stelling' | 'generator' | 'examen'
export type PsySpec = KaartSpec & { sectie: string; kaartSoort: PsyKaartSoort; vormen: PsyType[]; klassieker?: string; oud?: boolean; familie?: string }

type Maker = (opt: MaakOpties) => Vraag
const SPECS: PsySpec[] = []
const MAKERS = new Map<string, Maker>()

function kaart(spec: Omit<PsySpec, 'type' | 'prof' | 'fsrs'>, maak: Maker) {
  if (MAKERS.has(spec.id)) throw new Error(`dubbele kaart ${spec.id}`)
  MAKERS.set(spec.id, maak)
  SPECS.push({ ...spec, klassieker: klassiekerVan(spec.klassieker), type: 'psy', prof: spec.hoofdstuk === 'PS10' ? 'Vandenberghe' : 'Van Diest', fsrs: true })
}

export const FAMILIE_BY_ID: ReadonlyMap<string, Familie> = new Map(FAMILIES.map((f) => [f.id, f]))

for (const f of FAMILIES) {
  const basis = { hoofdstuk: `PS${f.hoofdstuk}`, sectie: f.sectie, klassieker: f.klassieker, familie: f.id }
  for (const b of f.begrippen) kaart({ ...basis, id: `ps:vig:${f.id}.${b.id}`, soort: 'herkennen', kaartSoort: 'begrip', vormen: ['herkennen'] }, (opt) => maakUitBegrip(f, b, FAMILIE_BY_ID, opt))
  // "welke situatie past bij …" vraagt vier verschillende begrippen
  const kandidaten = f.begrippen.length + (f.buren ?? []).reduce((n, id) => n + FAMILIE_BY_ID.get(id)!.begrippen.length, 0)
  if (!f.geenOmgekeerd && kandidaten >= 4) kaart({ ...basis, id: `ps:gen:omgekeerd:${f.id}`, soort: 'omgekeerd', kaartSoort: 'generator', vormen: ['omgekeerd'] }, (opt) => maakOmgekeerd(f, FAMILIE_BY_ID, opt))
}

for (const { hoofdstuk, vraag } of VRAGEN) {
  const x = vraag[11] ?? {}
  const type = x.type ?? 'kennis'
  kaart({ id: `ps:vig:q:${vraag[0]}`, hoofdstuk: `PS${hoofdstuk}`, soort: type, sectie: vraag[1], kaartSoort: 'vraag', vormen: [type], klassieker: x.klassieker }, (opt) => maakUitKort(vraag, hoofdstuk, opt))
}

for (const g of GROEPEN) {
  const vormen: PsyType[] = [...new Set(stelVormen(g).map((v): PsyType => (v === 'stellingen' ? 'stellingen' : 'niet')))]
  kaart({ id: `ps:stel:${g.id}`, hoofdstuk: `PS${g.hoofdstuk}`, soort: 'niet', sectie: g.sectie, kaartSoort: 'stelling', vormen, klassieker: g.klassieker }, (opt) => maakUitGroep(g, opt))
}

for (const g of GENERATOREN) kaart({ id: g.id, hoofdstuk: `PS${g.hoofdstuk}`, soort: g.type, sectie: g.sectie, kaartSoort: 'generator', vormen: [g.type], klassieker: g.klassieker }, (opt) => maakUitGenerator(g, opt))

for (const { hoofdstuk, vraag } of EXAMENVRAGEN) {
  const x = vraag[11] ?? {}
  const type = x.type ?? 'kennis'
  kaart({ id: `ps:ex:${vraag[0]}`, hoofdstuk: `PS${hoofdstuk}`, soort: type, sectie: vraag[1], kaartSoort: 'examen', vormen: [type], klassieker: x.klassieker, oud: x.oud }, (opt) => maakUitExamen(vraag, hoofdstuk, opt))
}

/** Hoeveel duidelijk verschillende varianten een kaart kan tonen (voor "eerst nieuwe vragen"). */
export function variantenVan(spec: PsySpec): number {
  const f = spec.familie ? FAMILIE_BY_ID.get(spec.familie) : undefined
  if (spec.kaartSoort === 'begrip') return f!.begrippen.find((b) => spec.id.endsWith(`.${b.id}`))!.situaties.length
  if (spec.kaartSoort === 'generator') return f ? f.begrippen.reduce((n, b) => n + b.situaties.length, 0) : 200
  return spec.kaartSoort === 'stelling' ? aantalStelVarianten(GROEPEN.find((g) => spec.id === `ps:stel:${g.id}`)!) : 1
}

export const PSY_SPECS: readonly PsySpec[] = SPECS
export const SPEC_BY_ID = new Map(SPECS.map((s) => [s.id, s]))

export function maakPsyVraag(spec: KaartSpec, opt: MaakOpties = {}): Vraag | null {
  return MAKERS.get(spec.id)?.(opt) ?? null
}
