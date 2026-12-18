// Intuïtie (H5–H6): betrouwbaarheidsinterval en standaardfout, herhaalde steekproeven, type I/II-fout (power alleen
// ter illustratie) en meervoudig toetsen. Puur, getest in logica.test.ts.
import { kwantiel, maakRng, normaal, phi } from './basis'

/** z-waarde bij een tweezijdig betrouwbaarheidsniveau (0,95 → 1,96). */
export const zVoor = (niveau: number) => kwantiel(1 - (1 - niveau) / 2)

/** H5 › Standaardafwijking, standaardfout en de 1,96: SE = s/√n, halve breedte = z · SE. */
export function biBreedte(n: number, s: number, niveau: number) {
  const z = zVoor(niveau)
  const se = s / Math.sqrt(n)
  return { z, se, half: z * se, breedte: 2 * z * se }
}

export type Interval = { gemiddelde: number; onder: number; boven: number; mist: boolean }
/** H5 › Hoe interpreteer je een 95%-BI?: trek `aantal` steekproeven van grootte n uit N(μ, σ²) en maak telkens het BI. */
export function herhaaldeBIs(seed: number, aantal = 100, n = 20, mu = 2, sigma = 4, niveau = 0.95): Interval[] {
  const rng = maakRng(seed)
  const z = zVoor(niveau)
  return Array.from({ length: aantal }, () => {
    let som = 0
    for (let i = 0; i < n; i++) som += mu + sigma * normaal(rng)
    const gem = som / n
    // σ gekend (z-interval), zodat de dekking exact het gekozen niveau is
    const half = (z * sigma) / Math.sqrt(n)
    return { gemiddelde: gem, onder: gem - half, boven: gem + half, mist: mu < gem - half || mu > gem + half }
  })
}

/** Tweezijdige z-toets van H₀: μ = 0 tegen een echt effect δ (in eenheden van de uitkomst), spreiding σ, n waarnemingen. */
export function fouten(effect: number, sigma: number, n: number, alfa: number) {
  const se = sigma / Math.sqrt(n)
  const grens = kwantiel(1 - alfa / 2) * se
  const d = effect / se
  const zk = kwantiel(1 - alfa / 2)
  const power = 1 - phi(zk - d) + phi(-zk - d)
  return { se, grens, alfa, beta: 1 - power, power }
}

/** H6 › Hoeveel kans op minstens één fout?: 1 − (1 − α)^k. */
export const minstensEen = (k: number, alfa = 0.05) => 1 - (1 - alfa) ** k
/** H6 › De correctie: α* = 1 − (1 − α)^(1/k) (met α = 0,05: 1 − 0,95^(1/k)). */
export const alfaSter = (k: number, alfa = 0.05) => 1 - (1 - alfa) ** (1 / k)
