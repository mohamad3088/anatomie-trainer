// Alle kaarten van Biostatistiek. FSRS plant per concept (bs:concept:<tag>); de vragen zelf (bs:<bron-id>,
// bs:gen:<naam>, bs:mis:<groep>) leveren telkens een andere vraag bij zo'n concept. Id's nooit hernoemen.
import { mulberry32, shuffle, type KaartSpec, type MaakOpties, type Rng, type Vraag } from '../../lib/questions'
import { kies } from '../celbiologie/basis'
import { ONZEKER_LABEL, bankKaartId, bankVraag, naarVraag, splitsTabellen } from './bouw'
import { CONCEPTEN, CONCEPT_TAGS, conceptLabel, type Concept } from './concepten'
import ruwBank from './data/bank.json'
import ruwCasussen from './data/casussen.json'
import ruwMis from './data/misvattingen.json'
import { BESLIS_GENERATOREN } from './gen/beslis'
import { UITVOER_GENERATOREN } from './gen/uitvoer'
import { conceptSectie, sectieVoor } from './inhoud'
import { misOpgave } from './misvattingen'
import { REKEN_GENERATOREN } from './reken'
import type { Casus, Groep, Kaart } from './schema'
import { SOORT_LABEL, type Deel, type Generator, type Soort } from './types'

export { ONZEKER_LABEL }
export const BANK = (ruwBank as unknown as { vragen: Kaart[] }).vragen
export const GROEPEN = (ruwMis as unknown as { groepen: Groep[] }).groepen
export const CASUSSEN = (ruwCasussen as unknown as { casussen: Casus[] }).casussen
export const GENERATOREN: Generator[] = [...BESLIS_GENERATOREN, ...UITVOER_GENERATOREN, ...REKEN_GENERATOREN]

export type Herkomst = 'bank' | 'casus' | 'gen' | 'mis' | 'concept'
export const HERKOMST_LABEL: Record<Exclude<Herkomst, 'concept'>, string> = {
  bank: 'Examenbank (oude vragen)',
  casus: 'Casussen',
  gen: 'Gegenereerd (nieuwe getallen)',
  mis: 'Uitspraken (misvattingen)',
}

export type BsSpec = KaartSpec & {
  concepten: Concept[]
  bsSoort: Soort
  herkomst: Herkomst
  /** sectie-id in de samenvatting */
  sectie: string
  deel: Deel
  onzeker: boolean
  negatief: boolean
}

type Bron = { k: 'bank'; v: Kaart; casus?: Casus } | { k: 'gen'; v: Generator } | { k: 'mis'; v: Groep } | { k: 'concept'; v: Concept }
export const BRON_BIJ_KAART = new Map<string, Bron>()

const specs: BsSpec[] = []
function voeg(id: string, bron: Bron, o: { concepten: Concept[]; bsSoort: Soort; hoofdstuk: number; sectie: string; deel: Deel; onzeker?: boolean; negatief?: boolean }) {
  const herkomst: Herkomst = bron.k === 'bank' && bron.casus ? 'casus' : bron.k
  BRON_BIJ_KAART.set(id, bron)
  specs.push({
    id,
    type: 'biostat',
    prof: 'Molenberghs',
    soort: o.concepten[0],
    fsrs: bron.k === 'concept',
    herkomst,
    onzeker: false,
    negatief: false,
    ...o,
    hoofdstuk: `BS${o.hoofdstuk}`,
  })
}

const vanBank = (v: Kaart) => ({ concepten: v.concept, bsSoort: v.type, hoofdstuk: v.hoofdstuk, sectie: sectieVoor(v.hoofdstuk, v.sectie), deel: v.deel, onzeker: v.onzeker, negatief: v.negatief })
for (const v of BANK) voeg(bankKaartId(v.id), { k: 'bank', v }, vanBank(v))
for (const c of CASUSSEN) for (const v of c.vragen) voeg(bankKaartId(v.id), { k: 'bank', v, casus: c }, { ...vanBank(v), bsSoort: 'casus' })
for (const g of GENERATOREN)
  voeg(g.id, { k: 'gen', v: g }, {
    concepten: g.concept,
    bsSoort: g.groep,
    hoofdstuk: g.hoofdstuk,
    sectie: sectieVoor(g.hoofdstuk, g.sectie),
    deel: g.groep === 'uitvoer' ? 'werkzitting' : 'theorie',
  })
for (const g of GROEPEN) voeg(`bs:mis:${g.id.replace(/^bs-m-/, '')}`, { k: 'mis', v: g }, { concepten: [g.concept], bsSoort: 'uitspraak', hoofdstuk: g.hoofdstuk, sectie: sectieVoor(g.hoofdstuk, g.sectie), deel: 'theorie' })

/** Alle concrete vragen (zonder de conceptkaarten). */
export const VRAAG_SPECS: readonly BsSpec[] = [...specs]

/** Vragen per concept, zonder de onzekere reconstructies. */
export const POOL = new Map<Concept, BsSpec[]>(CONCEPT_TAGS.map((c) => [c, VRAAG_SPECS.filter((s) => !s.onzeker && s.concepten.includes(c))]))

export const conceptKaartId = (c: Concept) => `bs:concept:${c}`
for (const c of CONCEPT_TAGS) {
  if (!POOL.get(c)!.length) continue
  const h = CONCEPTEN[c].hoofdstuk
  voeg(conceptKaartId(c), { k: 'concept', v: c }, { concepten: [c], bsSoort: 'uitspraak', hoofdstuk: h, sectie: conceptSectie(c), deel: 'theorie' })
}
export const CONCEPT_SPECS: readonly BsSpec[] = specs.filter((s) => s.herkomst === 'concept')
export const SPEC_BY_ID = new Map(specs.map((s) => [s.id, s]))

/** Korte omschrijving van een kaart, voor lijsten. */
export function kaartTekst(id: string): string {
  const b = BRON_BIJ_KAART.get(id)
  if (!b) return id
  switch (b.k) {
    case 'bank': return splitsTabellen(b.v.stam).tekst.replace(/\n/g, ' ')
    case 'gen': return b.v.titel
    case 'mis': return `Uitspraken over ${conceptLabel(b.v.concept).toLowerCase()}`
    case 'concept': return conceptLabel(b.v)
  }
}

// ---------- variatie: onthoud welke varianten al getoond zijn ----------
const GEZIEN = 'biostat:gezien'
function laadGezien(): Map<string, string[]> {
  try {
    return new Map(JSON.parse(globalThis.localStorage?.getItem(GEZIEN) ?? '[]') as [string, string[]][])
  } catch {
    return new Map()
  }
}
const recent = laadGezien()
const afdruk = (v: Vraag) => {
  let h = 5381
  for (const c of [v.prompt, v.antwoordTekst, JSON.stringify(v.bsVisual ?? '')].join('|')) h = (h * 33) ^ c.charCodeAt(0)
  return (h >>> 0).toString(36)
}
function nieuweVariant(id: string, maak: () => Vraag): Vraag {
  const gezien = recent.get(id) ?? []
  let v = maak()
  for (let i = 0; i < 12 && gezien.includes(afdruk(v)); i++) v = maak()
  recent.set(id, [afdruk(v), ...gezien].slice(0, 30))
  try {
    globalThis.localStorage?.setItem(GEZIEN, JSON.stringify([...recent]))
  } catch {
    // opslag vol of geblokkeerd: dan onthouden we alleen binnen deze sessie
  }
  return v
}

export function maakBiostatVraag(spec: KaartSpec, opt: MaakOpties = {}): Vraag | null {
  const b = BRON_BIJ_KAART.get(spec.id)
  if (!b) return null
  const rng: Rng = opt.rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))
  switch (b.k) {
    case 'bank':
      return bankVraag(b.v, rng, b.casus)
    case 'concept': {
      const pool = POOL.get(b.v)!
      return pool.length ? maakBiostatVraag(kies(pool, rng), opt) : null
    }
    case 'mis': {
      const s = SPEC_BY_ID.get(spec.id)!
      return naarVraag(misOpgave(b.v, GROEPEN, rng), { kaartId: spec.id, hoofdstuk: b.v.hoofdstuk, concept: b.v.concept, label: 'Welke uitspraak klopt (niet)?', sectie: s.sectie, bron: b.v.bron }, rng)
    }
    case 'gen': {
      const g = b.v
      const s = SPEC_BY_ID.get(spec.id)!
      // bij "welke techniek?" verklapt de titel van de generator het antwoord
      const verberg = g.groep === 'beslis'
      const label = verberg ? SOORT_LABEL.beslis : `${SOORT_LABEL[g.groep]} · ${g.titel}`
      const maak = () => naarVraag(g.maak(rng), { kaartId: g.id, hoofdstuk: g.hoofdstuk, concept: g.concept[0], label, sectie: s.sectie, bron: 'Gegenereerd door de site', verberg }, rng)
      return opt.rng ? maak() : nieuweVariant(g.id, maak)
    }
  }
}

/** vaste vragen en uitspraken (geen generatoren): geschikt als korte check na het lezen */
const vast = (s: BsSpec) => !s.onzeker && (s.herkomst === 'bank' || s.herkomst === 'mis')

/**
 * Drie korte conceptvragen bij een sectie: eerst uit de bank over deze sectie, dan over de concepten die hier
 * uitgelegd worden, dan uit hetzelfde hoofdstuk. Is de bank daar leeg, dan vult een generator aan.
 */
export function checkVragen(sectie: string, hoofdstuk: string, rng: Rng = Math.random, n = 3): BsSpec[] {
  const concepten = CONCEPT_TAGS.filter((c) => conceptSectie(c) === sectie)
  const lagen: ((s: BsSpec) => boolean)[] = [
    (s) => vast(s) && s.sectie === sectie,
    (s) => vast(s) && s.concepten.some((c) => concepten.includes(c)),
    (s) => !s.onzeker && s.herkomst === 'gen' && (s.sectie === sectie || s.concepten.some((c) => concepten.includes(c))),
    (s) => vast(s) && s.hoofdstuk === hoofdstuk,
    (s) => !s.onzeker && s.herkomst === 'gen' && s.hoofdstuk === hoofdstuk,
  ]
  const uit: BsSpec[] = []
  for (const laag of lagen) {
    for (const s of shuffle(VRAAG_SPECS.filter(laag), rng)) if (uit.length < n && !uit.includes(s)) uit.push(s)
    if (uit.length >= n) break
  }
  return uit
}
