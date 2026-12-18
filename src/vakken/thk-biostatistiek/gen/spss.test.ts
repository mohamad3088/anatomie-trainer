// Afgeleide waarheid van de SPSS-uitvoer: elke uitspraak (`regel`) wordt opnieuw beoordeeld uit de AFGEDRUKTE tabellen,
// niet uit de onderliggende data. Een regel zonder controle hier laat de test falen. Daarnaast: de tabellen zijn
// onderling consistent (χ² en OR uit de aantallen, Fisher en McNemar opnieuw exact berekend, F = t², …).
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../../lib/questions'
import { dec, lees, pct, sig } from './basis'
import { UITVOER, uitvoerOpgave, type SpssTabel, type Uit, type Uitvoer } from './spss'
import { ksD20, ksP, swP } from './verdeling'

type T = SpssTabel[]
type Controle = (t: T, u: Uit) => boolean
const tab = (t: T, begin: string) => t.find((x) => x.titel.startsWith(begin))
const moet = (t: T, begin: string) => {
  const x = tab(t, begin)
  if (!x) throw new Error(`tabel ${begin} ontbreekt`)
  return x
}
const schoon = (s: string) => s.replace(/[ᵃᵇ*]/g, '').trim()
const num = (s: string) => lees(schoon(s))
const kol = (x: SpssTabel, naam: string) => {
  const i = x.kop.indexOf(naam)
  if (i < 0) throw new Error(`kolom ${naam} ontbreekt in ${x.titel}`)
  return i
}
const rij = (x: SpssTabel, label: string) => {
  const r = x.rijen.find((y) => y[0] === label)
  if (!r) throw new Error(`rij ${label} ontbreekt in ${x.titel}`)
  return r
}
const cel = (t: T, tabel: string, r: string, k: string) => {
  const x = moet(t, tabel)
  return rij(x, r)[kol(x, k)]
}
/** p uit de tabel als getal ("<0,001" → 0) */
const p = (s: string) => num(s)
const altijd = (w: boolean): Controle => () => w
const bevat = (sub: string) => (u: Uit) => u.t.includes(sub)

// ---------------------------------------------------------------- kruistabel
function kruisTellingen(t: T) {
  const x = t[0]
  const tel = x.rijen.filter((r) => r[1] === 'Count').map((r) => r.slice(2, 4).map(num))
  const verw = x.rijen.filter((r) => r[1] === 'Expected Count').slice(0, 2).map((r) => r.slice(2, 4).map(num))
  return { a: tel[0][0], b: tel[0][1], c: tel[1][0], d: tel[1][1], rij0: x.rijen[0][0], verw }
}
function kruisMinE(t: T) {
  const v = moet(t, 'Chi-Square Tests').voet![0]
  return num(v.match(/minimum expected count is ([\d,]+)/)![1])
}
const kruisP = (t: T) => (kruisMinE(t) >= 5 ? p(cel(t, 'Chi-Square Tests', 'Pearson Chi-Square', 'Asymptotic Significance (2-sided)')) : p(cel(t, 'Chi-Square Tests', "Fisher's Exact Test", 'Exact Sig. (2-sided)')))
const riskBI = (t: T) => {
  const r = moet(t, 'Risk Estimate').rijen[0]
  return { or: num(r[1]), lo: num(r[2]), hi: num(r[3]) }
}
const KRUIS: Record<string, Controle> = {
  'toets-pearson': (t) => kruisMinE(t) >= 5,
  'toets-fisher': (t) => kruisMinE(t) < 5,
  'toets-lr': altijd(false),
  'toets-lin': altijd(false),
  'toets-cc': altijd(false),
  'toets-geobs': altijd(false),
  'sig-ja': (t) => kruisP(t) < 0.05,
  'sig-nee': (t) => kruisP(t) >= 0.05,
  'sig-waarde': altijd(false),
  'sig-bewijs': altijd(false),
  'sig-levene': altijd(false),
  'sig-pearson': (t, u) => {
    // fout zodra Pearson gelezen wordt terwijl er verwachte aantallen < 5 zijn
    expect(kruisMinE(t)).toBeLessThan(5)
    return u.t.includes('Pearson') && kruisMinE(t) >= 5
  },
  df1: (t) => cel(t, 'Chi-Square Tests', 'Pearson Chi-Square', 'df') === '1',
  df3: (t) => cel(t, 'Chi-Square Tests', 'Pearson Chi-Square', 'df') === '3',
  waargenomen: altijd(false),
  min: (t, u) => u.t.includes(dec(kruisMinE(t), 2)) && Math.abs(Math.min(...kruisTellingen(t).verw.flat()) - kruisMinE(t)) < 0.06,
  correctie: (t) =>
    num(cel(t, 'Chi-Square Tests', 'Continuity Correctionᵇ', 'Value')) <= num(cel(t, 'Chi-Square Tests', 'Pearson Chi-Square', 'Value')) &&
    p(cel(t, 'Chi-Square Tests', 'Continuity Correctionᵇ', 'Asymptotic Significance (2-sided)')) >= p(cel(t, 'Chi-Square Tests', 'Pearson Chi-Square', 'Asymptotic Significance (2-sided)')),
  'fisher-altijd': altijd(true),
  omdraaien: altijd(false),
  mcnemar: altijd(false),
  'pct-rij': (t, u) => {
    const k = kruisTellingen(t)
    return bevat(pct(k.a / (k.a + k.b), 1))(u)
  },
  'pct-totaal': (t, u) => {
    const k = kruisTellingen(t)
    return bevat(pct(k.a / (k.a + k.b), 1))(u)
  },
  'or-juist': (t, u) => {
    const k = kruisTellingen(t)
    const r = riskBI(t)
    return Math.abs(r.or - (k.a * k.d) / (k.b * k.c)) < 0.0006 && u.t.includes(`bij "${k.rij0}" ${dec(r.or)} keer`)
  },
  'or-omgekeerd': (t, u) => u.t.includes(`bij "${kruisTellingen(t).rij0}" ${dec(riskBI(t).or)} keer`),
  'or-bi-sig': (t) => !(riskBI(t).lo < 1 && riskBI(t).hi > 1),
  'or-bi-nsig': (t) => riskBI(t).lo < 1 && riskBI(t).hi > 1,
  'or-h0': altijd(false),
  'or-nul': altijd(false),
  'bi-niet': (t) => !tab(t, 'Risk Estimate'),
  'bi-x2': altijd(false),
  'bi-p': altijd(false),
  'bi-01': altijd(false),
}

// ---------------------------------------------------------------- ongepaarde t
const IST = 'Independent Samples Test'
function tRijen(t: T) {
  const x = moet(t, IST)
  const lev = p(x.rijen[0][2])
  const gekozen = lev >= 0.05 ? x.rijen[0] : x.rijen[1]
  const ander = lev >= 0.05 ? x.rijen[1] : x.rijen[0]
  return { lev, gekozen, ander, x }
}
const biTekst = (r: string[], lo: number, hi: number) => `[${r[lo]}; ${r[hi]}]`
const ONGEPAARD: Record<string, Controle> = {
  'rij-gelijk': (t) => tRijen(t).lev >= 0.05,
  'rij-ongelijk': (t) => tRijen(t).lev < 0.05,
  'rij-kleinste': altijd(false),
  'rij-beide': altijd(false),
  'rij-sw': altijd(false),
  'p-juist': (t, u) => u.t.startsWith(`${tRijen(t).gekozen[5]}:`) && u.t.includes(tRijen(t).gekozen[0]),
  'p-ander': (t, u) => u.t.startsWith(`${tRijen(t).gekozen[5]}:`) && u.t.includes(`"${tRijen(t).gekozen[0]}"`),
  'p-levene': altijd(false),
  'p-t': altijd(false),
  'bi-juist': (t, u) => u.t === biTekst(tRijen(t).gekozen, 8, 9),
  'bi-ander': (t, u) => u.t === biTekst(tRijen(t).gekozen, 8, 9),
  'bi-sd': (t, u) => u.t === biTekst(tRijen(t).gekozen, 8, 9),
  'bi-se': (t, u) => u.t === biTekst(tRijen(t).gekozen, 8, 9),
  'bi-niet': altijd(false),
  'sig-ja': (t) => p(tRijen(t).gekozen[5]) < 0.05,
  'sig-nee': (t) => p(tRijen(t).gekozen[5]) >= 0.05,
  'sig-levene': altijd(false),
  'sig-bewijs': altijd(false),
  df: (t) => {
    const g = moet(t, 'Group Statistics')
    return num(tRijen(t).x.rijen[0][4]) === num(g.rijen[0][1]) + num(g.rijen[1][1]) - 2
  },
  'levene-h0': altijd(true),
  'levene-gem': altijd(false),
  hoger: (t) => {
    const g = moet(t, 'Group Statistics')
    return num(g.rijen[0][2]) > num(g.rijen[1][2])
  },
  md: (t) => {
    const g = moet(t, 'Group Statistics')
    return Math.abs(num(tRijen(t).x.rijen[0][6]) - (num(g.rijen[0][2]) - num(g.rijen[1][2]))) < 0.0011
  },
  bi99: altijd(true),
  't-sd': altijd(false),
}

// ---------------------------------------------------------------- gepaarde t
const PT = 'Paired Samples Test'
const pt = (t: T) => moet(t, PT).rijen[0]
const swSig = (t: T) => {
  const x = tab(t, 'Tests of Normality')
  return x ? x.rijen.map((r) => p(r[x.kop.lastIndexOf('Sig.')])) : null
}
const GEPAARD: Record<string, Controle> = {
  'sig-ja': (t) => p(pt(t)[8]) < 0.05,
  'sig-nee': (t) => p(pt(t)[8]) >= 0.05,
  'sig-corr': altijd(false),
  'sig-levene': altijd(false),
  'bi-juist': (t, u) => u.t === biTekst(pt(t), 4, 5),
  'bi-se': (t, u) => u.t === biTekst(pt(t), 4, 5),
  'bi-sd': (t, u) => u.t === biTekst(pt(t), 4, 5),
  'bi-niet': altijd(false),
  df: (t) => num(pt(t)[7]) === num(moet(t, 'Paired Samples Statistics').rijen[0][2]) - 1,
  'df-fout': altijd(false),
  preciezer: (t) => num(moet(t, 'Paired Samples Correlations').rijen[0][2]) > 0,
  daling: (t) => num(pt(t)[1]) > 0,
  levene: altijd(false),
  'sw-verschil': altijd(true),
  'corr-effect': altijd(false),
  'sw-ok': (t) => swSig(t)![0] >= 0.05,
  mag: (t) => swSig(t)![0] >= 0.05 || num(pt(t)[7]) + 1 > 30,
}

// ---------------------------------------------------------------- aannames
const aan = (t: T) => {
  const x = moet(t, 'Tests of Normality')
  const sw = x.rijen.map((r) => p(r[6]))
  const n = x.rijen.map((r) => num(r[5]))
  const lev = tab(t, 'Test of Homogeneity of Variance')
  return { normaal: sw.every((v) => v >= 0.05), groot: n.every((v) => v > 30), lev: lev ? p(lev.rijen[0][4]) : null }
}
const AANNAMES: Record<string, Controle> = {
  'norm-ja': (t) => aan(t).normaal,
  'norm-nee': (t) => !aan(t).normaal,
  'norm-klein': altijd(false),
  'norm-h0': altijd(false),
  'norm-levene': altijd(false),
  'mag-norm': (t) => aan(t).normaal,
  'mag-clt': (t) => !aan(t).normaal && aan(t).groot,
  'mag-nee': (t) => !aan(t).normaal && !aan(t).groot,
  'mag-nooit': altijd(false),
  'mag-levene': altijd(false),
  'sw-h0': altijd(true),
  'sw-h0-omgekeerd': altijd(false),
  hopen: altijd(true),
  ks: altijd(false),
  aantal: (t, u) => (moet(t, 'Tests of Normality').rijen.length === 1 ? u.t.includes('één Shapiro-Wilk-toets, op het verschil') : u.t.includes('twee Shapiro-Wilk-toetsen, één per groep')),
  'aantal-fout': altijd(false),
  'lev-gelijk': (t) => aan(t).lev! >= 0.05,
  'lev-ongelijk': (t) => aan(t).lev! < 0.05,
  'lev-gem': altijd(false),
  'lev-norm': altijd(false),
}

// ---------------------------------------------------------------- regressie
const coef = (t: T) => {
  const x = moet(t, 'Coefficients')
  return { x, cst: x.rijen[0], pred: x.rijen[1], ci: x.kop.includes('Lower Bound') }
}
const REGRESSIE: Record<string, Controle> = {
  'hel-juist': (t, u) => u.t.includes(` ${coef(t).pred[1]} `),
  'hel-binnen': altijd(false),
  'hel-een': (t, u) => u.t.includes(` ${coef(t).pred[1]} `),
  'hel-cst': (t, u) => u.t.includes(` ${coef(t).pred[1]} `),
  'sig-ja': (t) => p(coef(t).pred[5]) < 0.05,
  'sig-nee': (t) => p(coef(t).pred[5]) >= 0.05,
  'sig-cst': altijd(false),
  'sig-klein': altijd(false),
  'r2-juist': (t, u) => Math.abs(lees(u.t.match(/verklaart ([\d,]+)\s%/)![1]) - 100 * num(moet(t, 'Model Summary').rijen[0][2])) < 0.06,
  'r2-r': (t, u) => Math.abs(lees(u.t.match(/verklaart ([\d,]+)\s%/)![1]) - 100 * num(moet(t, 'Model Summary').rijen[0][2])) < 0.06,
  'r2-sig': altijd(false),
  'r2-n': altijd(false),
  'r2-kans': altijd(false),
  'f-t': (t) => {
    const f = num(moet(t, 'ANOVA').rijen[0][4])
    const tt = num(coef(t).pred[4])
    return Math.abs(f - tt * tt) <= 2 * Math.abs(tt) * 0.0005 + 0.0006 + f * 1e-3
  },
  'p-gelijk': (t) => schoon(moet(t, 'ANOVA').rijen[0][5]) === schoon(coef(t).pred[5]),
  'df-res': (t, u) => u.t.includes(`= ${moet(t, 'ANOVA').rijen[1][2]}.`) && num(moet(t, 'ANOVA').rijen[1][2]) === num(moet(t, 'ANOVA').rijen[2][2]) - 1,
  positief: altijd(false),
  corr: (t, u) => u.t.endsWith(` is ${coef(t).pred[3]}.`),
  'corr-fout': (t, u) => u.t.endsWith(` is ${coef(t).pred[3]}.`),
  'laag-r2': altijd(true),
  'bi-juist': (t, u) => coef(t).ci && u.t === `[${coef(t).pred[6]}; ${coef(t).pred[7]}]`,
  'bi-cst': (t, u) => coef(t).ci && u.t === `[${coef(t).pred[6]}; ${coef(t).pred[7]}]`,
  'bi-se': (t, u) => coef(t).ci && u.t === `[${coef(t).pred[6]}; ${coef(t).pred[7]}]`,
  'bi-niet': altijd(false),
  'bi-2se': (t, u) => {
    if (coef(t).ci) return false
    const b = num(coef(t).pred[1])
    const se = num(coef(t).pred[2])
    const [lo, hi] = u.t.match(/\[([^;]+); ([^\]]+)\]/)!.slice(1).map(lees)
    const tol = 3 * 10 ** -((coef(t).pred[1].split(',')[1] ?? '').length)
    return Math.abs(lo - (b - 2 * se)) <= tol && Math.abs(hi - (b + 2 * se)) <= tol
  },
  'bi-est': altijd(false),
  'bi-niet2': altijd(false),
}

// ---------------------------------------------------------------- ANOVA
function paren(t: T) {
  const namen = moet(t, 'Descriptives').rijen.slice(0, -1).map((r) => r[0])
  const mc = moet(t, 'Multiple Comparisons')
  const sig: string[] = []
  let totaal = 0
  for (let i = 0; i < namen.length; i++)
    for (let j = i + 1; j < namen.length; j++) {
      totaal++
      const r = mc.rijen.find((x) => x[0] === namen[i] && x[1] === namen[j])!
      if (p(r[4]) < 0.05) sig.push(`${namen[i]} en ${namen[j]}`)
    }
  return sig.length === 0 ? 'Geen enkel paar groepen.' : sig.length === totaal ? 'Alle paren groepen.' : `Enkel: ${sig.join('; ')}.`
}
const an = (t: T) => moet(t, 'ANOVA').rijen
const ANOVA: Record<string, Controle> = {
  'f-ja': (t) => p(an(t)[0][5]) < 0.05,
  'f-nee': (t) => p(an(t)[0][5]) >= 0.05,
  'f-alle': altijd(false),
  'f-welke': altijd(false),
  'paren-juist': (t, u) => u.t === paren(t),
  'paren-fout': (t, u) => u.t === paren(t),
  'df-juist': (t, u) => u.t === `${an(t)[0][2]} en ${an(t)[1][2]}`,
  'df-rN': (t, u) => u.t === `${an(t)[0][2]} en ${an(t)[1][2]}`,
  'df-totaal': (t, u) => u.t === `${an(t)[0][2]} en ${an(t)[1][2]}`,
  'df-N': (t, u) => u.t === `${an(t)[0][2]} en ${an(t)[1][2]}`,
  'f-def': (t) => {
    const [f, msb, msw] = [num(an(t)[0][4]), num(an(t)[0][3]), num(an(t)[1][3])]
    return f >= (msb - 0.0005) / (msw + 0.0005) - 0.0006 && f <= (msb + 0.0005) / (msw - 0.0005) + 0.0006
  },
  'f-ss': altijd(false),
  h0: altijd(true),
  levene: (t) => p(moet(t, 'Test of Homogeneity').rijen[0][4]) < 0.05,
  ttoetsen: altijd(true),
  r2: (t, u) => {
    const [ssb, sst] = [num(an(t)[0][1]), num(an(t)[2][1])]
    return Math.abs(lees(u.t.match(/verklaren ([\d,]+)\s%/)![1]) - (100 * ssb) / sst) <= 0.051 + 0.1 / sst
  },
}

// ---------------------------------------------------------------- McNemar
const mc = (t: T) => {
  const x = t[0]
  const [a, b] = x.rijen[0].slice(1, 3).map(num)
  const [c, d] = x.rijen[1].slice(1, 3).map(num)
  return { a, b, c, d, n: a + b + c + d, p: p(cel(t, 'Chi-Square Tests', 'McNemar Test', 'Exact Sig. (2-sided)')) }
}
const MCNEMAR: Record<string, Controle> = {
  'sig-ja': (t) => mc(t).p < 0.05,
  'sig-nee': (t) => mc(t).p >= 0.05,
  'sig-conc': altijd(false),
  'sig-bewijs': altijd(false),
  'cel-juist': (t, u) => u.t === `De discordante cellen: ${mc(t).b} en ${mc(t).c}.`,
  'cel-conc': (t, u) => u.t === `De discordante cellen: ${mc(t).b} en ${mc(t).c}.`,
  'cel-alle': altijd(false),
  'cel-tot': altijd(false),
  gepaard: altijd(true),
  chi: altijd(false),
  h0: altijd(true),
  'h0-fout': altijd(false),
  'prop-juist': (t, u) => u.t === `Van ${pct((mc(t).a + mc(t).b) / mc(t).n, 1)} naar ${pct((mc(t).a + mc(t).c) / mc(t).n, 1)}.`,
  'prop-omgekeerd': (t, u) => u.t === `Van ${pct((mc(t).a + mc(t).b) / mc(t).n, 1)} naar ${pct((mc(t).a + mc(t).c) / mc(t).n, 1)}.`,
  'prop-cel': (t, u) => u.t === `Van ${pct((mc(t).a + mc(t).b) / mc(t).n, 1)} naar ${pct((mc(t).a + mc(t).c) / mc(t).n, 1)}.`,
  'prop-disc': (t, u) => u.t === `Van ${pct((mc(t).a + mc(t).b) / mc(t).n, 1)} naar ${pct((mc(t).a + mc(t).c) / mc(t).n, 1)}.`,
}

const CONTROLES: Record<keyof typeof UITVOER, Record<string, Controle>> = {
  kruistabel: KRUIS,
  tOngepaard: ONGEPAARD,
  tGepaard: GEPAARD,
  aannames: AANNAMES,
  regressie: REGRESSIE,
  anova: ANOVA,
  mcnemar: MCNEMAR,
}

// ---------------------------------------------------------------- eigen exacte berekeningen voor de consistentie
const lnFac = (n: number) => {
  let s = 0
  for (let i = 2; i <= n; i++) s += Math.log(i)
  return s
}
function eigenFisher(a: number, b: number, c: number, d: number) {
  const r1 = a + b
  const r2 = c + d
  const k1 = a + c
  const n = r1 + r2
  const kans = (x: number) => Math.exp(lnFac(r1) + lnFac(r2) + lnFac(k1) + lnFac(n - k1) - lnFac(n) - lnFac(x) - lnFac(r1 - x) - lnFac(k1 - x) - lnFac(r2 - k1 + x))
  const p0 = kans(a)
  let s = 0
  for (let x = Math.max(0, k1 - r2); x <= Math.min(r1, k1); x++) if (kans(x) <= p0 * (1 + 1e-7)) s += kans(x)
  return Math.min(1, s)
}
function eigenBinom(k: number, n: number) {
  const m = Math.min(k, n - k)
  let s = 0
  for (let x = 0; x <= m; x++) s += Math.exp(lnFac(n) - lnFac(x) - lnFac(n - x) - n * Math.log(2))
  return Math.min(1, 2 * s)
}

describe('SPSS-uitvoer: afgeleide waarheid uit de afgedrukte tabellen', () => {
  for (const [naam, def] of Object.entries(UITVOER) as [keyof typeof UITVOER, Uitvoer<unknown>][])
    it(naam, () => {
      const ctl = CONTROLES[naam]
      const gezien = new Set<string>()
      for (let s = 0; s < 300; s++) {
        const d = def.data(mulberry32(s))
        const t = def.tabellen(d)
        for (const u of def.uitspraken(d)) {
          gezien.add(u.regel)
          expect(ctl[u.regel], `${naam}: regel "${u.regel}" heeft geen controle`).toBeDefined()
          expect(ctl[u.regel](t, u), `${naam} seed ${s} regel ${u.regel}: ${u.t}`).toBe(u.w)
          expect(u.waarom.trim(), `${naam}/${u.regel}`).toBeTruthy()
        }
        for (const x of t) for (const r of x.rijen) for (const c of r) expect(/NaN|Infinity|undefined/.test(c), `${naam}: ${c}`).toBe(false)
      }
      for (const r of Object.keys(ctl)) expect(gezien.has(r), `${naam}: controle "${r}" nooit gebruikt`).toBe(true)
    }, 60_000)
})

describe('SPSS-uitvoer: tabellen onderling consistent', () => {
  it('kruistabel: verwachte aantallen, χ², OR en Fisher uit de aantallen', () => {
    for (let s = 0; s < 300; s++) {
      const t = UITVOER.kruistabel.tabellen(UITVOER.kruistabel.data(mulberry32(s)))
      const k = kruisTellingen(t)
      const N = k.a + k.b + k.c + k.d
      const E = [((k.a + k.b) * (k.a + k.c)) / N, ((k.a + k.b) * (k.b + k.d)) / N, ((k.c + k.d) * (k.a + k.c)) / N, ((k.c + k.d) * (k.b + k.d)) / N]
      k.verw.flat().forEach((x, i) => expect(Math.abs(x - E[i])).toBeLessThanOrEqual(0.0501))
      const x2 = [k.a, k.b, k.c, k.d].reduce((s2, o, i) => s2 + (o - E[i]) ** 2 / E[i], 0)
      expect(Math.abs(num(cel(t, 'Chi-Square Tests', 'Pearson Chi-Square', 'Value')) - x2)).toBeLessThan(0.0006)
      expect(Math.abs(p(cel(t, 'Chi-Square Tests', "Fisher's Exact Test", 'Exact Sig. (2-sided)')) - eigenFisher(k.a, k.b, k.c, k.d))).toBeLessThan(0.0006)
      expect(kruisMinE(t)).toBeCloseTo(Math.min(...E), 2)
      const voet = moet(t, 'Chi-Square Tests').voet![0]
      expect(voet).toMatch(/^a\. \d cells \([\d,]+%\) have expected count less than 5\. The minimum expected count is [\d,]+\.$/)
      expect(Number(voet.match(/^a\. (\d)/)![1])).toBe(E.filter((e) => e < 5).length)
    }
  })
  it('McNemar: exacte binomiale p uit de discordante paren', () => {
    for (let s = 0; s < 300; s++) {
      const t = UITVOER.mcnemar.tabellen(UITVOER.mcnemar.data(mulberry32(s)))
      const m = mc(t)
      expect(Math.abs(m.p - eigenBinom(m.b, m.b + m.c))).toBeLessThan(0.0006)
    }
  })
  it('ongepaarde t: t = verschil / SE, df en Levene-rij', () => {
    for (let s = 0; s < 300; s++) {
      const t = UITVOER.tOngepaard.tabellen(UITVOER.tOngepaard.data(mulberry32(s)))
      for (const r of moet(t, IST).rijen) expect(Math.abs(num(r[3]) - num(r[6]) / num(r[7])) / Math.abs(num(r[3]))).toBeLessThan(0.03)
    }
  })
  it('opgaven: precies 1 juist, 4 verschillende opties', () => {
    for (const def of Object.values(UITVOER) as Uitvoer<unknown>[])
      for (let s = 0; s < 200; s++) {
        const o = uitvoerOpgave(def, mulberry32(s))
        expect(o.opties.filter((x) => x.juist).length).toBe(1)
        expect(new Set(o.opties.map((x) => x.tekst)).size).toBe(4)
        expect(sig(0.0001)).toBe('<0,001')
      }
  })
})

// ---------------------------------------------------------------- normaliteit: statistiek past bij Sig. en n (controle 18/12)
/** De afgedrukte Sig. moet liggen tussen de p-waarden die bij de afgeronde statistiek (± 0,0005) horen. */
function pastBij(pw: (x: number) => number, stat: number, sigTekst: string) {
  const a = pw(stat - 0.0005)
  const b = pw(stat + 0.0005)
  const lo = Math.min(a, b) - 0.0006
  const hi = Math.max(a, b) + 0.0006
  if (sigTekst.startsWith('<')) return lo < 0.001
  const v = num(sigTekst)
  return v >= lo && v <= hi
}
describe('Tests of Normality: statistiek past bij de p-waarde en n', () => {
  for (const naam of ['aannames', 'tGepaard'] as const)
    it(naam, () => {
      const def = UITVOER[naam] as Uitvoer<unknown>
      let rijen = 0
      for (let s = 0; s < 500; s++) {
        const x = tab(def.tabellen(def.data(mulberry32(s))), 'Tests of Normality')
        if (!x) continue
        for (const r of x.rijen) {
          rijen++
          const k = x.kop.length === 7
          const [W, n, sg] = k ? [num(r[4]), num(r[5]), r[6]] : [num(r[1]), num(r[2]), r[3]]
          expect(pastBij((w) => swP(w, n), W, sg), `${naam} seed ${s}: W ${r[k ? 4 : 1]}, n ${n}, Sig. ${sg}`).toBe(true)
          if (!k) continue
          const D = num(r[1])
          if (r[3].includes('*')) expect(D, `${naam} seed ${s}: KS ${r[1]} bij 0,200*`).toBeLessThan(ksD20(n))
          else if (num(r[3]) < 0.1 || r[3].startsWith('<')) expect(pastBij((d) => ksP(d, n), D, r[3]), `${naam} seed ${s}: KS ${r[1]}, n ${n}, Sig. ${r[3]}`).toBe(true)
        }
      }
      expect(rijen).toBeGreaterThan(100)
    })
})
