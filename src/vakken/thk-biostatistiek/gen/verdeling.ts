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
