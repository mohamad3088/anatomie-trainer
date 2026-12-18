// Elke chemiegenerator over 500 seeds: geldige opgave, precies één juist, unieke opties, benoemde misvattingen,
// redeneringen (1 sluitend + afleiders), sectie bestaat en hoort bij het hoofdstuk. Daarna per soort berekening een
// onafhankelijke herberekening van het juiste antwoord uit `controle`.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../../lib/questions'
import { HOOFDSTUK_VAN_SECTIE, SECTIES } from '../inhoud'
import { MISVATTING } from '../misvattingen'
import { mogelijkeVormen } from '../score'
import type { Opgave } from '../types'
import { GENERATOREN } from '.'
import { dec, fmt, kGetal } from './basis'

const SEEDS = 500

function controleerVorm(o: Opgave, id: string) {
  const juist = o.opties.filter((x) => x.juist)
  expect(juist.length, `${id}: één juist\n${o.stam}`).toBe(1)
  expect(o.opties.length, id).toBeGreaterThanOrEqual(4)
  expect(o.opties.length, id).toBeLessThanOrEqual(5)
  expect(new Set(o.opties.map((x) => x.tekst.trim().toLowerCase())).size, `${id}: unieke opties ${o.opties.map((x) => x.tekst).join(' | ')}`).toBe(o.opties.length)
  for (const x of o.opties.filter((y) => !y.juist)) {
    expect(x.waarom, `${id}: waarom bij ${x.tekst}`).toBeTruthy()
    expect(x.misvatting && MISVATTING.has(x.misvatting), `${id}: misvatting ${x.misvatting} bij ${x.tekst}`).toBe(true)
  }
  expect(o.redeneringen.length, id).toBeGreaterThanOrEqual(3)
  expect(o.redeneringen.length, id).toBeLessThanOrEqual(4)
  expect(o.redeneringen.filter((r) => r.juist).length, id).toBe(1)
  expect(new Set(o.redeneringen.map((r) => r.tekst)).size, `${id}: unieke redeneringen`).toBe(o.redeneringen.length)
  for (const r of o.redeneringen.filter((x) => !x.juist)) expect(r.waarom && r.soort, `${id}: afleider zonder waarom/soort`).toBeTruthy()
  expect(mogelijkeVormen(o), id).toEqual(['kies', 'volgorde', 'typ'])
  expect(o.modelantwoord && o.bron, id).toBeTruthy()
  expect(SECTIES.has(o.sectie), `${id}: sectie ${o.sectie}`).toBe(true)
  expect(HOOFDSTUK_VAN_SECTIE.get(o.sectie), `${id}: sectie hoort bij ${o.hoofdstuk}`).toBe(o.hoofdstuk)
  expect(o.variant, id).toBeTruthy()
  expect(o.stam.length, id).toBeGreaterThan(20)
}

describe('chemiegeneratoren', () => {
  it('id-schema en uniek', () => {
    expect(new Set(GENERATOREN.map((g) => g.id)).size).toBe(GENERATOREN.length)
    for (const g of GENERATOREN) {
      expect(g.id).toMatch(/^ch:gen:[a-z0-9-]+$/)
      expect(SECTIES.has(g.sectie), g.sectie).toBe(true)
      expect(HOOFDSTUK_VAN_SECTIE.get(g.sectie)).toBe(g.hoofdstuk)
    }
  })
  for (const g of GENERATOREN)
    it(`${g.id} over ${SEEDS} seeds`, () => {
      for (let s = 1; s <= SEEDS; s++) {
        const o = g.maak(mulberry32(s * 7919), ((s % 3) + 1) as 1 | 2 | 3)
        controleerVorm(o, `${g.id} seed ${s}`)
        expect(o.hoofdstuk).toBe(g.hoofdstuk)
        if (o.controle) herreken(o, `${g.id} seed ${s}`)
      }
    }, 60_000)
})

// ---------- onafhankelijke herberekening ----------
const R = 8.3145
const juisteTekst = (o: Opgave) => o.opties.find((x) => x.juist)!.tekst
const BE: Record<string, number> = { 'H–H': 432, 'O=O': 494, 'O–H': 460, 'C–H': 410, 'C–O': 360, 'C=O': 799, 'C–C': 347 }
const BIND: Record<string, number> = {
  h2: 2 * BE['H–H'] + BE['O=O'] - 4 * BE['O–H'],
  ch4: 4 * BE['C–H'] + 2 * BE['O=O'] - (2 * BE['C=O'] + 4 * BE['O–H']),
  ethanol: 5 * BE['C–H'] + BE['C–C'] + BE['C–O'] + BE['O–H'] + 3 * BE['O=O'] - (4 * BE['C=O'] + 6 * BE['O–H']),
}
const HESS: Record<string, number> = { glucose: 6 * -393.5 + 6 * -285.8 - -1273.3, co: 2 * -393.5 - 2 * -110.5, h2: 2 * -285.8, c: -393.5 }

function herreken(o: Opgave, id: string) {
  const c = o.controle!
  const t = juisteTekst(o)
  switch (c.soort) {
    case 'dhb':
      expect(BIND.h2).toBe(-482)
      expect(BIND.ch4).toBe(-810)
      expect(BIND.ethanol).toBe(-1257)
      expect(t, id).toBe(`${fmt(BIND[c.reactie as string] * (c.factor as number), 3)} kJ`)
      break
    case 'hess':
      expect(Math.round(HESS.glucose * 10) / 10).toBe(-2802.5)
      expect(t, id).toBe(`${fmt(HESS[c.reactie as string] * (c.omgekeerd ? -1 : 1) * (c.factor as number), 4)} kJ`)
      break
    case 'K':
      expect(t, id).toBe(kGetal(Math.exp((-(c.dG as number) * 1000) / (R * (c.T as number))), 2))
      break
    case 'ligging': {
      const K = Math.exp((-(c.dG as number) * 1000) / (R * 298))
      const verwacht = K < 0.001 ? 'weinig tot niet' : K < 1 ? 'naar reagentia' : K > 1000 ? 'aflopende' : 'naar producten'
      expect(t, id).toContain(verwacht)
      break
    }
    case 'alfa': {
      const K = Math.exp((-(c.dG as number) * 1000) / (R * 298))
      expect(t, id).toBe(`${fmt((100 * K) / (1 + K), 3)} %`)
      break
    }
    case 'KT': {
      const K2 = (c.K1 as number) * Math.exp((-(c.dH as number) * 1000 / R) * (1 / (c.T2 as number) - 1 / (c.T1 as number)))
      expect(t, id).toBe(kGetal(K2))
      break
    }
    case 'pH': {
      expect(t, id).toBe(dec(c.juist as number, (c.dec as number) ?? 2))
      const v = o.variant.split('|')
      const lg = Math.log10
      const KW = 1e-14
      let ph: number | undefined
      if (v[0] === 'zuur' && v[1] === 'sterk') ph = -lg(Number(v[3]))
      if (v[0] === 'zuur' && v[1] === 'laag') { const C = Number(v[3]); ph = -lg((C + Math.sqrt(C * C + 4 * KW)) / 2); expect(ph).toBeLessThan(7) }
      if (v[0] === 'zuur' && v[1] === 'zwak') { const Ka = { azijnzuur: 1.8e-5, waterstoffluoride: 6.6e-4, melkzuur: 10 ** -3.83 }[v[2]]!; const C = Number(v[3]); ph = -lg((-Ka + Math.sqrt(Ka * Ka + 4 * Ka * C)) / 2) }
      if (v[0] === 'zuur' && v[1] === 'h2so4') { const C = Number(v[2]); const K = 1.2e-2; ph = -lg((C - K + Math.sqrt((K - C) ** 2 + 8 * K * C)) / 2) }
      if (v[0] === 'base') { const C = Number(v[2]); ph = v[1] === 'naoh' ? 14 + lg(C) : 14 + lg(Math.sqrt(5.6e-10 * C)) }
      if (v[0] === 'tit') {
        const pKa = Number(v[2])
        ph = { start: pKa / 2, half: pKa, eq: 7 + pKa / 2 + 0.5 * lg(0.5), overmaat: 14 + lg((Number(v[4]) - 1) / (Number(v[4]) + 1)) }[v[1]]
      }
      if (v[0] === 'az' && v[1] === 'pI') ph = { Ala: 6.15, Cys: 5.07, Tyr: 5.68, Asp: 2.945 }[v[2]]
      if (ph !== undefined) expect(Math.abs(Number(t.replace(',', '.').replace('−', '-')) - ph), `${id}: ${t} ≠ ${ph}`).toBeLessThan(0.006)
      break
    }
    case 'lading': {
      const pk = String(c.pk).split(',').map(Number)
      const h = 10 ** -(c.pH as number)
      const f = [1]
      for (let i = 0; i < pk.length; i++) f.push(f[i] * 10 ** -pk[i] / h)
      const som = f.reduce((a, b) => a + b, 0)
      const q = f.reduce((a, x, i) => a + (x / som) * (1 - i), 0)
      expect(Math.abs(Number(t.replace(',', '.').replace('−', '-').replace('+', '')) - q), id).toBeLessThan(0.006)
      break
    }
    default:
      if (typeof c.verwacht === 'string') expect(t, id).toBe(c.verwacht)
  }
}

describe('bekende rekenvoorbeelden uit de cursus', () => {
  it('Haber: K bij 350 °C = 7,74·10⁻⁴; autoprotolyse 70 °C ≈ 1,5·10⁻¹³', () => {
    const k = (K1: number, T1: number, T2: number, dH: number) => K1 * Math.exp((-dH * 1000 / R) * (1 / T2 - 1 / T1))
    expect(k(4.29e-5, 725, 623.15, -106.7)).toBeCloseTo(7.74e-4, 5)
    expect(k(1e-14, 298.15, 343.15, 51) / 1e-13).toBeCloseTo(1.5, 0)
  })
  it('zuur-base: 10⁻⁸ M HCl → 6,98; natriumacetaat 0,083 M → 8,83; titratie pK_a 3 → start 1,5 en eq 8,35; H₂SO₄ 0,01 M → 1,838', async () => {
    const z = await import('./zuurbase')
    expect(z.geval2(1e-8)).toBeCloseTo(6.98, 2)
    expect(14 + Math.log10(Math.sqrt(5.6e-10 * 0.083))).toBeCloseTo(8.83, 2)
    expect(z.eqPH(3, 0.5)).toBeCloseTo(8.35, 2)
    expect(z.phH2SO4(0.01)).toBeCloseTo(1.838, 3)
    expect(z.titratiePH(3, 1, 10, 1, 0)).toBeCloseTo(1.5, 1)
    expect(z.titratiePH(3, 1, 10, 1, 5)).toBeCloseTo(3, 1)
    expect(z.titratiePH(3, 1, 10, 1, 15)).toBeCloseTo(13.3, 1)
    expect(z.nettolading([2.4, 9.9], 3)).toBeCloseTo(0.2, 2)
    expect(z.nettolading([1.96, 8.18, 10.28], 10.28)).toBeCloseTo(-1.5, 1)
    expect(z.bufferPH(4.74, 0.28, 0.32)).toBeCloseTo(4.798, 3)
  })
  it('zouten: de voorbeelden uit de cursus', async () => {
    const { ZOUTEN } = await import('./zuurbase')
    const aard = (f: string) => ZOUTEN.find((z) => z.formule === f)?.aard
    expect(aard('NH₄Cl')).toBe('zuur')
    expect(aard('AlCl₃')).toBe('zuur')
    expect(aard('CH₃COONa')).toBe('basisch')
    expect(aard('NaHCO₃')).toBe('basisch')
    expect(aard('NaCl')).toBe('neutraal')
    expect(aard('K₂SO₄')).toBe('neutraal')
    expect(aard('Na₂SO₄')).toBe('neutraal')
    expect(aard('CaF₂')).toBeUndefined()
  })
  it('A ⇌ B: ΔG° = −3,5 kJ/mol geeft α ≈ 0,8', () => {
    const K = Math.exp(3500 / (R * 298))
    expect(K / (1 + K)).toBeCloseTo(0.8, 1)
  })
})
