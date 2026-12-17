// Hulpfuncties voor de trainers: toeval met seed, Nederlandse getallen en keuzes.
import type { Keuze, Kop, TrainerStap } from '../types'

export type Rng = () => number

export const kies = <T,>(a: readonly T[], rng: Rng): T => a[Math.floor(rng() * a.length)]
export const geheel = (min: number, max: number, rng: Rng) => min + Math.floor(rng() * (max - min + 1))
/** getal tussen min en max in stappen van `stap` */
export const stapjes = (min: number, max: number, stap: number, rng: Rng) => rondAf(min + stap * geheel(0, Math.round((max - min) / stap), rng), 4)
export const kans = (p: number, rng: Rng) => rng() < p
export function schud<T>(a: readonly T[], rng: Rng): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}
export const neem = <T,>(a: readonly T[], n: number, rng: Rng): T[] => schud(a, rng).slice(0, n)
export const rondAf = (x: number, dec = 0) => Math.round(x * 10 ** dec) / 10 ** dec

/** Nederlands getal: decimale komma, zonder overbodige nullen (tenzij `vast`). */
export function nl(x: number, dec = 1, vast = false): string {
  const r = rondAf(x, dec)
  const t = vast ? Math.abs(r).toFixed(dec) : String(Math.abs(r))
  return (r < 0 ? '−' : '') + t.replace('.', ',')
}

/** Gooi deze fout als een trekking niet bruikbaar is; `metHerkansing` probeert dan opnieuw. */
export class Opnieuw extends Error {}
export function metHerkansing<T>(maak: () => T, pogingen = 80): T {
  for (let i = 0; i < pogingen; i++) {
    try {
      return maak()
    } catch (e) {
      if (!(e instanceof Opnieuw)) throw e
    }
  }
  throw new Error('generator vond geen bruikbare trekking')
}
export const eis = (voorwaarde: boolean) => {
  if (!voorwaarde) throw new Opnieuw()
}

type Fout = string | { tekst: string; waarom?: string }
/** De juiste keuze plus de foute (dubbele teksten vallen weg), geschud. Minstens `min` keuzes, anders opnieuw trekken. */
export function keuzes(juist: Fout, fouten: Fout[], rng: Rng, max = 4, min = 2): Keuze[] {
  const maakK = (f: Fout, j: boolean): Keuze => (typeof f === 'string' ? { tekst: f, juist: j } : { tekst: f.tekst, waarom: f.waarom, juist: j })
  const uit: Keuze[] = [maakK(juist, true)]
  for (const f of fouten) {
    const k = maakK(f, false)
    if (uit.length < max && !uit.some((o) => o.tekst === k.tekst)) uit.push(k)
  }
  eis(uit.length >= min)
  return schud(uit, rng)
}
/** Keuzes in een vaste volgorde (bv. ordinale schalen: mild, matig, ernstig). */
export function vasteKeuzes(lijst: string[], juist: string, waarom: Record<string, string> = {}): Keuze[] {
  if (!lijst.includes(juist)) throw new Error(`juist antwoord "${juist}" ontbreekt in de keuzes`)
  return lijst.map((t) => ({ tekst: t, juist: t === juist, waarom: waarom[t] }))
}

export const kop = (h: number, k: string): Kop => ({ h, kop: k })
export const bronVan = (k: Kop) => `H${k.h} › ${k.kop}`
/** Een stap met de bron afgeleid uit de kop. */
export const stap = (s: Omit<TrainerStap, 'bron'> & { bron?: string }): TrainerStap => ({ ...s, bron: s.bron ?? bronVan(s.kop) })
