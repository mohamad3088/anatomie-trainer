// Elke regel van de output-lezer wordt hier nagerekend op de AFGEDRUKTE tabellen: wat de student ziet,
// moet de waarheid van de uitspraak bepalen. Een nieuwe regel zonder controle laat de test falen.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { fisher, lees, pChi, pF, pT, tKritiek } from './gen/kansen'
import { UITVOER, UITVOER_GENERATOREN, uitspraakOpgave, type Uitvoer } from './gen/uitvoer'
import type { Tabel } from './types'

const SEEDS = 600

const tabel = (t: Tabel[], titel: string) => {
  const x = t.find((y) => y.titel.includes(titel))
  if (!x) throw new Error(`tabel ${titel} ontbreekt`)
  return x
}
/** cel op (rij, kolomnaam) */
const cel = (t: Tabel, rij: number, kolom: string) => {
  const k = t.kop.indexOf(kolom)
  if (k < 0) throw new Error(`kolom ${kolom} ontbreekt in ${t.titel}`)
  return t.rijen[rij][k]
}
const num = (t: Tabel, rij: number, kolom: string) => lees(cel(t, rij, kolom))

type Controle = boolean | ((t: Tabel[], context: string, tekst: string) => boolean)

// ---------- hulpjes per soort tabel ----------
const normaliteit = (t: Tabel[]) => {
  const n = tabel(t, 'Normality')
  const p = n.rijen.map((_, i) => num(n, i, 'Sig.'))
  const df = num(n, 0, 'df')
  return { normaal: p.every((x) => x >= 0.05), groot: df >= 200, lev: t.length > 1 ? num(tabel(t, 'Levene'), 0, 'Sig.') : null }
}
const ttest = (t: Tabel[]) => {
  const lev = num(tabel(t, 'Levene'), 0, 'Sig.')
  const eq = tabel(t, 't-test')
  const i = lev >= 0.05 ? 0 : 1
  const g = tabel(t, 'Group')
  return { lev, p: num(eq, i, 'Sig. (2-tailed)'), lo: num(eq, i, '95 % CI Lower'), hi: num(eq, i, '95 % CI Upper'), m: [num(g, 0, 'Mean'), num(g, 1, 'Mean')] }
}
const paar = (t: Tabel[]) => {
  const x = tabel(t, 'Paired Samples Test')
  return { p: num(x, 0, 'Sig. (2-tailed)'), lo: num(x, 0, '95 % CI Lower'), hi: num(x, 0, '95 % CI Upper'), m: num(x, 0, 'Mean'), r: num(tabel(t, 'Correlations'), 0, 'Correlation') }
}
const coef = (t: Tabel[]) => {
  const x = tabel(t, 'Coefficients')
  return { p: num(x, 1, 'Sig.'), b: num(x, 1, 'B'), se: num(x, 1, 'Std. Error'), lo: num(x, 1, '95 % CI Lower'), hi: num(x, 1, '95 % CI Upper') }
}
const model = (t: Tabel[]) => {
  const a = tabel(t, 'ANOVA')
  const r2 = num(tabel(t, 'Model Summary'), 0, 'R Square')
  return { r2, p: num(a, 0, 'Sig.') }
}
const vergelijking = (t: Tabel[], rij: number, lo: string, hi: string) => {
  const x = tabel(t, 'Variables in the Equation')
  return { b: num(x, rij, 'B'), p: num(x, rij, 'Sig.'), or: num(x, rij, 'Exp(B)'), lo: num(x, rij, lo), hi: num(x, rij, hi) }
}
const LOG = (t: Tabel[], rij = 0) => vergelijking(t, rij, '95 % CI EXP(B) Lower', 'Upper')
const COX = (t: Tabel[]) => vergelijking(t, 0, '95 % CI Exp(B) Lower', 'Upper')
const iccUit = (t: Tabel[]) => {
  const x = tabel(t, 'Covariance')
  const rest = num(x, 0, 'Estimate')
  const tau = num(x, 1, 'Estimate')
  return tau / (tau + rest)
}
const km = (t: Tabel[]) => {
  const x = tabel(t, 'Overall')
  const m = tabel(t, 'Medians')
  return { lr: num(x, 0, 'Sig.'), br: num(x, 1, 'Sig.'), med: [num(m, 0, 'Median Estimate'), num(m, 1, 'Median Estimate')] }
}
const kruis = (t: Tabel[]) => {
  const c = tabel(t, 'Crosstabulation')
  const o = [num(c, 0, 'ja'), num(c, 0, 'nee'), num(c, 1, 'ja'), num(c, 1, 'nee')]
  const n = o.reduce((a, b) => a + b, 0)
  const min = Math.min(o[0] + o[1], o[2] + o[3]) * Math.min(o[0] + o[2], o[1] + o[3]) / n
  return { min, p: fisher(o[0], o[1], o[2], o[3]) }
}
const anovaUit = (t: Tabel[]) => {
  const a = tabel(t, 'ANOVA')
  return { p: num(a, 0, 'Sig.'), lev: lees(tabel(t, 'Homogeneity').rijen[0][1]), groepen: tabel(t, 'Descriptives').rijen.length }
}
/** grenzen van een interval "[a; b]" in de uitspraak */
const interval = (tekst: string) => {
  const [, a, b] = /\[(.+?); (.+?)\]/.exec(tekst)!
  return [lees(a.trim()), lees(b.trim())]
}

const CONTROLES: Record<keyof typeof UITVOER, Record<string, Controle>> = {
  aannames: {
    'sw-h0': true,
    'sw-h0-omgekeerd': false,
    'sw-sig': (t) => !normaliteit(t).normaal,
    mag: (t) => normaliteit(t).normaal || normaliteit(t).groot,
    nonpar: (t) => !normaliteit(t).normaal && !normaliteit(t).groot,
    nooit: false,
    'clt-groot': (t) => normaliteit(t).groot,
    'levene-nodig': false,
    verschil: true,
    'levene-h0': true,
    'levene-verworpen': (t) => normaliteit(t).lev! < 0.05,
    'rij-gelijk': (t) => normaliteit(t).lev! >= 0.05,
    'rij-welch': (t) => normaliteit(t).lev! < 0.05,
    'levene-gemiddelde': false,
  },
  tOngepaard: {
    rij: true,
    'rij-fout': false,
    verwerpen: (t) => ttest(t).p < 0.05,
    'niet-verworpen': (t) => ttest(t).p >= 0.05,
    'bewijs-gelijk': false,
    'bi-nul': (t) => ttest(t).lo < 0 && ttest(t).hi > 0,
    'bi-99': true,
    'p-levene': false,
    'p-kans-h0': false,
    't-ratio': true,
    't-sd': false,
    hoger: (t) => ttest(t).m[0] > ttest(t).m[1],
    df: true,
  },
  tGepaard: {
    preciezer: (t) => paar(t).r > 0,
    'minder-precies': (t) => paar(t).r < 0,
    som: (t) => paar(t).r > 0,
    verwerpen: (t) => paar(t).p < 0.05,
    'niet-verworpen': (t) => paar(t).p >= 0.05,
    'bi-nul': (t) => paar(t).lo < 0 && paar(t).hi > 0,
    gedaald: (t) => paar(t).m < 0,
    levene: false,
    df: true,
    'df-fout': false,
    'corr-effect': false,
  },
  regressie: {
    sig: (t) => coef(t).p < 0.05,
    'bi-nul': (t) => coef(t).lo < 0 && coef(t).hi > 0,
    'bi-2se': (t, _c, tekst) => { const [a, b] = interval(tekst); const c = coef(t); return Math.abs(a - (c.b - 2 * c.se)) < 0.02 && Math.abs(b - (c.b + 2 * c.se)) < 0.02 },
    'bi-1se': (t, _c, tekst) => { const [a, b] = interval(tekst); const c = coef(t); return Math.abs(a - (c.b - 2 * c.se)) < 0.02 && Math.abs(b - (c.b + 2 * c.se)) < 0.02 },
    tussen: true,
    binnen: false,
    intercept: false,
    t: true,
    oorzaak: false,
    h0: true,
    richting: (t) => coef(t).b > 0,
  },
  modelSamenvatting: {
    r2: (t, _c, tekst) => Math.abs(Number(/(\d+) %/.exec(tekst)![1]) / 100 - model(t).r2) < 0.006,
    'r2-omgekeerd': (t, _c, tekst) => Math.abs(Number(/(\d+) %/.exec(tekst)![1]) / 100 - model(t).r2) < 0.006,
    'r2-ssr': true,
    'r2-sse': false,
    som: true,
    sig: (t) => model(t).p < 0.05,
    'niet-sig': (t) => model(t).p >= 0.05,
    meeste: (t) => model(t).r2 > 0.5,
    'zwak-sig': (t) => model(t).p < 0.05 && model(t).r2 < 0.1,
    'p-r2': false,
    f: true,
    df: true,
  },
  logistisch: {
    'sig-a': (t) => LOG(t).p < 0.05,
    'niet-sig-c': (t) => LOG(t, 1).p >= 0.05,
    'bi1-a': (t) => LOG(t).lo <= 1 && LOG(t).hi >= 1,
    'h0-or1': true,
    'h0-or0': false,
    hoger: (t) => LOG(t).or > 1,
    kans: false,
    exp: true,
    'per-eenheid': (t, _c, tekst) => Math.abs(lees(/ongeveer (\S+) vermenigvuldigd/.exec(tekst)![1]) - LOG(t, 1).or) < 0.002,
    'per-eenheid-kans': false,
    'neg-or': false,
    wald: true,
  },
  icc: {
    icc: (t, _c, tekst) => Math.abs(lees(/is (\d,\d+)\./.exec(tekst)![1]) - iccUit(t)) < 0.006,
    'icc-rest': (t, _c, tekst) => Math.abs(lees(/is (\d+,\d+)\./.exec(tekst)![1]) - iccUit(t)) < 0.006,
    'icc-breuk': (t, _c, tekst) => Math.abs(lees(/is (\d+,\d+)\./.exec(tekst)![1]) - iccUit(t)) < 0.006,
    totaal: true,
    tussen: (t) => iccUit(t) > 0.5,
    binnen: (t) => iccUit(t) < 0.5,
    sterk: (t) => iccUit(t) > 0.5,
    residual: false,
    onafh: false,
    ri: true,
  },
  overleving: {
    'lr-sig': (t) => km(t).lr < 0.05,
    'br-sig': (t) => km(t).br < 0.05,
    geen: (t) => km(t).lr >= 0.05 && km(t).br >= 0.05,
    h0: true,
    'br-vroeg': true,
    'lr-vroeg': false,
    mediaan: (t) => km(t).med[0] > km(t).med[1],
    'mediaan-def': true,
    ttest: false,
    'cens-gebeurtenis': false,
  },
  cox: {
    sig: (t) => COX(t).p < 0.05,
    bi1: (t) => COX(t).lo <= 1 && COX(t).hi >= 1,
    hoger: (t) => COX(t).or > 1,
    'overleving-hoger': (t) => COX(t).or < 1,
    h0: true,
    'h0-nul': false,
    mediaan: false,
    formule: true,
    censuur: true,
    logistisch: false,
  },
  kruistabel: {
    geldig: (t) => kruis(t).min >= 5,
    ongeldig: (t) => kruis(t).min < 5,
    fisher: true,
    sig: (t) => kruis(t).p < 0.05,
    'niet-sig': (t) => kruis(t).p >= 0.05,
    h0: true,
    df: true,
    'df-fout': false,
    mcnemar: false,
    waargenomen: false,
    correctie: true,
  },
  anova: {
    minstens: (t) => anovaUit(t).p < 0.05,
    onvoldoende: (t) => anovaUit(t).p >= 0.05,
    alle: false,
    welke: false,
    f: true,
    'f-ss': false,
    'f-neg': false,
    df1: true,
    levene: (t) => anovaUit(t).lev < 0.05,
    h0: true,
    ttoetsen: true,
  },
}

describe('kansverdelingen', () => {
  it('klopt met bekende tabelwaarden', () => {
    expect(pT(2.228, 10)).toBeCloseTo(0.05, 3)
    expect(tKritiek(14)).toBeCloseTo(2.145, 3)
    expect(tKritiek(100000)).toBeCloseTo(1.96, 2)
    expect(pChi(3.841, 1)).toBeCloseTo(0.05, 3)
    expect(pChi(5.991, 2)).toBeCloseTo(0.05, 3)
    expect(pF(4.103, 2, 10)).toBeCloseTo(0.05, 3)
    // Fishers theedrinkster: 3/1 tegen 1/3
    expect(fisher(3, 1, 1, 3)).toBeCloseTo(0.4857, 3)
  })
})

describe.each(Object.keys(UITVOER) as (keyof typeof UITVOER)[])('uitvoer: %s', (naam) => {
  const def = UITVOER[naam] as Uitvoer<unknown>
  const controles = CONTROLES[naam]

  it('elke uitspraak volgt uit de getoonde tabellen', () => {
    const gezien = new Set<string>()
    for (let seed = 1; seed <= SEEDS; seed++) {
      const d = def.data(mulberry32(seed))
      const t = def.tabellen(d)
      for (const u of def.uitspraken(d)) {
        const c = controles[u.regel]
        expect(c, `geen controle voor regel ${u.regel}`).not.toBeUndefined()
        const verwacht = typeof c === 'function' ? c(t, def.context(d), u.t) : c
        expect(u.w, `seed ${seed}, regel ${u.regel}: ${u.t}`).toBe(verwacht)
        gezien.add(u.regel)
      }
    }
    // elke regel komt ook echt voor
    expect([...gezien].sort()).toEqual(Object.keys(controles).sort())
  })

  it('maakt steeds 4 verschillende opties met 1 juist antwoord', () => {
    const vormen = new Set<string>()
    for (let seed = 1; seed <= 300; seed++) {
      const o = uitspraakOpgave(def, mulberry32(seed))
      expect(new Set(o.opties.map((x) => x.tekst)).size).toBe(4)
      expect(o.opties.filter((x) => x.juist)).toHaveLength(1)
      expect(o.visual!.tabellen!.length).toBeGreaterThan(0)
      for (const t of o.visual!.tabellen!) for (const r of t.rijen) expect(r).toHaveLength(t.kop.length)
      expect(JSON.stringify(o)).not.toMatch(/NaN|Infinity|undefined/)
      vormen.add(o.vraag.includes('NIET juist') ? 'niet' : 'klopt')
    }
    expect(vormen.size).toBe(2)
  })
})

it('elke uitvoerlezer heeft een generator', () => {
  expect(UITVOER_GENERATOREN).toHaveLength(Object.keys(UITVOER).length)
})
