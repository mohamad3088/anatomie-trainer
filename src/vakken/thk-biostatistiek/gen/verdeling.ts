// Kansverdelingen voor de SPSS-uitvoer: p-waarden en kritieke waarden, zodat alle getallen onderling kloppen.
// (Idee overgenomen van geneeskunde-biostatistiek, hier opnieuw geschreven: geen import uit andere vakmappen.)

/** ln Γ(x), Lanczos. */
export function lnGamma(x: number): number {
  const c = [76.18009172947146, -86.50532032941678, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -5.395239384953e-6]
  let y = x
  const tmp = x + 5.5 - (x + 0.5) * Math.log(x + 5.5)
  let ser = 1.000000000190015
  for (const k of c) ser += k / ++y
  return -tmp + Math.log((2.5066282746310007 * ser) / x)
}

function betacf(a: number, b: number, x: number): number {
  const KLEIN = 1e-30
  const qab = a + b
  const qap = a + 1
  const qam = a - 1
  let c = 1
  let d = 1 - (qab * x) / qap
  if (Math.abs(d) < KLEIN) d = KLEIN
  d = 1 / d
  let h = d
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m
    for (const aa of [(m * (b - m) * x) / ((qam + m2) * (a + m2)), (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2))]) {
      d = 1 + aa * d
      if (Math.abs(d) < KLEIN) d = KLEIN
      c = 1 + aa / c
      if (Math.abs(c) < KLEIN) c = KLEIN
      d = 1 / d
      h *= d * c
    }
    if (Math.abs(d * c - 1) < 3e-12) break
  }
  return h
}

/** Geregulariseerde onvolledige bètafunctie I_x(a, b). */
export function ibeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const bt = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x))
  return x < (a + 1) / (a + b + 2) ? (bt * betacf(a, b, x)) / a : 1 - (bt * betacf(b, a, 1 - x)) / b
}

/** Tweezijdige p-waarde van een t-waarde. */
export const pT = (t: number, df: number) => ibeta(df / (df + t * t), df / 2, 0.5)
/** p-waarde van een F-waarde (bovenste staart). */
export const pF = (f: number, df1: number, df2: number) => (f <= 0 ? 1 : ibeta(df2 / (df2 + df1 * f), df2 / 2, df1 / 2))

/** Kritieke t voor een tweezijdig interval (bisectie). */
export function tKritiek(df: number, alfa = 0.05): number {
  let lo = 0
  let hi = 1000
  for (let i = 0; i < 90; i++) {
    const m = (lo + hi) / 2
    if (pT(m, df) > alfa) lo = m
    else hi = m
  }
  return (lo + hi) / 2
}

/** p-waarde van een χ²-waarde (bovenste staart), via de onvolledige gammafunctie. */
export function pChi(x: number, df: number): number {
  if (x <= 0) return 1
  const a = df / 2
  const z = x / 2
  const basis = Math.exp(-z + a * Math.log(z) - lnGamma(a))
  if (z < a + 1) {
    let som = 1 / a
    let term = som
    for (let n = 1; n < 500; n++) {
      term *= z / (a + n)
      som += term
      if (term < som * 1e-14) break
    }
    return Math.max(0, 1 - som * basis)
  }
  let b = z + 1 - a
  let c = 1e30
  let d = 1 / b
  let h = d
  for (let i = 1; i < 500; i++) {
    const an = -i * (i - a)
    b += 2
    d = an * d + b
    if (Math.abs(d) < 1e-30) d = 1e-30
    c = b + an / c
    if (Math.abs(c) < 1e-30) c = 1e-30
    d = 1 / d
    h *= d * c
    if (Math.abs(d * c - 1) < 1e-13) break
  }
  return Math.min(1, basis * h)
}

/** Kans op de 2 × 2-tabel met linkerbovencel x, bij vaste randtotalen (hypergeometrisch, H7). */
export function hypergeo(x: number, r1: number, r2: number, k1: number): number {
  const n = r1 + r2
  const lf = (m: number) => lnGamma(m + 1)
  return Math.exp(lf(r1) + lf(r2) + lf(k1) + lf(n - k1) - lf(n) - lf(x) - lf(r1 - x) - lf(k1 - x) - lf(r2 - k1 + x))
}

/** Fisher-exacte toets voor [[a, b], [c, d]]: tweezijdig (alle tabellen die niet waarschijnlijker zijn, H7) en eenzijdig. */
export function fisher(a: number, b: number, c: number, d: number): { twee: number; een: number } {
  const r1 = a + b
  const r2 = c + d
  const k1 = a + c
  const lo = Math.max(0, k1 - r2)
  const hi = Math.min(r1, k1)
  const p0 = hypergeo(a, r1, r2, k1)
  let twee = 0
  let onder = 0
  let boven = 0
  for (let x = lo; x <= hi; x++) {
    const q = hypergeo(x, r1, r2, k1)
    if (q <= p0 * (1 + 1e-7)) twee += q
    if (x <= a) onder += q
    if (x >= a) boven += q
  }
  const verwacht = (r1 * k1) / (r1 + r2)
  return { twee: Math.min(1, twee), een: Math.min(1, a >= verwacht ? boven : onder) }
}

/** Exacte tweezijdige binomiale p-waarde met kans 1/2 (McNemar in SPSS: "Binomial distribution used"). */
export function binomTwee(k: number, n: number): number {
  if (n === 0) return 1
  const m = Math.min(k, n - k)
  let som = 0
  for (let x = 0; x <= m; x++) som += Math.exp(lnGamma(n + 1) - lnGamma(x + 1) - lnGamma(n - x + 1) - n * Math.LN2)
  return Math.min(1, 2 * som)
}

// ---------------------------------------------------------------- normaliteitstoetsen (benaderingen)
/** Standaardnormale verdelingsfunctie Φ(z) (Abramowitz-Stegun 7.1.26, fout < 2·10⁻⁷). */
export function phi(z: number): number {
  const x = Math.abs(z) / Math.SQRT2
  const t = 1 / (1 + 0.3275911 * x)
  const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)
  return z >= 0 ? 0.5 * (1 + erf) : 0.5 * (1 - erf)
}
/** Inverse van een monotone functie f op [lo, hi] (bisectie). */
function omgekeerd(f: (x: number) => number, doel: number, lo: number, hi: number): number {
  const stijgend = f(hi) > f(lo)
  for (let i = 0; i < 100; i++) {
    const m = (lo + hi) / 2
    if (f(m) < doel === stijgend) lo = m
    else hi = m
  }
  return (lo + hi) / 2
}
/** Royston (1992/1995): parameters van ln(1 − W) (n ≥ 12) of van −ln(γ − ln(1 − W)) (4 ≤ n ≤ 11). */
function royston(n: number) {
  if (n >= 12) {
    const u = Math.log(n)
    return { klein: false, g: 0, mu: 0.0038915 * u ** 3 - 0.083751 * u ** 2 - 0.31082 * u - 1.5861, s: Math.exp(0.0030302 * u ** 2 - 0.082676 * u - 0.4803) }
  }
  return { klein: true, g: 0.459 * n - 2.273, mu: 0.544 - 0.39978 * n + 0.025054 * n ** 2 - 0.0006714 * n ** 3, s: Math.exp(1.3822 - 0.77857 * n + 0.062767 * n ** 2 - 0.0020322 * n ** 3) }
}
/** p-waarde van Shapiro-Wilk bij statistiek W en n waarnemingen (benadering van Royston). */
export function swP(W: number, n: number): number {
  const r = royston(n)
  const y = Math.log(1 - W)
  const z = r.klein ? (-Math.log(r.g - y) - r.mu) / r.s : (y - r.mu) / r.s
  return 1 - phi(z)
}
/** Shapiro-Wilk-statistiek W die bij n waarnemingen de p-waarde p geeft (omgekeerde van swP). */
export function swW(p: number, n: number): number {
  return omgekeerd((W) => swP(W, n), p, 0.5, 0.99999)
}
/** Lilliefors-gecorrigeerde Kolmogorov-Smirnov: p-waarde bij statistiek D (Dallal-Wilkinson, goed voor p < 0,1). */
export function ksP(D: number, n: number): number {
  const m = n + 2.78019
  return Math.min(1, Math.exp(-7.01256 * D * D * m + 2.99587 * D * Math.sqrt(m) - 0.122119 + 0.974598 / Math.sqrt(n) + 1.67997 / n))
}
/** Kritieke D voor Lilliefors bij α = 0,20 (Stephens). */
export const ksD20 = (n: number) => 0.736 / (Math.sqrt(n) - 0.01 + 0.85 / Math.sqrt(n))
/** KS-statistiek D bij p (p < 0,1: Dallal-Wilkinson omgekeerd; 0,1–0,2: tussen de kritieke waarden; p ≥ 0,2: onder de kritieke waarde van 0,20). */
export function ksD(p: number, n: number, onder = 0.85): number {
  const d10 = omgekeerd((D) => ksP(D, n), 0.1, 0.01, 1)
  if (p < 0.1) return omgekeerd((D) => ksP(D, n), p, 0.01, 1)
  const d20 = ksD20(n)
  if (p < 0.2) return d10 + ((p - 0.1) / 0.1) * (d20 - d10)
  return d20 * onder
}
