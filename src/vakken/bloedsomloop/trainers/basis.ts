// Gedeelde hulpjes voor de generatoren van de trainers: toeval met seed, Nederlandse getallen, opties bouwen.
// Gebruik voor toeval alleen de meegegeven `rng` (nooit Math.random): dan is elke opgave herhaalbaar.
import { mulberry32, type Rng } from '../../../lib/questions'
import type { GetalAntwoord, MCAntwoord, Optie } from './types'

export { mulberry32, type Rng }

export const kies = <T,>(a: readonly T[], rng: Rng): T => a[Math.floor(rng() * a.length)]
/** geheel getal tussen min en max (beide inbegrepen) */
export const geheel = (min: number, max: number, rng: Rng) => min + Math.floor(rng() * (max - min + 1))
/** getal tussen min en max in stappen van `stap` */
export const stapjes = (min: number, max: number, stap: number, rng: Rng) => rondAf(min + stap * geheel(0, Math.round((max - min) / stap), rng), 6)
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

/** Nederlands getal: decimale komma, echte minteken, zonder overbodige nullen (tenzij `vast`). */
export function nl(x: number, dec = 2, vast = false): string {
  const r = rondAf(x, dec)
  const t = vast ? Math.abs(r).toFixed(dec) : String(Math.abs(r))
  return (r < 0 ? '−' : '') + t.replace('.', ',')
}

/** Lees een getypt getal: komma of punt, spaties, echte minteken. `null` als het geen getal is. */
export function leesGetal(tekst: string): number | null {
  const t = tekst.trim().replace(/\s/g, '').replace(/[−–]/g, '-').replace(',', '.')
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null
  const x = Number(t)
  return Number.isFinite(x) ? x : null
}

/** Gooi deze fout als een trekking niet bruikbaar is; `metHerkansing` probeert dan opnieuw met dezelfde rng. */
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

/**
 * Meerkeuze: de juiste tekst plus foute opties met hun benoemde fout, ontdubbeld en geschud (max `max`).
 * Minder dan `min` opties over → Opnieuw (vang op met metHerkansing).
 */
export function mc(juist: string, fouten: { tekst: string; fout: string }[], rng: Rng, max = 4, min = 3): MCAntwoord {
  const opties: Optie[] = [{ tekst: juist }]
  const gezien = new Set([juist.trim().toLowerCase()])
  for (const f of fouten) {
    const k = f.tekst.trim().toLowerCase()
    if (opties.length < max && !gezien.has(k)) {
      gezien.add(k)
      opties.push({ tekst: f.tekst, fout: f.fout })
    }
  }
  eis(opties.length >= min)
  const geschud = schud(opties, rng)
  return { vorm: 'mc', opties: geschud, juist: geschud.findIndex((o) => !o.fout) }
}

/** Meerkeuze in vaste volgorde (bv. stijgt / daalt / blijft gelijk). */
export function mcVast(lijst: string[], juist: string, fout: Record<string, string>): MCAntwoord {
  const i = lijst.indexOf(juist)
  if (i < 0) throw new Error(`juist antwoord "${juist}" ontbreekt in de keuzes`)
  return { vorm: 'mc', opties: lijst.map((t) => (t === juist ? { tekst: t } : { tekst: t, fout: fout[t] ?? 'Niet de juiste richting.' })), juist: i }
}

/**
 * Getalvraag; typische fouten die binnen de marge van het juiste antwoord (of van elkaar) vallen, vallen weg.
 * Standaardmarge 3 %.
 */
export function getal(juist: number, opties: Omit<GetalAntwoord, 'vorm' | 'juist' | 'marge'> & { marge?: number } = {}): GetalAntwoord {
  const a: GetalAntwoord = { vorm: 'getal', juist, marge: opties.marge ?? 0.03, ...opties }
  const binnen = (x: number, y: number) => Math.abs(x - y) <= Math.max(a.marge * Math.abs(y), a.margeAbs ?? 0) + 1e-12
  const fouten: { waarde: number; fout: string }[] = []
  for (const f of opties.fouten ?? []) if (Number.isFinite(f.waarde) && !binnen(f.waarde, juist) && !fouten.some((g) => binnen(f.waarde, g.waarde))) fouten.push(f)
  return { ...a, fouten }
}
