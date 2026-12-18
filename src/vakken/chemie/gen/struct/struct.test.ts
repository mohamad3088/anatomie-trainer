import { describe, expect, it } from 'vitest'
import { DIAGRAMMEN, DIAGRAM, gebiedBij, verbindingslijn, fracties, afkoelpad, lijnT } from '../../data/struct/fasen'
import { WATER, CO2, fasenLangs, overgangen } from '../../data/struct/zuiver'
import { MOLECULEN } from '../../data/struct/moleculen'
import { gehybridiseerd, hybridisatie, telPi, telSigma } from '../../data/struct/moltypes'

describe('fasediagrammen: gebieden', () => {
  for (const d of DIAGRAMMEN) {
    it(`${d.naam}: elk punt ligt in precies één gebied`, () => {
      const fouten: string[] = []
      for (let i = 0; i < 4000; i++) {
        const x = 0.37 + ((i * 7.31) % 99.2)
        const T = d.TMin + 0.7 + (((i * 13.7) % 997) / 997) * (d.TMax - d.TMin - 1.4)
        const n = d.gebieden.filter((g) => gebiedBij({ ...d, gebieden: [g] }, x, T)).length
        if (n !== 1) fouten.push(`${x.toFixed(2)},${T.toFixed(1)}: ${n}`)
      }
      expect(fouten.slice(0, 5)).toEqual([])
    })
  }
})

describe('fasediagrammen: monitoraat- en cursusvoorbeelden', () => {
  for (const d of DIAGRAMMEN) {
    for (const v of d.voorbeelden) {
      it(`${d.naam}: ${v.naam}`, () => {
        expect(gebiedBij(d, v.x, v.T)?.id).toBe(v.gebied)
        const vl = verbindingslijn(d, v.x, v.T)!
        for (const [fase, C] of Object.entries(v.C)) {
          const gevonden = vl.links.fase === fase ? vl.links.C : vl.rechts.C
          expect(Math.abs(gevonden - C)).toBeLessThanOrEqual(1.01)
        }
        if (v.W) {
          const f = fracties(d, v.x, v.T)
          for (const [fase, w] of Object.entries(v.W)) expect(Math.abs(f[fase] - w)).toBeLessThanOrEqual(0.035)
        }
      })
    }
  }
  it('Cu–Ni 70 % Ni bij 1380 °C → C_L = 60, C_α = 75, W_L = 1/3', () => {
    const v = verbindingslijn(DIAGRAM['cu-ni'], 70, 1380)!
    expect(v.links).toEqual({ fase: 'L', C: 60 })
    expect(v.rechts).toEqual({ fase: 'α', C: 75 })
    expect(fracties(DIAGRAM['cu-ni'], 70, 1380).L).toBeCloseTo(1 / 3, 3)
  })
  it('Cu–Ni 35 % Ni traag koelen (dia 30): stollen begint bij 1265 °C, eindigt bij 1220 °C', () => {
    const [lq, so] = DIAGRAM['cu-ni'].lijnen
    expect(lijnT(lq, 35)).toBe(1265)
    expect(lijnT(so, 35)).toBe(1220)
    expect(afkoelpad(DIAGRAM['cu-ni'], 35).map((s) => s.gebied.id)).toEqual(['L', 'aL', 'a'])
  })
  it('Ag–Hg: bij 37 °C geen vloeibaar kwik vanaf 30 massa-% Ag', () => {
    const d = DIAGRAM['ag-hg']
    expect(gebiedBij(d, 69.5, 37)?.id).toBe('g')
    expect(gebiedBij(d, 71, 37)?.id).toBe('gL')
    expect(gebiedBij(d, 65, 200)?.id).toBe('bL')
  })
  it('Pb–Sn 50 %: afkoelpad L → α + L → α + β', () => {
    expect(afkoelpad(DIAGRAM['pb-sn'], 50).map((s) => s.gebied.id)).toEqual(['L', 'aL', 'ab'])
  })
})

describe('zuivere stoffen', () => {
  it('water: vaste punten', () => {
    expect(WATER.fase(25, 760)).toBe('vloeistof')
    expect(WATER.fase(-10, 760)).toBe('vast')
    expect(WATER.fase(110, 760)).toBe('gas')
    expect(WATER.fase(75, 246)).toBe('gas')
    expect(WATER.fase(65, 246)).toBe('vloeistof')
    expect(Math.abs(WATER.pDamp(25) - 20)).toBeLessThan(3)
  })
  it('water: monitoraat oef 1 (−1 °C, druk van 218 atm naar laag) = vloeibaar → vast → gas', () => {
    expect(fasenLangs({ stof: 'water', soort: 'isotherm', T0: -1, T1: -1, p0: 218 * 760, p1: 1 })).toEqual(['vloeistof', 'vast', 'gas'])
  })
  it('CO₂: 1 atm opwarmen = sublimatie; samendrukken bij −40 °C = condensatie, dan kristallisatie', () => {
    expect(overgangen(fasenLangs({ stof: 'co2', soort: 'isobaar', T0: -100, T1: 20, p0: 1, p1: 1 }))).toEqual(['sublimatie'])
    expect(fasenLangs({ stof: 'co2', soort: 'isotherm', T0: -40, T1: -40, p0: 1, p1: 2000 })).toEqual(['gas', 'vloeistof', 'vast'])
    expect(CO2.fase(-78.5, 1)).toBe('vast')
  })
})

describe('moleculen: afgeleide waarden kloppen met de bron', () => {
  for (const m of MOLECULEN) {
    it(m.naam, () => {
      if (!m.hImpliciet) {
        if (m.sigma !== undefined) expect(telSigma(m)).toBe(m.sigma)
        if (m.pi !== undefined) expect(telPi(m)).toBe(m.pi)
      }
      for (const a of gehybridiseerd(m)) if (a.hyb) expect(hybridisatie(m, a)).toBe(a.hyb)
    })
  }
})
