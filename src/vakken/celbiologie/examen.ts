// Samenstelling van oefenreeksen en proefexamens.
import { verdeel } from '../../lib/exam'
import { shuffle, type Rng, type Vraag } from '../../lib/questions'
import { EXAMENVRAGEN } from './data/examen'
import { CEL_SPECS, SPEC_BY_ID, maakCelVraag, type CelSpec } from './kaarten'
import { VAARDIGHEDEN, type Vaardigheid } from './types'

/** Aandeel per vaardigheid in de oude examens (geteld over alle zittingen). */
export function examenVerdeling(): Record<Vaardigheid, number> {
  const tel = Object.fromEntries(VAARDIGHEDEN.map((v) => [v, 0])) as Record<Vaardigheid, number>
  for (const q of EXAMENVRAGEN) tel[q.vaardigheid] += q.zittingen.length
  if (!EXAMENVRAGEN.length) return { rekenen: 22, grafiek: 12, experiment: 12, netwerk: 14, topologie: 8, vergelijken: 12, feit: 14, figuur: 6 }
  return tel
}

/** Gewicht per hoofdstuk, geteld uit de oude examens. */
export function hoofdstukGewicht(): Record<string, number> {
  const tel: Record<string, number> = { CB1: 1, CB2: 4, CB3: 20, CB4: 10, CB5: 8, CB6: 8, CB7: 2, CB8: 3 }
  if (!EXAMENVRAGEN.length) return tel
  const uit: Record<string, number> = {}
  for (const q of EXAMENVRAGEN) uit[`CB${q.hoofdstuk}`] = (uit[`CB${q.hoofdstuk}`] ?? 0) + q.zittingen.length
  return uit
}

export type CelExamenConfig = {
  vak: 'celbiologie'
  preset: 'echt' | 'rekenen' | 'oud'
  aantal: number
  duurMin: number
  /** percentage vragen uit de oude examens */
  oud: number
  verdeling: Record<Vaardigheid, number>
  hoofdstukken: string[]
}

/**
 * Loting zonder terugleggen waarin elk hoofdstuk meetelt volgens zijn gewicht op het examen, hoeveel kaarten het ook heeft.
 * Binnen een hoofdstuk krijgen generatoren en vragen in examenstijl elk evenveel kans, casuskaarten minder.
 */
export function gewogenPerHoofdstuk(pool: CelSpec[], gewicht: Record<string, number>, rng: Rng = Math.random): CelSpec[] {
  const groep = (s: CelSpec) => `${s.hoofdstuk}|${s.kaartSoort}`
  const n = new Map<string, number>()
  for (const s of pool) n.set(groep(s), (n.get(groep(s)) ?? 0) + 1)
  return pool
    .map((s) => ({ s, k: Math.log(rng() || 1e-12) / ((Math.max(0.5, gewicht[s.hoofdstuk] ?? 1) * (s.kaartSoort === 'feit' ? 0.5 : 1)) / n.get(groep(s))!) }))
    .sort((a, b) => b.k - a.k)
    .map((x) => x.s)
}

/** Geen twee keer dezelfde kaart na elkaar. */
export function spreid<T extends { id: string }>(lijst: T[]): T[] {
  const uit = [...lijst]
  for (let i = 1; i < uit.length; i++) {
    if (uit[i].id !== uit[i - 1].id) continue
    const j = uit.findIndex((x, k) => k > i && x.id !== uit[i].id)
    if (j > 0) [uit[i], uit[j]] = [uit[j], uit[i]]
  }
  return uit
}

/** Trek n specs: eerst zonder herhaling, daarna opnieuw uit de generatoren (nieuwe variant). */
function trek(pool: CelSpec[], n: number, rng: Rng): CelSpec[] {
  const uit = shuffle([...pool], rng).slice(0, n)
  const gen = pool.filter((s) => s.kaartSoort === 'generator')
  while (uit.length < n && gen.length) uit.push(...shuffle([...gen], rng).slice(0, n - uit.length))
  return uit
}

export function kiesExamenSpecs(cfg: CelExamenConfig, rng: Rng): CelSpec[] {
  const inScope = CEL_SPECS.filter((s) => cfg.hoofdstukken.includes(s.hoofdstuk))
  const oud = inScope.filter((s) => s.kaartSoort === 'examen')
  const nieuw = inScope.filter((s) => s.kaartSoort !== 'examen')
  if (cfg.preset === 'oud') return shuffle([...oud], rng).slice(0, cfg.aantal)

  const vaardigheden = cfg.preset === 'rekenen' ? (['rekenen', 'grafiek'] as Vaardigheid[]) : VAARDIGHEDEN
  const perSkill = verdeel(cfg.aantal, cfg.verdeling, vaardigheden)
  const nOud = Math.round((cfg.aantal * cfg.oud) / 100)
  const oudPer = verdeel(nOud, perSkill, vaardigheden)
  const gekozen: CelSpec[] = []
  for (const v of vaardigheden) {
    const n = perSkill[v] ?? 0
    if (!n) continue
    const o = shuffle(oud.filter((s) => s.soort === v), rng).slice(0, Math.min(n, oudPer[v] ?? 0))
    // nieuwe vragen: gewogen per hoofdstuk door loting met de examengewichten
    const pool = gewogenPerHoofdstuk(nieuw.filter((s) => s.soort === v), hoofdstukGewicht(), rng)
    const rest = pool.slice(0, n - o.length)
    const gen = pool.filter((s) => s.kaartSoort === 'generator')
    while (o.length + rest.length < n && gen.length) rest.push(...shuffle([...gen], rng).slice(0, n - o.length - rest.length))
    gekozen.push(...o, ...rest)
  }
  if (gekozen.length < cfg.aantal) {
    const over = nieuw.filter((s) => vaardigheden.includes(s.soort as Vaardigheid))
    gekozen.push(...trek(over, cfg.aantal - gekozen.length, rng))
  }
  return spreid(shuffle(gekozen.slice(0, cfg.aantal), rng))
}

export function bouwCelExamen(cfg: CelExamenConfig, rng: Rng): Vraag[] {
  const gezien = new Set<string>()
  const uit: Vraag[] = []
  for (const spec of kiesExamenSpecs(cfg, rng)) {
    let v = maakCelVraag(SPEC_BY_ID.get(spec.id)!, { rng })
    for (let i = 0; i < 8 && v && gezien.has(v.prompt + v.sub); i++) v = maakCelVraag(spec, { rng })
    if (!v) continue
    gezien.add(v.prompt + v.sub)
    uit.push(v)
  }
  return uit
}
