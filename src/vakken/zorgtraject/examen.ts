// Examensimulatie: samenstellen (presets) en punten berekenen. Puur (geen React, geen Dexie) zodat het getest wordt.
// Puntenverdeling binnen een onderdeel is een SCHATTING (de examenanalyse kent alleen HK 30 / ANE 30 / IZ 30 / SEM 10).
import { CASUSSEN, HOOFDVRAGEN, HOOFDVRAAG_GEWICHT, ITEMS, isEigen, type Bouwsteen, type Item } from './bank'
import { schud } from './gen/basis'
import type { Casus, CasusVraag, Hoofdvraag } from './schema'
import { roosterFractie, scoreCasus, scoreStelling, type CasusAntwoord } from './score'

export type Preset = 'juni2026' | 'oud' | 'casus' | 'mkv'
export const PRESET_LABEL: Record<Preset, { titel: string; uitleg: string }> = {
  juni2026: { titel: 'Zoals juni 2026', uitleg: 'Per onderdeel één hoofdvraag (volgens hoe vaak ze gevraagd werd), ± 10 meerkeuzevragen ANE, IZ en SEM, en één gedeelde casus met vragen van ANE, IZ en HK. HK 30 · ANE 30 · IZ 30 · SEM 10.' },
  oud: { titel: 'Oude stijl', uitleg: 'ANE: hoofdvraag en 5 juist/fout-stellingen met verbetering. HK: hoofdvraag en 5 korte conceptvragen. IZ: hoofdvraag en 10 meerkeuzevragen. SEM: 10 meerkeuzevragen.' },
  casus: { titel: 'Alleen casus', uitleg: 'Eén volledige casus van oude examens, stap voor stap, zonder feedback tussendoor.' },
  mkv: { titel: 'Alleen meerkeuze', uitleg: '10 meerkeuzevragen per onderdeel (ANE, IZ, SEM, HK).' },
}
export const ONDERDELEN_EXAMEN = ['ANE', 'IZ', 'SEM', 'HK'] as const
export type ExamOnderdeel = (typeof ONDERDELEN_EXAMEN)[number]

export type ExamVraag =
  | { soort: 'mkv' | 'stelling' | 'kortopen'; id: string; onderdeel: ExamOnderdeel; punten: number }
  | { soort: 'hoofdvraag'; id: string; onderdeel: ExamOnderdeel; punten: number }
  | { soort: 'casus'; casus: string; stap: number; id: string; onderdeel: ExamOnderdeel; punten: number }

export type ExamAntwoord =
  | { soort: 'mkv'; keuze: number | null }
  | { soort: 'stelling'; jf: boolean | null; verbetering: string; verbeteringOk: boolean }
  | { soort: 'open'; tekst: string; aan: number[] }
  | { soort: 'casus'; a: CasusAntwoord }

type Rng = () => number

/** Gewogen trekking (gewicht 0 valt weg). */
export function gewogen<T>(lijst: T[], gewicht: (x: T) => number, rng: Rng): T | undefined {
  const kandidaten = lijst.filter((x) => gewicht(x) > 0)
  const totaal = kandidaten.reduce((s, x) => s + gewicht(x), 0)
  let r = rng() * totaal
  for (const x of kandidaten) {
    r -= gewicht(x)
    if (r < 0) return x
  }
  return kandidaten.at(-1)
}

const veilig = (x: Item) => !x.teControleren
/** n items: eerst zonder twijfel, aangevuld met twijfelitems als er te weinig zijn. */
function trek(lijst: Item[], n: number, rng: Rng): Item[] {
  const goed = schud(lijst.filter(veilig), rng)
  return [...goed, ...schud(lijst.filter((x) => !veilig(x)), rng)].slice(0, n)
}
const mkvVan = (o: ExamOnderdeel) => ITEMS.filter((x) => x.vorm === 'mkv' && x.onderdeel === o)

export function trekHoofdvraag(o: ExamOnderdeel, rng: Rng): Hoofdvraag | undefined {
  return gewogen(HOOFDVRAGEN.filter((h) => h.onderdeel === o && !isEigen(h)), (h) => HOOFDVRAAG_GEWICHT[h.id] ?? 0, rng)
}

const vragenVan = (c: Casus) => c.stappen.flatMap((s, stap) => s.vragen.map((v) => ({ v, stap, onderdeel: (v.onderdeel ?? s.onderdeel) as string })))

/** Casus voor de juni-preset: van een oud examen, met vragen van ANE, IZ én HK. */
export function trekCasus(rng: Rng): Casus {
  const volledig = (c: Casus) => ['ANE', 'IZ', 'HK'].every((o) => vragenVan(c).some((x) => x.onderdeel === o))
  const examen = CASUSSEN.filter((c) => c.herkomst === 'examen' && volledig(c))
  const pool = examen.length ? examen : CASUSSEN.filter(volledig)
  return pool[Math.floor(rng() * pool.length)]
}

/** Casusvragen van één onderdeel, samen `totaal` punten (gelijk verdeeld). */
function casusDeel(c: Casus, o: ExamOnderdeel, totaal: number): ExamVraag[] {
  const lijst = vragenVan(c).filter((x) => x.onderdeel === o)
  return lijst.map((x) => ({ soort: 'casus', casus: c.id, stap: x.stap, id: x.v.id, onderdeel: o, punten: totaal / lijst.length }))
}

export function stelSamen(preset: Preset, rng: Rng): ExamVraag[] {
  const uit: ExamVraag[] = []
  const hv = (o: ExamOnderdeel, punten: number) => {
    const h = trekHoofdvraag(o, rng)
    if (h) uit.push({ soort: 'hoofdvraag', id: h.id, onderdeel: o, punten })
    return !!h
  }
  const items = (lijst: Item[], o: ExamOnderdeel, n: number, punten: number) => {
    for (const x of trek(lijst, n, rng)) uit.push({ soort: x.vorm as 'mkv' | 'stelling' | 'kortopen', id: x.id, onderdeel: o, punten })
  }
  if (preset === 'juni2026') {
    const c = trekCasus(rng)
    for (const o of ['ANE', 'IZ'] as const) {
      const casus = casusDeel(c, o, 10)
      hv(o, casus.length ? 10 : 20)
      items(mkvVan(o), o, 10, 1)
    }
    items(mkvVan('SEM'), 'SEM', 10, 1)
    const casusHK = casusDeel(c, 'HK', 15)
    hv('HK', casusHK.length ? 15 : 30)
    uit.push(...casusDeel(c, 'ANE', 10), ...casusDeel(c, 'IZ', 10), ...casusHK)
    // volgorde van de casus: zoals de stappen
    const casusVragen = new Map(vragenVan(c).map((x, i) => [x.v.id, i]))
    const vast = uit.filter((v) => v.soort !== 'casus')
    const cs = uit.filter((v) => v.soort === 'casus').sort((a, b) => casusVragen.get(a.id)! - casusVragen.get(b.id)!)
    return [...vast, ...cs]
  }
  if (preset === 'oud') {
    hv('ANE', 15)
    // stellingen die fout zijn (met verbetering), bij voorkeur uit oude examens
    const st = ITEMS.filter((x) => x.vorm === 'stelling' && x.onderdeel === 'ANE')
    const oudSt = st.filter((x) => x.oud)
    items(oudSt.length >= 5 ? oudSt : st, 'ANE', 5, 3)
    hv('HK', 15)
    items(ITEMS.filter((x) => x.vorm === 'kortopen' && x.onderdeel === 'HK'), 'HK', 5, 3)
    hv('IZ', 15)
    items(mkvVan('IZ'), 'IZ', 10, 1.5)
    items(mkvVan('SEM'), 'SEM', 10, 1)
    return uit
  }
  if (preset === 'casus') {
    const examen = CASUSSEN.filter((c) => c.herkomst === 'examen')
    const c = examen[Math.floor(rng() * examen.length)]
    return vragenVan(c).filter((x) => (ONDERDELEN_EXAMEN as readonly string[]).includes(x.onderdeel)).map((x) => ({ soort: 'casus', casus: c.id, stap: x.stap, id: x.v.id, onderdeel: x.onderdeel as ExamOnderdeel, punten: 1 }))
  }
  for (const o of ONDERDELEN_EXAMEN) items(mkvVan(o), o, 10, 1)
  return uit
}

// ---------------------------------------------------------------- antwoorden en punten
export type Bronnen = {
  item: (id: string) => Item | undefined
  hoofdvraag: (id: string) => Hoofdvraag | undefined
  casusvraag: (id: string) => CasusVraag | undefined
}

export function leegExamAntwoord(v: ExamVraag, cv?: CasusVraag, schudF: <T>(a: T[]) => T[] = (a) => a, leeg?: (v: CasusVraag, s: <T>(a: T[]) => T[]) => CasusAntwoord): ExamAntwoord {
  if (v.soort === 'mkv') return { soort: 'mkv', keuze: null }
  if (v.soort === 'stelling') return { soort: 'stelling', jf: null, verbetering: '', verbeteringOk: false }
  if (v.soort === 'casus' && cv && leeg) return { soort: 'casus', a: leeg(cv, schudF) }
  return { soort: 'open', tekst: '', aan: [] }
}

/** Moet de student dit na het examen zelf beoordelen (rooster of verbetering)? */
export function zelfBeoordelen(v: ExamVraag, b: Bronnen, a?: ExamAntwoord): boolean {
  if (v.soort === 'hoofdvraag' || v.soort === 'kortopen') return true
  if (v.soort === 'casus') return b.casusvraag(v.id)?.vorm === 'kortopen'
  if (v.soort === 'stelling') return a?.soort === 'stelling' && a.jf === false && b.item(v.id)?.vorm === 'stelling' && !(b.item(v.id) as { juist: boolean }).juist
  return false
}

/** Fractie juist (0–1) van één examenvraag. Leeg = 0; er is geen giscorrectie. */
export function fractie(v: ExamVraag, a: ExamAntwoord | undefined, b: Bronnen): number {
  if (!a) return 0
  if (v.soort === 'mkv') {
    const x = b.item(v.id)
    return x?.vorm === 'mkv' && a.soort === 'mkv' && a.keuze === x.juist ? 1 : 0
  }
  if (v.soort === 'stelling') {
    const x = b.item(v.id)
    return x?.vorm === 'stelling' && a.soort === 'stelling' ? scoreStelling(x.juist, a) : 0
  }
  if (v.soort === 'kortopen') {
    const x = b.item(v.id)
    return x?.vorm === 'kortopen' && a.soort === 'open' ? roosterFractie(x.bouwstenen, a.aan) : 0
  }
  if (v.soort === 'hoofdvraag') {
    const h = b.hoofdvraag(v.id)
    return h && a.soort === 'open' ? roosterFractie(h.bouwstenen as Bouwsteen[], a.aan) : 0
  }
  const cv = b.casusvraag(v.id)
  return cv && a.soort === 'casus' ? scoreCasus(cv, a.a) : 0
}

export type ExamUitslag = { score: number; max: number; procent: number; perOnderdeel: Record<string, { punten: number; max: number }> }

export function scoreExamen(vragen: ExamVraag[], antwoorden: (ExamAntwoord | undefined)[], b: Bronnen): ExamUitslag {
  const per: Record<string, { punten: number; max: number }> = {}
  let score = 0
  let max = 0
  vragen.forEach((v, i) => {
    const p = fractie(v, antwoorden[i], b) * v.punten
    score += p
    max += v.punten
    per[v.onderdeel] ??= { punten: 0, max: 0 }
    per[v.onderdeel].punten += p
    per[v.onderdeel].max += v.punten
  })
  const rond = (x: number) => Math.round(x * 100) / 100
  for (const k of Object.keys(per)) per[k] = { punten: rond(per[k].punten), max: rond(per[k].max) }
  return { score: rond(score), max: rond(max), procent: max ? Math.round((100 * score) / max) : 0, perOnderdeel: per }
}
