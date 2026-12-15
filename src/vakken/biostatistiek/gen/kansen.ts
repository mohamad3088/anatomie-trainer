// Verdelingen voor de SPSS-achtige tabellen: p-waarden en kritieke waarden, zodat de getallen onderling kloppen.

/** ln Γ(x), Lanczos. */
export function lnGamma(x: number): number {
  const c = [76.18009172947146, -86.50532032941678, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -5.395239384953e-06]
  let y = x
  const tmp = x + 5.5 - (x + 0.5) * Math.log(x + 5.5)
  let ser = 1.000000000190015
  for (const k of c) ser += k / ++y
  return -tmp + Math.log((2.5066282746310007 * ser) / x)
}

/** Kettingbreuk van de onvolledige bètafunctie (Numerical Recipes). */
function betacf(a: number, b: number, x: number): number {
  const TINY = 1e-30
  const qab = a + b
  const qap = a + 1
  const qam = a - 1
  let c = 1
  let d = 1 - (qab * x) / qap
  if (Math.abs(d) < TINY) d = TINY
  d = 1 / d
  let h = d
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m
    for (const aa of [(m * (b - m) * x) / ((qam + m2) * (a + m2)), (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2))]) {
      d = 1 + aa * d
      if (Math.abs(d) < TINY) d = TINY
      c = 1 + aa / c
      if (Math.abs(c) < TINY) c = TINY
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
/** p-waarde van een F-waarde. */
export const pF = (f: number, df1: number, df2: number) => (f <= 0 ? 1 : ibeta(df2 / (df2 + df1 * f), df2 / 2, df1 / 2))

/** Kritieke t voor een tweezijdig BI (bisectie). */
export function tKritiek(df: number, alfa = 0.05): number {
  let lo = 0
  let hi = 700
  for (let i = 0; i < 80; i++) {
    const m = (lo + hi) / 2
    if (pT(m, df) > alfa) lo = m
    else hi = m
  }
  return (lo + hi) / 2
}

/** p-waarde van een χ² (bovenste staart): reeks of kettingbreuk van de onvolledige gammafunctie. */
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
  return basis * h
}

/** Exacte toets van Fisher (tweezijdig: alle tabellen die niet waarschijnlijker zijn dan de waargenomen). */
export function fisher(a: number, b: number, c: number, d: number): number {
  const r1 = a + b
  const r2 = c + d
  const k1 = a + c
  const n = r1 + r2
  const lf = (m: number) => lnGamma(m + 1)
  const kans = (x: number) => Math.exp(lf(r1) + lf(r2) + lf(k1) + lf(n - k1) - lf(n) - lf(x) - lf(r1 - x) - lf(k1 - x) - lf(r2 - k1 + x))
  const p0 = kans(a)
  let p = 0
  for (let x = Math.max(0, k1 - r2); x <= Math.min(r1, k1); x++) {
    const q = kans(x)
    if (q <= p0 * (1 + 1e-7)) p += q
  }
  return Math.min(1, p)
}

// ---------- weergave zoals in SPSS (met decimale komma) ----------
export const dec = (x: number, d = 3) => {
  const s = Math.abs(x).toFixed(d)
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s.replace('.', ',')
}
/** "Sig.": 3 decimalen, met "<0,001" voor zeer kleine waarden. */
export const sig = (p: number) => (p < 0.0005 ? '<0,001' : dec(p, 3))
/** Terug naar een getal (voor de tests en de regels die op de afgedrukte waarde steunen). */
export const lees = (s: string) => (s.startsWith('<') ? 0 : Number(s.replace('−', '-').replace(',', '.')))
