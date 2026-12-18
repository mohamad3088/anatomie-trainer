// Tandheelkunde – Biostatistiek, interactieve trainers: kleine hulpfuncties zonder React (getallen, toeval met seed,
// de normale verdeling). Puur en getest (logica.test.ts). Niets importeren uit andere vakmappen.

/** Getal in Belgische notatie (komma, punt voor duizendtallen). */
export function nl(x: number, d = 2): string {
  if (!Number.isFinite(x)) return x > 0 ? '∞' : x < 0 ? '−∞' : '–'
  return x.toLocaleString('nl-BE', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−')
}
/** Getal voor in een KaTeX-formule (komma zonder extra spatie). */
export const tex = (x: number, d = 2) => nl(x, d).replace(/,/g, '{,}')
/** Percentage: 0,4 → "40,0 %". */
export const pct = (x: number, d = 1) => `${nl(x * 100, d)} %`

/** Deterministische toevalsgenerator (mulberry32): dezelfde seed geeft altijd dezelfde reeks. */
export function maakRng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
/** Seed uit een tekst (bv. de instellingen van een experiment). */
export function seedVan(tekst: string): number {
  let h = 2166136261
  for (let i = 0; i < tekst.length; i++) h = Math.imul(h ^ tekst.charCodeAt(i), 16777619)
  return h >>> 0
}
/** Standaardnormale trekking (Box-Muller). */
export function normaal(rng: () => number): number {
  const u = Math.max(rng(), 1e-12)
  const v = rng()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}
/** Fisher-Yates met een gegeven rng. */
export function schudMet<T>(a: readonly T[], rng: () => number): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

/** Dichtheid van N(μ, σ²). */
export const dichtheid = (x: number, mu = 0, sigma = 1) => Math.exp(-0.5 * ((x - mu) / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI))

/** Verdelingsfunctie Φ van de standaardnormale verdeling (Abramowitz-Stegun 7.1.26 via erf, fout < 1,5·10⁻⁷). */
export function phi(z: number): number {
  const x = Math.abs(z) / Math.SQRT2
  const t = 1 / (1 + 0.3275911 * x)
  const erf = 1 - t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x)
  return z >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf)
}

/** Kwantiel van de standaardnormale verdeling (algoritme van Acklam, relatieve fout < 1,2·10⁻⁹). */
export function kwantiel(p: number): number {
  if (p <= 0) return -Infinity
  if (p >= 1) return Infinity
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239]
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572]
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783]
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416]
  const laag = 0.02425
  if (p < laag) {
    const q = Math.sqrt(-2 * Math.log(p))
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
  }
  if (p > 1 - laag) return -kwantiel(1 - p)
  const q = p - 0.5
  const r = q * q
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
}
