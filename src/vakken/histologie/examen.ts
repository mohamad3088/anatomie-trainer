// Samenstelling van het proefexamen histologie: 20 meerkeuzevragen, ongeveer de helft met foto,
// verdeeld over de hoofdstukken volgens hoe vaak ze in de reconstructies voorkwamen.
import { verdeel } from '../../lib/exam'
import { shuffle, type Rng, type Vraag } from '../../lib/questions'
import { EXAMENVRAGEN } from './data/examen'
import { HISTO_SPECS, maakHistoVraag, type HistoSpec } from './kaarten'
import { HOOFDSTUKKEN } from './types'

export const HS_CODES = HOOFDSTUKKEN.map((h) => `HS${h}`)

/** Aantal examenvragen per hoofdstuk uit het huidige curriculum (elke zitting telt). */
export function hoofdstukGewicht(): Record<string, number> {
  const uit: Record<string, number> = Object.fromEntries(HS_CODES.map((h) => [h, 1]))
  for (const q of EXAMENVRAGEN) if (!q.oud) uit[`HS${q.hoofdstuk}`] += q.zittingen.length
  return uit
}

export type HistoExamenConfig = {
  vak: 'histologie'
  aantal: number
  duurMin: number
  /** percentage vragen uit de oude examens */
  oud: number
  /** percentage vragen met een foto */
  foto: number
  hoofdstukken: string[]
}

export const STANDAARD_EXAMEN: HistoExamenConfig = { vak: 'histologie', aantal: 20, duurMin: 30, oud: 30, foto: 50, hoofdstukken: HS_CODES }

/** Gewogen loting zonder herhaling: klassiekers en recente examenvragen komen vaker aan bod. */
function loot(pool: HistoSpec[], rng: Rng): HistoSpec[] {
  const gewicht = (s: HistoSpec) => (s.klassieker ? 2.5 : 1) * (s.groep === 'foto' ? 1.4 : s.groep === 'structuur' ? 0.7 : 1)
  return pool
    .map((s) => ({ s, k: rng() ** (1 / gewicht(s)) }))
    .sort((a, b) => b.k - a.k)
    .map((x) => x.s)
}

export function kiesExamenSpecs(cfg: HistoExamenConfig, rng: Rng): HistoSpec[] {
  const inScope = HISTO_SPECS.filter((s) => cfg.hoofdstukken.includes(s.hoofdstuk))
  const perH = verdeel(cfg.aantal, hoofdstukGewicht(), cfg.hoofdstukken)
  // vaste quota voor oud en foto, door elkaar over de hele reeks verdeeld
  const plaatsen = (n: number) => shuffle(Array.from({ length: cfg.aantal }, (_, i) => i < n), rng)
  const oud = plaatsen(Math.round((cfg.aantal * cfg.oud) / 100))
  const foto = plaatsen(Math.round((cfg.aantal * cfg.foto) / 100))
  const hoofdstukken = shuffle(cfg.hoofdstukken.flatMap((h) => Array<string>(perH[h] ?? 0).fill(h)), rng)
  const pool = loot(inScope, rng)
  const gebruikt = new Set<string>()
  const uit: HistoSpec[] = []
  for (let i = 0; i < cfg.aantal; i++) {
    const vrij = pool.filter((s) => !gebruikt.has(s.id))
    if (!vrij.length) break
    const wil = [
      (s: HistoSpec) => s.hoofdstuk === hoofdstukken[i],
      (s: HistoSpec) => (s.groep === 'examen') === oud[i],
      (s: HistoSpec) => s.foto === foto[i],
    ]
    // versoepel in deze volgorde: eerst oud/nieuw, dan hoofdstuk, de fotoverhouding het langst bewaren
    const pogingen = [[0, 1, 2], [0, 2], [2, 1], [2], []]
    let keuze = vrij[0]
    for (const p of pogingen) {
      const k = vrij.find((s) => p.every((n) => wil[n](s)))
      if (k) {
        keuze = k
        break
      }
    }
    gebruikt.add(keuze.id)
    uit.push(keuze)
  }
  return uit
}

export function bouwHistoExamen(cfg: HistoExamenConfig, rng: Rng): Vraag[] {
  const gezien = new Set<string>()
  const uit: Vraag[] = []
  const afdruk = (v: Vraag) => [v.prompt, v.sub, v.antwoordTekst, ...(v.histoBeelden ?? []).map((b) => b.prep)].join('|')
  for (const spec of kiesExamenSpecs(cfg, rng)) {
    let v = maakHistoVraag(spec, { rng })
    for (let i = 0; i < 8 && v && gezien.has(afdruk(v)); i++) v = maakHistoVraag(spec, { rng })
    if (!v) continue
    gezien.add(afdruk(v))
    uit.push(v)
  }
  return uit
}
