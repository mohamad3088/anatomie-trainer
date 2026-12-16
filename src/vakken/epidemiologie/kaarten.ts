// Alle kaarten van Epidemiologie. FSRS plant per concept (ep:concept:<tag>); de vragen zelf leveren telkens een
// andere variant bij zo'n concept. Kaart-id's nooit hernoemen (voortgang):
//   ep:gen:<naam> generator · ep:v:<id> bankvraag · ep:sj:<id> scenario-sjabloon · ep:st:<id> stellingenpool
//   ep:mis:<id> misvatting · ep:kp:<id> koppelset · ep:ex:<id> oude examenvraag · ep:art:<artikel>:<vraag> artikelvraag
//   ep:fc:<id> flashcard (eigen FSRS, alleen op de pagina Stellingen) · ep:concept:<tag>
import { mulberry32, type KaartSpec, type Rng } from '../../lib/questions'
import { CONCEPTEN, TAGS, VAARDIGHEID_GEWICHT, type Tag, type Vaardigheid } from './concepten'
import { BANK, SCENARIO, artikelOpgave, bankOpgave, koppelOpgave, misvattingOpgave, oudOpgave, stellingOpgave, taartOpgave, tagsVan } from './bouw'
import { GRAFIEK_GENERATOREN } from './gen/grafiek'
import { kopUitBron, sjabloonOpgave } from './gen/herken'
import { CRITERIA, HILL_GENERATOREN } from './gen/hill'
import { REKEN_GENERATOREN } from './gen/reken'
import { sectieVoor } from './inhoud'
import type { Generator, Opgave, Optie } from './types'

export const GENERATOREN: Generator[] = [
  ...REKEN_GENERATOREN,
  ...GRAFIEK_GENERATOREN,
  ...HILL_GENERATOREN.map((g) => (g.id === 'ep:gen:hill-koppel' ? { ...g, tags: CRITERIA.map((c) => c.tag) as [Tag, ...Tag[]] } : g)),
]

export type Herkomst = 'gen' | 'bank' | 'sj' | 'st' | 'mis' | 'kp' | 'taart' | 'oud' | 'art' | 'concept'
export const HERKOMST_LABEL: Record<Exclude<Herkomst, 'concept'>, string> = {
  bank: 'Vragenbank',
  sj: 'Herkentrainer (scenario)',
  gen: 'Gegenereerd (nieuwe getallen)',
  st: 'Stellingen',
  mis: 'Misvattingen',
  kp: 'Koppelen',
  taart: 'Taartmodellen',
  oud: 'Oude examenvragen',
  art: 'Artikelvragen',
}

export type EpSpec = KaartSpec & {
  type: 'epi'
  tags: Tag[]
  vaardigheid: Vaardigheid
  herkomst: Herkomst
  /** sectie-id in de samenvatting */
  sectie: string
  nr: number
  onzeker: boolean
  /** wordt nog nagekeken: wel oefenen, niet in het proefexamen */
  teControleren: boolean
}

type Bron =
  | { k: 'gen'; v: Generator }
  | { k: 'bank'; v: (typeof BANK.vragen)[number] }
  | { k: 'sj'; v: (typeof BANK.sjablonen)[number] }
  | { k: 'st'; v: (typeof BANK.stellingen)[number] }
  | { k: 'mis'; v: (typeof BANK.misvattingen)[number] }
  | { k: 'kp'; v: (typeof BANK.koppel)[number] }
  | { k: 'taart'; v: (typeof BANK.taart)[number]; q: (typeof BANK.taart)[number]['vragen'][number] }
  | { k: 'oud'; v: (typeof BANK.oud)[number] }
  | { k: 'art'; v: (typeof BANK.artikels)[number]; q: (typeof BANK.artikels)[number]['vragen'][number] }
  | { k: 'concept'; v: Tag }
export const BRON_BIJ_KAART = new Map<string, Bron>()

const specs: EpSpec[] = []
const zonder = (id: string, voor: RegExp) => id.replace(voor, '')
function voeg(id: string, bron: Bron, o: { tags: Tag[]; vaardigheid: Vaardigheid; hoofdstuk: number; kop: string; onzeker?: boolean }) {
  if (BRON_BIJ_KAART.has(id)) return
  BRON_BIJ_KAART.set(id, bron)
  const nr = Math.max(0, Math.min(8, o.hoofdstuk))
  specs.push({
    id,
    type: 'epi',
    prof: 'Soubry',
    soort: o.tags[0],
    fsrs: bron.k === 'concept',
    herkomst: bron.k,
    tags: o.tags,
    vaardigheid: o.vaardigheid,
    hoofdstuk: `EP${nr}`,
    nr,
    sectie: sectieVoor(nr || 1, o.kop),
    onzeker: !!o.onzeker,
    teControleren: bron.k === 'art' ? !!(bron.q.teControleren || bron.v.teControleren) : 'v' in bron && typeof bron.v === 'object' && !!(bron.v as { teControleren?: boolean }).teControleren,
  })
}

for (const g of GENERATOREN) voeg(g.id, { k: 'gen', v: g }, { tags: g.tags, vaardigheid: g.vaardigheid, hoofdstuk: g.hoofdstuk, kop: g.kop })
for (const v of BANK.vragen) voeg(`ep:v:${zonder(v.id, /^ep-/)}`, { k: 'bank', v }, { tags: tagsVan(v.tags, v.hoofdstuk, v.kop), vaardigheid: v.vaardigheid, hoofdstuk: v.hoofdstuk, kop: v.kop })
for (const s of BANK.sjablonen) {
  const [h, kop] = kopUitBron(s.bron)
  voeg(`ep:sj:${zonder(s.id, /^ep-sj-/)}`, { k: 'sj', v: s }, { tags: tagsVan(s.tags, h, kop), vaardigheid: s.vaardigheid === 'screening-bias' ? 'bias' : s.vaardigheid === 'rothman' ? 'hill' : s.vaardigheid, hoofdstuk: h || 4, kop })
}
for (const p of BANK.stellingen) voeg(`ep:st:${zonder(p.id, /^ep-st-/)}`, { k: 'st', v: p }, { tags: tagsVan(p.tags, p.hoofdstuk, p.kop), vaardigheid: 'begrip', hoofdstuk: p.hoofdstuk, kop: p.kop })
for (const m of BANK.misvattingen) voeg(`ep:mis:${zonder(m.id, /^ep-mis-/)}`, { k: 'mis', v: m }, { tags: tagsVan(m.tags, m.hoofdstuk, m.kop), vaardigheid: 'begrip', hoofdstuk: m.hoofdstuk, kop: m.kop })
for (const k of BANK.koppel.filter((x) => x.doelen.length >= 4)) voeg(`ep:kp:${zonder(k.id, /^ep-kp-/)}`, { k: 'kp', v: k }, { tags: tagsVan((k.tags as string[] | undefined) ?? [], k.hoofdstuk, k.kop), vaardigheid: k.hoofdstuk === 3 ? 'hill' : k.hoofdstuk === 4 ? 'design' : 'begrip', hoofdstuk: k.hoofdstuk, kop: k.kop })
for (const t of BANK.taart) for (const q of t.vragen) voeg(`ep:tq:${zonder(q.id, /^ep-taart-/)}`, { k: 'taart', v: t, q }, { tags: tagsVan(t.tags, t.hoofdstuk, t.kop), vaardigheid: 'hill', hoofdstuk: t.hoofdstuk, kop: t.kop })
for (const v of BANK.oud) voeg(`ep:ex:${zonder(v.id, /^ep-ex-/)}`, { k: 'oud', v }, { tags: tagsVan(v.tags, v.hoofdstuk, v.kop), vaardigheid: v.vaardigheid, hoofdstuk: v.hoofdstuk, kop: v.kop, onzeker: v.onzeker || v.juist === null })
for (const a of BANK.artikels) for (const q of a.vragen) voeg(`ep:art:${zonder(a.id, /^ep-art-/)}:${zonder(q.id, new RegExp(`^${a.id}-`))}`, { k: 'art', v: a, q }, { tags: tagsVan(q.tags, q.hoofdstuk || 6, q.kop), vaardigheid: 'artikel', hoofdstuk: q.hoofdstuk || 6, kop: q.kop })

/** Alle concrete vragen (zonder de conceptkaarten). */
export const VRAAG_SPECS: readonly EpSpec[] = [...specs]
/** Vragen per concept, zonder onzekere oude vragen en zonder artikelvragen (die horen bij hun artikel). */
export const POOL = new Map<Tag, EpSpec[]>(TAGS.map((t) => [t, VRAAG_SPECS.filter((s) => !s.onzeker && s.herkomst !== 'art' && s.tags.includes(t))]))

export const conceptKaartId = (t: Tag) => `ep:concept:${t}`
const vaardigheidVanPool = (t: Tag): Vaardigheid => {
  const tel = new Map<Vaardigheid, number>()
  for (const s of POOL.get(t)!) tel.set(s.vaardigheid, (tel.get(s.vaardigheid) ?? 0) + 1)
  return [...tel].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'begrip'
}
for (const t of TAGS) if (POOL.get(t)!.length) voeg(conceptKaartId(t), { k: 'concept', v: t }, { tags: [t], vaardigheid: vaardigheidVanPool(t), hoofdstuk: CONCEPTEN[t].hoofdstuk, kop: CONCEPTEN[t].kop })

export const CONCEPT_SPECS: readonly EpSpec[] = specs.filter((s) => s.herkomst === 'concept')
export const SPEC_BY_ID = new Map(specs.map((s) => [s.id, s]))
export const conceptGewicht = (t: Tag) => VAARDIGHEID_GEWICHT[SPEC_BY_ID.get(conceptKaartId(t))?.vaardigheid ?? 'begrip']

// ---------------------------------------------------------------- de vraag zoals de pagina's ze tonen
export type EpiOptie = Optie & { id: string }
export type EpiVraag = { kaartId: string; opgave: Opgave; opties: EpiOptie[]; sectie: string; label: string; herkomst: Herkomst }

const LABEL: Record<Exclude<Herkomst, 'concept'>, string> = {
  gen: 'Oefening',
  bank: 'Vraag',
  sj: 'Herkennen',
  st: 'Stellingen',
  mis: 'Misvatting',
  kp: 'Koppelen',
  taart: 'Taartmodel',
  oud: 'Oud examen',
  art: 'Artikel',
}

/** Opties schudden; "alle/geen van bovenstaande" blijft onderaan. */
const ONDERAAN = /^(alle|geen)\b.*\b(bovenstaande|hierboven|voorgaande|van deze|antwoorden|uitspraken)\b|^beide\b/i
export function naarVraag(o: Opgave, kaartId: string, herkomst: Herkomst, rng: Rng): EpiVraag {
  const lijst = o.vast ? o.opties : [...schudVast(o.opties.filter((x) => !ONDERAAN.test(x.tekst)), rng), ...o.opties.filter((x) => ONDERAAN.test(x.tekst))]
  const spec = SPEC_BY_ID.get(kaartId)
  const sectie = sectieVoor(o.hoofdstuk || spec?.nr || 1, o.kop)
  const label = herkomst === 'concept' ? 'Vraag' : herkomst === 'gen' ? (GENERATOREN.find((g) => g.id === kaartId)?.titel ?? LABEL.gen) : LABEL[herkomst]
  return { kaartId, opgave: o, opties: lijst.map((x, i) => ({ ...x, id: `o${i}` })), sectie, label: o.klassieker && o.klassieker > 1 ? `${label} · klassieker ${o.klassieker}×` : label, herkomst }
}
function schudVast<T>(a: T[], rng: Rng): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

/** De opgave achter een kaart (zonder schudden). */
export function opgaveVoor(id: string, rng: Rng): Opgave | null {
  const b = BRON_BIJ_KAART.get(id)
  if (!b) return null
  switch (b.k) {
    case 'gen':
      return b.v.maak(rng)
    case 'bank':
      return bankOpgave(b.v)
    case 'sj':
      return sjabloonOpgave(b.v, SCENARIO, rng)
    case 'st':
      return stellingOpgave(b.v, rng)
    case 'mis':
      return misvattingOpgave(b.v, BANK.misvattingen, rng)
    case 'kp':
      return koppelOpgave(b.v, rng)
    case 'taart':
      return taartOpgave(b.v, b.q)
    case 'oud':
      return oudOpgave(b.v)
    case 'art':
      return artikelOpgave(b.v, b.q)
    case 'concept': {
      const pool = POOL.get(b.v)!
      return pool.length ? opgaveVoor(pool[Math.floor(rng() * pool.length)].id, rng) : null
    }
  }
}

// ---------------------------------------------------------------- variatie: onthoud welke varianten al getoond zijn
const GEZIEN = 'epi:gezien'
function laadGezien(): Map<string, string[]> {
  try {
    return new Map(JSON.parse(globalThis.localStorage?.getItem(GEZIEN) ?? '[]') as [string, string[]][])
  } catch {
    return new Map()
  }
}
const recent = laadGezien()
const afdruk = (o: Opgave) => {
  let h = 5381
  for (const c of o.vraag + JSON.stringify(o.visual ?? '')) h = (h * 33) ^ c.charCodeAt(0)
  return (h >>> 0).toString(36)
}

/** Een concrete vraag voor een kaart. Zonder vaste rng komen nog niet geziene varianten eerst. */
export function maakEpiVraag(id: string, rng?: Rng): EpiVraag | null {
  const b = BRON_BIJ_KAART.get(id)
  if (!b) return null
  if (b.k === 'concept') {
    const pool = POOL.get(b.v)!
    const r = rng ?? Math.random
    return pool.length ? maakEpiVraag(pool[Math.floor(r() * pool.length)].id, rng) : null
  }
  const r = rng ?? mulberry32(Math.floor(Math.random() * 2 ** 31))
  let o = opgaveVoor(id, r)
  if (!o) return null
  if (!rng) {
    const gezien = recent.get(id) ?? []
    for (let i = 0; i < 12 && gezien.includes(afdruk(o)); i++) o = opgaveVoor(id, r)!
    recent.set(id, [afdruk(o), ...gezien].slice(0, 30))
    try {
      globalThis.localStorage?.setItem(GEZIEN, JSON.stringify([...recent]))
    } catch {
      // opslag vol of geblokkeerd: alleen binnen deze sessie onthouden
    }
  }
  return naarVraag(o, id, b.k, r)
}

/** Korte omschrijving van een kaart, voor lijsten in het rapport. */
export function kaartTekst(id: string): string {
  const b = BRON_BIJ_KAART.get(id)
  if (!b) return id
  switch (b.k) {
    case 'gen':
      return b.v.titel
    case 'bank':
    case 'oud':
      return b.v.vraag.replace(/\s+/g, ' ').slice(0, 140)
    case 'art':
      return `${b.v.titel.slice(0, 60)}: ${b.q.vraag.slice(0, 80)}`
    case 'sj':
      return `Scenario: ${b.v.antwoord}`
    case 'st':
      return `Stellingen over ${b.v.concept.toLowerCase()}`
    case 'mis':
      return b.v.misvatting
    case 'kp':
      return b.v.titel
    case 'taart':
      return `${b.v.titel}: ${b.q.vraag}`
    case 'concept':
      return CONCEPTEN[b.v].label
  }
}

/** Twee of drie korte controlevragen bij een sectie: eerst over deze sectie, dan over de concepten die hier uitgelegd worden. */
export function checkVragen(sectie: string, hoofdstuk: string, rng: Rng = Math.random, n = 3): EpSpec[] {
  const concepten = TAGS.filter((t) => sectieVoor(CONCEPTEN[t].hoofdstuk, CONCEPTEN[t].kop) === sectie)
  const ok = (s: EpSpec) => !s.onzeker && s.herkomst !== 'art'
  const lagen: ((s: EpSpec) => boolean)[] = [
    (s) => ok(s) && s.herkomst !== 'gen' && s.sectie === sectie,
    (s) => ok(s) && s.sectie === sectie,
    (s) => ok(s) && s.tags.some((t) => concepten.includes(t)),
    (s) => ok(s) && s.hoofdstuk === hoofdstuk,
  ]
  const uit: EpSpec[] = []
  for (const laag of lagen) {
    for (const s of schudVast(VRAAG_SPECS.filter(laag), rng)) if (uit.length < n && !uit.includes(s)) uit.push(s)
    if (uit.length >= n) break
  }
  return uit
}
