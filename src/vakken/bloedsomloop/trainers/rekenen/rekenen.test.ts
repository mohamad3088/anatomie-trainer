// Rekentrainer: (1) elke generator over 300 seeds × 3 moeilijkheden (contract), (2) de uitgewerkte voorbeelden uit
// H10, H11, H1, H2, H6 en Z2 komen uit de functies van model.ts, (3) de generatoren maken die examenopgaven zelf ook,
// (4) elk getalantwoord wordt los van de generatorcode herrekend uit de gegevens in `beeld`.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../basis'
import { testGenerator } from '../testhulp'
import type { Generator, GetalAntwoord, Moeilijkheid, Opgave } from '../types'
import { GENERATOREN, generatorenVoor, INSTELLINGEN } from './generatoren'
import {
  bernoulli, continuiteit, debietPoiseuille, ejectiefractie, ETA, fickCO, hydroMmHg, hydrostatisch, kritischDebiet, kritischeSnelheid,
  lengtePoiseuille, map, MMHG, oppervlak, parallel, RHO, reynolds, schuifDebiet, snelheidUitDrukwinst, spanningskracht, stenoseFactor,
  straalPoiseuille, svr, wandspanning, weerstand,
} from './model'

/** relatief dicht bij (standaard 3 %) */
const dichtBij = (x: number, y: number, rel = 0.03) => expect(Math.abs(x - y) / Math.abs(y), `${x} ≈ ${y}`).toBeLessThanOrEqual(rel)

describe('generatoren (300 seeds × 3 moeilijkheden)', () => {
  const alle = new Map<string, Opgave[]>()
  for (const g of GENERATOREN) {
    it(`${g.naam}`, () => {
      alle.set(g.naam, testGenerator(g, 300, { minVerschillend: 20 }))
    })
  }
  it('24 generatoren met unieke namen die met rk- beginnen', () => {
    expect(GENERATOREN.length).toBe(24)
    expect(new Set(GENERATOREN.map((g) => g.naam)).size).toBe(GENERATOREN.length)
    for (const g of GENERATOREN) expect(g.naam.startsWith('rk-')).toBe(true)
  })
  it('meerstappenproblemen hebben stappen met deelpunten', () => {
    for (const naam of ['rk-greffe', 'rk-collateraal', 'rk-stenose-turbulentie', 'rk-coarctatie', 'rk-dialyse', 'rk-svr-laplace']) {
      const g = GENERATOREN.find((x) => x.naam === naam)!
      for (const m of [1, 2, 3] as Moeilijkheid[]) {
        const o = g.maak(mulberry32(42), m)
        expect(o.stappen?.length, `${naam} ${m}`).toBeGreaterThan(0)
      }
    }
  })
})

describe('instellingen', () => {
  it('kent minstens de gevraagde waarden en elke naam bestaat', () => {
    for (const w of ['poiseuille', 'reynolds', 'laplace', 'bernoulli', 'hydrostatisch', 'serie-parallel', 'greffe', 'collateraal', 'coarctatie', 'dialyse', 'svr']) {
      expect(INSTELLINGEN[w], w).toBeDefined()
    }
    const namen = new Set(GENERATOREN.map((g) => g.naam))
    for (const [w, lijst] of Object.entries(INSTELLINGEN)) for (const n of lijst) expect(namen.has(n), `${w}: ${n}`).toBe(true)
    expect(generatorenVoor('greffe').map((g) => g.naam)).toEqual(['rk-greffe'])
    expect(generatorenVoor('onbekend')).toBe(GENERATOREN)
    expect(generatorenVoor(null)).toBe(GENERATOREN)
  })
})

describe('uitgewerkte voorbeelden uit de samenvatting en Z2 (uit model.ts)', () => {
  it('formularium', () => {
    expect(MMHG).toBe(133)
    expect(RHO).toBe(1050)
    expect(ETA).toBe(0.0032)
  })
  it('H10: 1 cm bloed ≈ 0,77 mmHg; liggend 95 − 5, rechtstaand hoofd 40 cm hoger ≈ 60 mmHg', () => {
    dichtBij(hydrostatisch(0.01), 103, 0.01)
    dichtBij(hydrostatisch(0.01) / MMHG, 0.77, 0.01)
    expect(Math.round(95 - 5 - hydroMmHg(40))).toBe(59)
    dichtBij(95 - 5 - hydroMmHg(40), 60, 0.02)
  })
  it('H10: vat splitst in 2 takken met de halve straal → 8 × de weerstand (half oppervlak → 2 ×)', () => {
    const R0 = weerstand(ETA, 0.1, 0.004)
    dichtBij(parallel(weerstand(ETA, 0.1, 0.002), weerstand(ETA, 0.1, 0.002)) / R0, 8, 1e-9)
    dichtBij(parallel(weerstand(ETA, 0.1, 0.004 / Math.SQRT2), weerstand(ETA, 0.1, 0.004 / Math.SQRT2)) / R0, 2, 1e-9)
  })
  it('H10: aorta in rust (snelheid 15 cm/s, diameter 3 cm, η 3,5 cP) → Re ≈ 1350', () => {
    dichtBij(reynolds(0.015, 0.15, 1050, 0.0035), 1350, 1e-9)
    dichtBij((6e-3 / 60) / oppervlak(0.015), 0.15, 0.06) // 6 l/min door 3 cm ≈ 15 cm/s
  })
  it('H10: Bernoulli A₂ > A₁ > A₃ → P₂ > P₁ > P₃', () => {
    const Q = 1e-4, A1 = 2e-4, A2 = 4e-4, A3 = 1e-4
    const P1 = 10000, v1 = Q / A1
    const P2 = P1 - bernoulli(v1, Q / A2), P3 = P1 - bernoulli(v1, Q / A3)
    expect(P2).toBeGreaterThan(P1)
    expect(P1).toBeGreaterThan(P3)
  })
  it('H10: stenosefactor (A₀/A₁ − 1)²: 80 % → 16, 90 % → 81', () => {
    dichtBij(stenoseFactor(0.8), 16, 1e-9)
    dichtBij(stenoseFactor(0.9), 81, 1e-9)
  })
  it('H11: Laplace in een capillair: 15 mmHg, d 0,02 mm, w 0,002 mm → σ ≈ 10 000 N/m²', () => {
    dichtBij(wandspanning(15 * MMHG, 1e-5, 2e-6), 1e4, 0.01)
  })
  it('H11 werkzitting: coronair 4 cm, 4 mm → R ≈ 2·10⁷ Pa·s/m³; bij 120 ml/min ± 0,3 mmHg', () => {
    const R = weerstand(ETA, 0.04, 0.002)
    dichtBij(R, 2e7, 0.02)
    dichtBij((R * 2e-6) / MMHG, 0.3, 0.03)
  })
  it('H11 probleem 1: collateraal halve diameter, 8 × minder debiet → l_C = ½ l_A; 1/8 van het totaal → 7/16; Q_krit ≈ 4·10⁻⁵ m³/s ≈ 2,5 l/min', () => {
    const lr = (q: number) => q * (2 / 4) ** 4
    expect(lr(8)).toBe(0.5)
    expect(lr(7)).toBe(7 / 16)
    dichtBij(kritischDebiet(0.004), 4e-5, 0.06)
    dichtBij(kritischDebiet(0.004) * 6e4, 2.5, 0.03)
  })
  it('H11 probleem 2: greffe 1 cm, τ 8 × kleiner → 2 cm; bij 6 l/min ± 800 Pa ≈ 6 mmHg', () => {
    expect(1 * Math.cbrt(8)).toBe(2)
    const vp = 1e-4 / oppervlak(0.01)
    dichtBij(vp, 0.32, 0.01)
    const dP = bernoulli(vp, continuiteit(vp, oppervlak(0.01), oppervlak(0.005)))
    dichtBij(dP, 800, 0.01)
    dichtBij(dP / MMHG, 6, 0.01)
  })
  it('H11 probleem 3: coarctatio r 0,3 cm, 10 cm, 6 l/min → R ≈ 10⁷, ΔP ≈ 10³ Pa ≈ 8 mmHg, d_dist/d_prox ≈ 0,92', () => {
    const R = weerstand(ETA, 0.1, 0.003)
    dichtBij(R, 1e7, 0.01)
    const dP = R * 1e-4
    dichtBij(dP, 1e3, 0.01)
    expect(Math.round(dP / MMHG)).toBe(8)
    expect(Math.round(((100 - dP / MMHG) / 100) * 100) / 100).toBe(0.92)
  })
  it('H11 probleem 4: dialyse T 40 × bij 16 mm → 100 mmHg; drukval 6 mmHg → greffe ± 10 cm', () => {
    const T0 = spanningskracht(10, 2)
    expect(T0).toBe(20)
    expect((40 * T0) / 8).toBe(100)
    dichtBij(lengtePoiseuille(6 * MMHG, 1e-6, ETA, 0.001), 0.1, 0.03)
  })
  it('Z2 2020–2021 open vraag Claus: greffe 10 cm, 2 mm, 60 ml/min → ± 815 Pa ≈ 6 mmHg; vene 100 mmHg, T 200 mmHg·mm', () => {
    const dP = weerstand(ETA, 0.1, 0.001) * 1e-6
    dichtBij(dP, 815, 0.01)
    expect(Math.round(dP / MMHG)).toBe(6)
    expect(Math.round(106 - dP / MMHG)).toBe(100)
    expect(spanningskracht(100, 2)).toBe(200)
  })
  it('Z2 2025–2026 OV2: SVR uit Laplace → P_vc ≈ 7,6 mmHg, SVR ≈ 17,5 mmHg·min/l ≈ 1,4·10⁸ Pa·s/m³', () => {
    const Tvc = spanningskracht(95, 12) / 10
    const Pvc = Tvc / 15
    dichtBij(Pvc, 7.6, 0.001)
    const R = svr(95, Pvc, 5)
    dichtBij(R, 17.5, 0.01)
    dichtBij((R * MMHG * 60) / 1e-3, 1.4e8, 0.01)
  })
  it('Z2 2025–2026 D2-OV2: coronair 4 mm, 4 cm, 0,5 mmHg → ≈ 3,3·10⁻⁶ m³/s ≈ 200 ml/min', () => {
    const Q = debietPoiseuille(0.5 * MMHG, 0.002, ETA, 0.04)
    dichtBij(Q, 3.3e-6, 0.02)
    dichtBij(Q * 6e7, 200, 0.03)
  })
  it('Z2 2023–2024 OV-B: aorta 2 cm, 75 % stenose → v ≈ 0,67 m/s, Q ≈ 5,3·10⁻⁵ m³/s ≈ 3,2 l/min, ΔP ≈ 220 Pa ≈ 1,7 mmHg', () => {
    const v = kritischeSnelheid(0.005)
    dichtBij(v, 0.67, 0.01)
    const Q = v * oppervlak(0.005)
    dichtBij(Q, 5.3e-5, 0.01)
    dichtBij(Q * 6e4, 3.2, 0.02)
    const dP = bernoulli(Q / oppervlak(0.01), v)
    dichtBij(dP, 220, 0.01)
    dichtBij(dP / MMHG, 1.7, 0.03)
  })
  it('Z2 2015–2016 OV4: buis 1 cm, 3 l/min, stenose 10 cm, 5 mmHg → r ≈ 2,8 mm, A ≈ 0,25 cm², ΔP ≈ 1950 Pa ≈ 15 mmHg', () => {
    const Q = 5e-5
    const r = straalPoiseuille(5 * MMHG, Q, ETA, 0.1)
    dichtBij(r, 2.8e-3, 0.01)
    dichtBij(oppervlak(r) * 1e4, 0.25, 0.03)
    const dP = bernoulli(Q / oppervlak(0.005), Q / oppervlak(r))
    dichtBij(dP, 1950, 0.01)
    dichtBij(dP / MMHG, 15, 0.03)
  })
  it('Z2 2014–2015 OV3: stenose 0,5 cm, 8 cm, 6 mmHg → Q ≈ 4,8·10⁻⁵ m³/s ≈ 2,9 l/min, ΔP ≈ 2900 Pa ≈ 22 mmHg', () => {
    const Q = debietPoiseuille(6 * MMHG, 0.0025, ETA, 0.08)
    dichtBij(Q, 4.8e-5, 0.01)
    dichtBij(Q * 6e4, 2.9, 0.02)
    const dP = bernoulli(Q / oppervlak(0.005), Q / oppervlak(0.0025))
    dichtBij(dP, 2900, 0.01)
    dichtBij(dP / MMHG, 22, 0.01)
  })
  it('Z2 2019–2020: bypass 8 mm naast een 75 %-stenose van 4 cm in een 4 mm-arterie, 8 × meer flow → 128 cm', () => {
    expect(((4 / 1) ** 4 * 4) / 8).toBe(128)
    // geleiding ∝ r⁴/l (mm, cm): oorspronkelijk vat 2⁴/4 = 4; stenose 1⁴/4 + bypass 4⁴/128 = 2,25 < 4
    expect(2 ** 4 / 4).toBe(4)
    expect(1 ** 4 / 4 + 4 ** 4 / 128).toBe(2.25)
  })
  it('Z2 2012–2013 M3: A₁ 3·10⁻⁴, A₃ 15·10⁻⁴ m², P₃ − P₁ = 120 Pa → v₁ ≈ 0,49 m/s', () => {
    dichtBij(snelheidUitDrukwinst(120, 3e-4, 15e-4), 0.49, 0.01)
  })
  it('H1, H2, H6: MAP, SVR, Fick, EF', () => {
    dichtBij(map(120, 80), 93.3, 0.001)
    dichtBij(svr(95, 0, 5), 19, 1e-9)
    dichtBij(svr(105, 0, 15), 7, 1e-9)
    expect(fickCO(250, 20, 15)).toBe(5)
    expect(fickCO(250, 20, 10)).toBe(2.5)
    expect(fickCO(280, 20, 12)).toBe(3.5)
    expect(Math.round(ejectiefractie(130, 60) * 100)).toBe(54)
    expect(Math.round(ejectiefractie(120, 50) * 100)).toBe(58)
    expect(50 / 0.25 - 50).toBe(150)
  })
  it('H10: anemie → lagere η → bij gelijk debiet lagere schuifspanning', () => {
    expect(schuifDebiet(0.0025, 1e-6, 0.002)).toBeLessThan(schuifDebiet(0.0032, 1e-6, 0.002))
  })
})

/** Laatste getalvraag van een opgave (slot als die een getal is, anders de laatste getalstap). */
function laatsteGetal(o: Opgave): GetalAntwoord {
  const delen = [...(o.stappen ?? []), o]
  for (let i = delen.length - 1; i >= 0; i--) if (delen[i].vorm === 'getal') return delen[i] as GetalAntwoord
  throw new Error(`${o.id}: geen getalvraag`)
}

function zoek(g: Generator, m: Moeilijkheid, past: (b: Record<string, unknown>) => boolean): Opgave {
  for (let s = 1; s < 50000; s++) {
    const o = g.maak(mulberry32(s), m)
    if (past(o.beeld as Record<string, unknown>)) return o
  }
  throw new Error(`${g.naam}: examenopgave niet gevonden`)
}
const gen = (naam: string) => GENERATOREN.find((g) => g.naam === naam)!

describe('de generatoren maken de examenopgaven zelf', () => {
  it('greffe (H11 probleem 2): 1 cm, 8 × kleiner, 6 l/min → 2 cm en ± 6 mmHg', () => {
    const o = zoek(gen('rk-greffe'), 2, (b) => b.dg === 1 && b.k === 8 && b.lmin === 6)
    expect((o.stappen![0] as GetalAntwoord).juist).toBe(2)
    dichtBij(laatsteGetal(o).juist, 6, 0.01)
  })
  it('collateraal (H11 probleem 1): 8 mm, 4 mm, 8 × minder → l_C/l_A = ½', () => {
    const o = zoek(gen('rk-collateraal'), 1, (b) => b.dA === 8 && b.n === 8)
    expect(laatsteGetal(o).juist).toBe(0.5)
  })
  it('coarctatie (H11 probleem 3): r 3 mm, 10 cm, 6 l/min, 100 mmHg → ± 0,92', () => {
    const o = zoek(gen('rk-coarctatie'), 2, (b) => b.r === 3 && b.l === 10 && b.lmin === 6 && b.Pp === 100)
    expect(Math.round(laatsteGetal(o).juist * 100) / 100).toBe(0.92)
  })
  it('stenose met turbulentie (Z2 2023–2024): 2 cm, 75 % → ± 3,2 l/min en ± 1,7 mmHg', () => {
    const o = zoek(gen('rk-stenose-turbulentie'), 2, (b) => b.D === 2 && b.p === 75)
    dichtBij((o.stappen![2] as GetalAntwoord).juist, 3.2, 0.02)
    dichtBij(laatsteGetal(o).juist, 1.7, 0.03)
  })
  it('coronair (Z2 2025–2026 D2): 4 mm, 4 cm, 0,5 mmHg → ± 200 ml/min', () => {
    const o = zoek(gen('rk-coronair'), 2, (b) => b.d === 4 && b.l === 4 && b.dP === 0.5)
    dichtBij(laatsteGetal(o).juist, 200, 0.03)
  })
})

// ---------------- onafhankelijke herberekening ----------------
// Bewust zonder model.ts: alles opnieuw met de hand uit de gegevens in `beeld` (SI, 1 mmHg = 133 Pa).
type B = Record<string, number & string & number[] & boolean>
const pi = Math.PI, H = 133, eta = 0.0032, rho = 1050
const A = (r: number) => pi * r * r
const Rp = (l: number, r: number, e = eta) => (8 * e * l) / (pi * r ** 4)
const bern = (v1: number, v2: number) => 0.5 * rho * (v2 * v2 - v1 * v1)

const HERREKEN: Record<string, (b: B, m: Moeilijkheid, o: Opgave) => number> = {
  'rk-poiseuille-debiet': (b) => { const q = (pi * (b.d / 2000) ** 4 * b.dP * H) / (8 * (b.etaCP / 1000) * (b.l / 100)); return b.eenheid === 'ml/min' ? q * 6e7 : q * 1e6 },
  'rk-poiseuille-weerstand': (b, m) => {
    const R = Rp(b.l / 100, b.d / 2000)
    return m < 3 ? R / 10 ** Math.floor(Math.log10(R) + 1e-9) : (R * (b.Qml / 6e7)) / H
  },
  'rk-poiseuille-verhouding': (b, m) => (m === 1 ? b.f ** -4 : m === 2 ? (1 + b.p / 100) ** 4 : b.gevraagd === 'debiet' ? b.f ** 4 / (b.a * b.b) : (b.a * b.b) / b.f ** 4),
  'rk-poiseuille-straal': (b, m) => (m < 3 ? 2000 * ((8 * eta * (b.l / 100) * (b.Qml / 6e7)) / (pi * b.dP * H)) ** 0.25 : 100 * ((b.dP * H * pi * (b.d / 2000) ** 4) / (8 * eta * (b.Qml / 6e7)))),
  'rk-serie-parallel': (b, m) => (m === 1 ? (b.hoe === 'serie' ? b.R1 + b.R2 : (b.R1 * b.R2) / (b.R1 + b.R2)) : m === 2 ? (b.wat === 'straal' ? 16 : 4) / b.n : b.R1 + (b.R2 * b.R3) / (b.R2 + b.R3)),
  'rk-reynolds': (b, m) => (m === 1 ? (2 * (b.d / 2000) * (b.v / 100) * rho) / (b.etaCP / 1000) : m === 2 ? (100 * 2200 * eta) / (2 * (b.d / 2000) * rho) : ((2200 * eta) / (2 * (b.d / 2000) * rho)) * A(b.d / 2000) * 6e4),
  'rk-continuiteit': (b, m) => (m === 1 ? b.v1 * (b.d[0] / b.d[1]) ** 2 : m === 2 ? b.v1 / (1 - b.p / 100) : (A(b.d / 2) * b.v1) / b.v2),
  'rk-bernoulli': (b, m) => {
    if (m === 3) { const r = b.A[0] / b.A[2]; return Math.sqrt(b.dP / (0.5 * rho * (1 - r * r))) }
    const q = b.lmin / 6e4
    return bern(q / A(b.d[0] / 2000), q / A(b.d[1] / 2000)) / H
  },
  'rk-hydrostatisch': (b, m) => (m === 1 ? b.MAP + 0.77 * b.h : m === 2 ? b.P - b.verlies - 0.77 * b.h : 0.77 * b.h),
  'rk-laplace': (b, m) => (m === 1 ? b.P * H * (b.d / 2000) : m === 2 ? (b.P * H * (b.d / 2)) / b.w : (b.w * b.d2) / b.d),
  'rk-schuifspanning': (b, m) => (m === 1 ? (4 * eta * b.Qs * 1e-6) / (pi * (b.d / 2000) ** 3) : m === 2 ? (b.dP * H * (b.d / 2000)) / (2 * (b.l / 100)) : b.f !== undefined ? b.f ** -3 : Math.cbrt(b.k)),
  'rk-fick': (b, m) => (m < 3 ? b.vo2 / ((b.ca - b.cv) * 10) : b.CO * (b.ca - b.cv) * 10),
  'rk-map-svr': (b, m) => {
    const M = (b.sbp + 2 * b.dbp) / 3
    return m === 1 ? M : m === 2 ? (M - b.cvp) / b.co : ((M - b.cvp) * H) / (b.co / 6e4) / 1e8
  },
  'rk-ef': (b, m) => (m === 1 ? (100 * (b.edv - b.esv)) / b.edv : m === 2 ? b.sv / (b.ef / 100) - b.sv : (b.hr * (b.edv - b.esv)) / 1000),
  'rk-stenose-drukval': (b, m) => {
    const fac = (p: number) => (100 / (100 - p) - 1) ** 2
    return m === 1 ? b.X * b.k * b.k : m === 2 ? fac(b.p) : fac(b.q) / fac(b.p)
  },
  'rk-greffe': (b) => {
    const dp = typeof b.dp === 'number' ? b.dp : b.dg * Math.cbrt(b.k)
    const q = b.lmin / 6e4
    return bern(q / A(dp / 200), q / A(b.dg / 200)) / H
  },
  'rk-collateraal': (b, m, o) => {
    if (b.ls !== undefined) return ((b.db / (b.d / 2)) ** 4 * b.ls) / b.k
    if (b.a !== undefined) return b.lA * b.b * Math.cbrt(b.b / b.a)
    if (m === 2) return ((2200 * pi * (b.dA / 2000) * eta) / (2 * rho)) * 1e6
    void o
    return (b.deel ? b.n - 1 : b.n) * (b.dC / b.dA) ** 4
  },
  'rk-stenose-turbulentie': (b, m) => {
    const rs = b.ds / 200
    const v = (2200 * eta) / (2 * rs * rho)
    const q = v * A(rs)
    return m === 1 ? q * 6e4 : bern(q / A(b.D / 200), v) / H
  },
  'rk-stenose-buis': (b, m) => {
    if (m === 1) return ((pi * (b.d[1] / 2000) ** 4 * b.dP * H) / (8 * eta * (b.ls / 100))) * 6e4
    const q = b.lmin / 6e4
    return bern(q / A(b.d[0] / 2000), q / A(b.d[1] / 2000)) / H
  },
  'rk-coarctatie': (b, m) => {
    const dP = (Rp(b.l / 100, b.r / 1000) * (b.lmin / 6e4)) / H
    return m === 1 ? dP : (b.Pp - dP) / b.Pp
  },
  'rk-dialyse': (b, m) => {
    const q = b.Qml / 6e7
    if (m === 1) return (b.Pa - (Rp(b.lcm / 100, b.dg / 2000) * q) / H) * (b.d0 / 2)
    const Pv = (b.k * b.P0 * (b.d0 / 2)) / (b.d1 / 2)
    return (100 * ((b.Pa - Pv) * H * pi * (b.dg / 2000) ** 4)) / (8 * eta * q)
  },
  'rk-svr-laplace': (b) => {
    const Pv = b.t === 'T' ? (b.MAP * (b.dA / 2)) / b.k / (b.dV / 2) : (((b.MAP * (b.dA / 2)) / b.wA / b.k) * b.wV) / (b.dV / 2)
    return (b.MAP - Pv) / b.co
  },
  'rk-coronair': (b) => ((b.dP * H) / Rp(b.l / 100, b.d / 2000)) * 6e7,
}

describe('onafhankelijke herberekening (300 seeds × 3)', () => {
  it('elke generator heeft een herberekening', () => {
    for (const g of GENERATOREN) if (g.naam !== 'rk-bernoulli-volgorde') expect(HERREKEN[g.naam], g.naam).toBeDefined()
  })
  for (const g of GENERATOREN) {
    if (g.naam === 'rk-bernoulli-volgorde') {
      it(`${g.naam}: hoogste druk bij het grootste oppervlak`, () => {
        for (let s = 1; s <= 300; s++) for (const m of [1, 2, 3] as Moeilijkheid[]) {
          const o = g.maak(mulberry32(s), m)
          if (o.vorm !== 'volgorde') throw new Error('geen volgorde')
          const Aw = (o.beeld as unknown as { A: number[] }).A
          const opp = o.juist.map((id) => Aw[Number(id.slice(1)) - 1])
          for (let i = 1; i < opp.length; i++) expect(opp[i - 1]).toBeGreaterThan(opp[i])
        }
      })
      continue
    }
    it(`${g.naam}`, () => {
      for (let s = 1; s <= 300; s++) for (const m of [1, 2, 3] as Moeilijkheid[]) {
        const o = g.maak(mulberry32(s * 31 + m), m)
        const a = laatsteGetal(o)
        const verwacht = HERREKEN[g.naam](o.beeld as unknown as B, m, o)
        expect(Number.isFinite(a.juist)).toBe(true)
        expect(Math.abs(a.juist - verwacht) / Math.abs(verwacht), `${g.naam} s${s} m${m}: ${a.juist} ≠ ${verwacht}`).toBeLessThan(1e-6)
        expect(a.juist, `${g.naam}: positief`).toBeGreaterThan(0)
      }
    })
  }
})
