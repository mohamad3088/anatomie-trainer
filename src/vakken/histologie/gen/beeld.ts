// Preparaten opzoeken en er een deterministische variant van maken (uitsnede, draai,
// spiegeling, tint), zodat je het beeld leert lezen in plaats van de foto te onthouden.
import { kans, kies } from '../../celbiologie/basis'
import type { Rng } from '../../../lib/questions'
import ruw from '../data/preparaten.json'
import type { HistoBeeld, Moeilijkheid, Preparaat } from '../types'

export const PREPARATEN = ruw as unknown as Preparaat[]
export const PREPARAAT = new Map(PREPARATEN.map((p) => [p.id, p]))

/** Preparaten die je als "Wat is dit?" kan tonen. */
export const herkenbaar = (weefsel: string) => PREPARATEN.filter((p) => p.weefsel === weefsel && p.herken !== false)
export const metStructuur = (structuur: string) => PREPARATEN.filter((p) => p.structuren.some((s) => s.id === structuur))

export type BeeldOpties = {
  moeilijkheid?: Moeilijkheid
  /** punten die zeker zichtbaar moeten blijven; ze krijgen een pijl */
  markers?: { x: number; y: number; label: string }[]
  /** punten die enkel in beeld moeten blijven (zonder pijl) */
  houd?: { x: number; y: number }[]
  /** geen uitsnede of draai (bv. werkzitting, oude examenvraag) */
  volledig?: boolean
  label?: string
  benaderd?: boolean
}

const rond = (x: number) => Math.round(x * 1000) / 1000

/** Een uitsnede van breedte/hoogte `deel` die alle punten met marge bevat. */
function uitsnede(punten: { x: number; y: number }[], deel: number, rng: Rng): [number, number, number, number] {
  const marge = 0.07
  const as = (waarden: number[]): [number, number] => {
    const min = waarden.length ? Math.max(0, Math.min(...waarden) - marge) : 1
    const max = waarden.length ? Math.min(1, Math.max(...waarden) + marge) : 0
    const maat = waarden.length ? Math.max(deel, max - min) : deel
    const van = waarden.length ? Math.max(0, max - maat) : 0
    const tot = waarden.length ? Math.min(1 - maat, min) : 1 - maat
    return [rond(van + (Math.max(van, tot) - van) * rng()), rond(Math.min(1, maat))]
  }
  const [x, b] = as(punten.map((p) => p.x))
  const [y, h] = as(punten.map((p) => p.y))
  return [x, y, Math.min(b, rond(1 - x)), Math.min(h, rond(1 - y))]
}

export function maakBeeld(p: Preparaat, rng: Rng, opt: BeeldOpties = {}): HistoBeeld {
  const m = opt.moeilijkheid ?? 2
  const markers = opt.markers?.length ? opt.markers : undefined
  const basis: HistoBeeld = {
    prep: p.id,
    bestand: p.bestand,
    b: p.b,
    h: p.h,
    uitsnede: [0, 0, 1, 1],
    rot: 0,
    spiegel: false,
    tint: 0,
    markers,
    maskers: p.maskers,
    label: opt.label,
    benaderd: opt.benaderd,
  }
  if (opt.volledig) return basis
  const deel = m === 1 ? 0.95 : m === 2 ? 0.82 + rng() * 0.13 : 0.68 + rng() * 0.15
  const punten = [...(markers ?? []), ...(opt.houd ?? [])]
  const u = uitsnede(punten, deel, rng)
  const verhouding = (u[2] * p.b) / (u[3] * p.h)
  // een zeer breed of hoog beeld blijft liggen zoals het is, anders wordt het onleesbaar klein
  const draaien: HistoBeeld['rot'][] = verhouding > 0.75 && verhouding < 1.34 ? [0, 90, 180, 270] : [0, 180]
  const beeld: HistoBeeld = { ...basis, uitsnede: u, rot: m === 1 ? 0 : kies(draaien, rng), spiegel: kans(0.5, rng), tint: kans(0.25, rng) ? rond(0.25 + rng() * 0.4) : 0 }
  if (m === 3 && !markers) {
    const [x, y, w, h] = u
    const d = 0.5
    beeld.detail = [rond(x + w * (1 - d) * rng()), rond(y + h * (1 - d) * rng()), rond(w * d), rond(h * d)]
  }
  return beeld
}

/** Een willekeurig voorkomen van een structuur op een preparaat, als punt met pijl. */
export function markerVoor(p: Preparaat, structuur: string, rng: Rng, label = ''): { x: number; y: number; label: string } {
  const s = kies(p.structuren.filter((x) => x.id === structuur), rng)
  return { x: s.x, y: s.y, label }
}
