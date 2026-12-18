// Rapport (puur, getest): hoofdstuk × vaardigheid, "jouw klassieke fouten" uit het logboek en een voorspelde score.
// Vaardigheid = log.soort (de argumentatiestap heeft een eigen log `<id>#red` met soort "argumentatie").
// Een benoemde fout staat in log.gegeven als "fout:<id>,<id>".
import type { LogRec } from '../../lib/db'
import { foutNaam } from './bank'
import { PROFIELEN } from './examen'
import { HOOFDSTUK_CODES, VAARDIGHEDEN, type Hfd, type Vaardigheid } from './types'

export type Cel = { n: number; gemiddeld: number }
export type Rapport = {
  matrix: Record<Hfd, Partial<Record<Vaardigheid, Cel>>>
  fouten: { id: string; naam: string; aantal: number }[]
  /** voorspelde score op 20 (null zonder genoeg gegevens) */
  voorspelling: number | null
  /** op basis van hoeveel antwoorden */
  basis: number
}

/** Alleen de laatste `venster` antwoorden per cel tellen (recent niveau). */
export function maakRapport(logs: readonly LogRec[], examenScores: number[] = [], venster = 40): Rapport {
  const matrix = Object.fromEntries(HOOFDSTUK_CODES.map((h) => [h, {}])) as Rapport['matrix']
  const perCel = new Map<string, number[]>()
  const fouten = new Map<string, number>()
  const gesorteerd = [...logs].filter((l) => l.kaartId.startsWith('bf:') && !l.kaartId.startsWith('bf:fc:')).sort((a, b) => a.ts - b.ts)
  for (const l of gesorteerd) {
    const h = l.hoofdstuk as Hfd
    const v = l.soort as Vaardigheid
    if (!HOOFDSTUK_CODES.includes(h) || !VAARDIGHEDEN.includes(v)) continue
    const k = `${h}|${v}`
    const lijst = perCel.get(k) ?? []
    lijst.push(Math.max(0, Math.min(1, l.punten)))
    perCel.set(k, lijst.slice(-venster))
    if (l.gegeven?.startsWith('fout:')) for (const f of l.gegeven.slice(5).split(',').filter(Boolean)) fouten.set(f, (fouten.get(f) ?? 0) + 1)
  }
  for (const [k, lijst] of perCel) {
    const [h, v] = k.split('|') as [Hfd, Vaardigheid]
    matrix[h][v] = { n: lijst.length, gemiddeld: lijst.reduce((s, x) => s + x, 0) / lijst.length }
  }
  // voorspelling: gemiddelde per hoofdstuk, gewogen zoals het proefexamen van 10 vragen; ontbrekend hoofdstuk = 0
  const gewicht = PROFIELEN[10].perHoofdstuk
  const totaalGewicht = Object.values(gewicht).reduce((s, x) => s + x, 0)
  let basis = 0
  let som = 0
  for (const h of HOOFDSTUK_CODES) {
    const cellen = Object.values(matrix[h]).filter(Boolean) as Cel[]
    const n = cellen.reduce((s, c) => s + c.n, 0)
    basis += n
    const gem = n ? cellen.reduce((s, c) => s + c.gemiddeld * c.n, 0) / n : 0
    som += gewicht[h] * gem
  }
  const uitBank = (20 * som) / totaalGewicht
  const recent = examenScores.slice(-3)
  const uitExamen = recent.length ? recent.reduce((s, x) => s + x, 0) / recent.length : null
  const voorspelling = basis < 20 && uitExamen === null ? null : Math.round((uitExamen === null ? uitBank : basis < 20 ? uitExamen : (uitBank + uitExamen) / 2) * 10) / 10
  return { matrix, fouten: [...fouten].sort((a, b) => b[1] - a[1]).map(([id, aantal]) => ({ id, naam: foutNaam(id), aantal })), voorspelling, basis }
}
