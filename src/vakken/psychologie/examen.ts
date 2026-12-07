// Samenstelling van proefexamens: 20 vragen Van Diest (H1–H9) en 10 Vandenberghe (H10), met giscorrectie.
import { verdeel } from '../../lib/exam'
import { shuffle, type Rng, type Vraag } from '../../lib/questions'
import { EXAMENVRAGEN } from './data/examen'
import { PSY_SPECS, maakPsyVraag, type PsySpec } from './kaarten'

export type Soortgroep = 'herkennen' | 'kennis' | 'niet' | 'mechanisme' | 'rekenen' | 'onderzoek'
export const GROEP_LABEL: Record<Soortgroep, string> = {
  herkennen: 'Situatie ↔ begrip',
  kennis: 'Inzicht en toepassing',
  niet: 'Wat klopt niet / twee stellingen',
  mechanisme: 'Mechanisme en volgorde',
  rekenen: 'Rekenen',
  onderzoek: 'Onderzoek en tabellen',
}
export const SOORTGROEPEN = Object.keys(GROEP_LABEL) as Soortgroep[]
export const groepVan = (soort: string): Soortgroep => {
  if (soort === 'herkennen' || soort === 'omgekeerd') return 'herkennen'
  if (soort === 'niet' || soort === 'stellingen') return 'niet'
  if (soort === 'mechanisme' || soort === 'volgorde') return 'mechanisme'
  if (soort === 'rekenen' || soort === 'onderzoek') return soort
  return 'kennis'
}

/** Standaardverdeling, afgeleid van wat in de reconstructies opviel. */
export const VERDELING: Record<Soortgroep, number> = { herkennen: 40, kennis: 20, niet: 15, mechanisme: 10, rekenen: 5, onderzoek: 10 }

/** Gewicht per hoofdstuk, geteld uit de oude examens (elke zitting telt). */
export function hoofdstukGewicht(): Record<string, number> {
  const uit: Record<string, number> = Object.fromEntries(Array.from({ length: 10 }, (_x, i) => [`PS${i + 1}`, 1]))
  for (const { hoofdstuk, vraag } of EXAMENVRAGEN) uit[`PS${hoofdstuk}`] += (vraag[11]?.z ?? '').split(' ').filter(Boolean).length
  return uit
}

export type PsyExamenConfig = {
  vak: 'psychologie'
  preset: 'echt' | 'lang' | 'oud' | 'klassiekers'
  vanDiest: number
  vandenberghe: number
  duurMin: number
  /** percentage vragen uit de oude examens */
  oud: number
  oudCurriculum: boolean
  hoofdstukken: string[]
}

/** Gewogen loting zonder teruglegging. */
function loot(pool: PsySpec[], n: number, gewicht: (s: PsySpec) => number, rng: Rng): PsySpec[] {
  if (n <= 0) return []
  return pool
    .map((s) => ({ s, k: rng() ** (1 / Math.max(0.05, gewicht(s))) }))
    .sort((a, b) => b.k - a.k)
    .slice(0, n)
    .map((x) => x.s)
}

/** Hoofdstukgewicht gedeeld door het aantal kaarten, zodat een hoofdstuk met veel kaarten niet overheerst. Klassiekers wegen dubbel. */
function gewichtFunctie(pool: PsySpec[]) {
  const hg = hoofdstukGewicht()
  const aantal = new Map<string, number>()
  for (const s of pool) aantal.set(s.hoofdstuk, (aantal.get(s.hoofdstuk) ?? 0) + 1)
  return (s: PsySpec) => ((hg[s.hoofdstuk] ?? 1) / aantal.get(s.hoofdstuk)!) * 20 * (s.klassieker ? 2 : 1)
}

function kiesDeel(pool: PsySpec[], n: number, cfg: PsyExamenConfig, rng: Rng): PsySpec[] {
  const gewicht = gewichtFunctie(pool)
  const oud = pool.filter((s) => s.kaartSoort === 'examen')
  const nieuw = pool.filter((s) => s.kaartSoort !== 'examen')
  if (cfg.preset === 'oud') return loot(oud, n, gewicht, rng)
  const perGroep = verdeel(n, VERDELING, SOORTGROEPEN)
  const oudPer = verdeel(Math.round((n * cfg.oud) / 100), perGroep, SOORTGROEPEN)
  const uit: PsySpec[] = []
  for (const g of SOORTGROEPEN) {
    const wil = perGroep[g] ?? 0
    const o = loot(oud.filter((s) => groepVan(s.soort) === g), Math.min(wil, oudPer[g] ?? 0), gewicht, rng)
    uit.push(...o, ...loot(nieuw.filter((s) => groepVan(s.soort) === g), wil - o.length, gewicht, rng))
  }
  // sommige types bestaan niet in elk deel (bv. rekenen): vul aan met de rest
  const gekozen = new Set(uit.map((s) => s.id))
  uit.push(...loot(nieuw.filter((s) => !gekozen.has(s.id)), n - uit.length, gewicht, rng))
  return uit.slice(0, n)
}

export function kiesExamenSpecs(cfg: PsyExamenConfig, rng: Rng): PsySpec[] {
  const inScope = PSY_SPECS.filter((s) => cfg.hoofdstukken.includes(s.hoofdstuk) && (cfg.oudCurriculum || !s.oud) && (cfg.preset !== 'klassiekers' || s.klassieker))
  const deelIII = inScope.filter((s) => s.hoofdstuk === 'PS10')
  const rest = inScope.filter((s) => s.hoofdstuk !== 'PS10')
  return shuffle([...kiesDeel(rest, cfg.vanDiest, cfg, rng), ...kiesDeel(deelIII, cfg.vandenberghe, cfg, rng)], rng)
}

export function bouwPsyExamen(cfg: PsyExamenConfig, rng: Rng): Vraag[] {
  const gezien = new Set<string>()
  const uit: Vraag[] = []
  for (const spec of kiesExamenSpecs(cfg, rng)) {
    let v = maakPsyVraag(spec, { rng })
    for (let i = 0; i < 8 && v && gezien.has(v.prompt); i++) v = maakPsyVraag(spec, { rng })
    if (!v) continue
    gezien.add(v.prompt)
    uit.push(v)
  }
  return uit
}
