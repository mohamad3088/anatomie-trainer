// Kleine hulpjes voor de generatoren. Toeval komt uitsluitend uit `rng`.
import { shuffle, type Rng } from '../../lib/questions'
import type { Optie, Opgave, PsyType } from './types'

export const kies = <T>(rng: Rng, a: readonly T[]): T => a[Math.floor(rng() * a.length)]
export const geheel = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1))
export const husselen = <T>(rng: Rng, a: readonly T[]): T[] => shuffle([...a], rng)
export const neem = <T>(rng: Rng, a: readonly T[], n: number): T[] => husselen(rng, a).slice(0, n)

export const VROUWEN = ['Els', 'Sofie', 'Amina', 'Lotte', 'Fatima', 'Marie', 'Noor', 'Hanne', 'Yasmine', 'Julie', 'Greet', 'Priya', 'Charlotte', 'Anja', 'Lina', 'Katrien', 'Sara', 'Femke', 'Nadia', 'Ines']
export const MANNEN = ['Jan', 'Pieter', 'Youssef', 'Bram', 'Karim', 'Thomas', 'Lukas', 'Mehdi', 'Wout', 'Kobe', 'Ruben', 'David', 'Arne', 'Simon', 'Hamza', 'Dries', 'Niels', 'Marco', 'Jonas', 'Stijn']

/** Vul {v}, {v2}, {m}, {m2} met namen. */
export function metNamen(rng: Rng, tekst: string): string {
  const v = husselen(rng, VROUWEN)
  const m = husselen(rng, MANNEN)
  return tekst.replace(/\{(v|m)(2?)\}/g, (_t, g: string, n: string) => (g === 'v' ? v : m)[n ? 1 : 0])
}

/** Getal in Belgische schrijfwijze. */
export const nl = (x: number, decimalen = 0) => x.toFixed(decimalen).replace('.', ',')

/** Opgave met één juiste optie en drie foute: [tekst, waarom]. */
export function opgave(type: PsyType, vraag: string, juist: string, uitleg: string[], fouten: [string, string, string?][], rest: Partial<Opgave> = {}): Opgave {
  const opties: Optie[] = [{ tekst: juist, juist: true }, ...fouten.map(([tekst, waarom, mis]) => ({ tekst, waarom, mis }))]
  return { type, vraag, opties, uitleg, ...rest }
}

/** Kies `n` foute opties met verschillende tekst, ook verschillend van de juiste. */
export function afleiders(rng: Rng, juist: string, kandidaten: [string, string, string?][], n = 3): [string, string, string?][] {
  const gezien = new Set([juist])
  const uit: [string, string, string?][] = []
  for (const k of husselen(rng, kandidaten)) {
    if (gezien.has(k[0])) continue
    gezien.add(k[0])
    uit.push(k)
    if (uit.length === n) break
  }
  return uit
}
