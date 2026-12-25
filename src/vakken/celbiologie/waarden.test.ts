// Bekende uitkomsten uit oude examens (rekenkern) en de samenstelling van het proefexamen.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { bouwCelExamen, examenVerdeling, type CelExamenConfig } from './examen'
import * as f from './fysica'
import './stijl'

describe('examenwaarden', () => {
  it('ATP uit een Na⁺-stroom', () => {
    const atp = (nA: number, ms: number) => f.atpNodig(f.ionenUitStroom(nA * 1e-9, ms * 1e-3), 3)
    expect(atp(1.6, 3) / 1e7).toBeCloseTo(1, 1)
    expect(atp(3.2, 3) / 2e7).toBeCloseTo(1, 1)
    expect(atp(4.8, 2) / 2e7).toBeCloseTo(1, 1)
  })
  it('ΔVm van een kubuscel', () => {
    expect(f.deltaVmV(1e6, 2, f.oppervlakKubus(20))).toBeCloseTo(13.35, 1)
    expect(f.deltaVmV(1e6, 2, f.oppervlakKubus(10))).toBeCloseTo(53.4, 0)
  })
  it('kleurstof in een bolvormige cel', () => {
    const tau = f.tauBol(30e-4, 1e-6)
    expect(tau).toBeCloseTo(1000, 6)
    expect(Math.round(f.concentratieNa(2000, tau, 0, 200))).toBe(173)
    expect(Math.round(f.concentratieNa(2000, tau, 200, 0))).toBe(27)
  })
  it('isotoon maken', () => {
    const som = f.mOsm(29, f.ZOUTEN.NaCl, 1) + f.mOsm(15, f.ZOUTEN.KCl, 1) + f.mOsm(9, f.ZOUTEN.glucose, 1)
    expect(som).toBeCloseTo(1450, -1)
    expect(Math.round(som / 290) - 1).toBe(4)
  })
  it('receptorbezetting, buffercapaciteit en maagzuur', () => {
    expect(f.bezetting(1e-7, 1e-8)).toBeGreaterThan(0.5)
    expect(f.bezetting(1e-9, 1e-8)).toBeLessThan(0.5)
    expect(f.betaMax(40)).toBeCloseTo(23, 0)
    // H⁺ van cytosol (pH 7) naar maaglumen (pH 1) bij Vm −70 mV, 10 mmol
    expect(Math.abs(f.deltaG(0.1, 1e-7, 1, 70) * 0.01)).toBeCloseTo(430, -1)
  })
})

describe('proefexamen', () => {
  const cfg = (preset: CelExamenConfig['preset']): CelExamenConfig => ({ vak: 'celbiologie', preset, aantal: 50, duurMin: 90, oud: 25, verdeling: examenVerdeling(), hoofdstukken: [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `CB${n}`) })
  it('heeft 50 verschillende vragen, ongeveer een kwart oud', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const v = bouwCelExamen(cfg('echt'), mulberry32(seed))
      expect(v).toHaveLength(50)
      expect(new Set(v.map((x) => x.prompt + x.sub)).size).toBe(50)
      const oud = v.filter((x) => x.kaartId.startsWith('cb:ex:')).length
      expect(oud).toBeGreaterThanOrEqual(8)
      expect(oud).toBeLessThanOrEqual(16)
      for (let i = 1; i < v.length; i++) expect(v[i].kaartId).not.toBe(v[i - 1].kaartId)
      for (const x of v) expect(x.opties).toHaveLength(4)
    }
  })
  it('reken- en oude-vragenreeks', () => {
    expect(bouwCelExamen(cfg('rekenen'), mulberry32(9))).toHaveLength(50)
    expect(bouwCelExamen(cfg('oud'), mulberry32(9)).every((x) => x.kaartId.startsWith('cb:ex:'))).toBe(true)
  })
})
