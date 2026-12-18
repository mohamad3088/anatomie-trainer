import { describe, expect, it } from 'vitest'
import { decibelSchuif, dipoolSchuif, dopplerSchuif, laplaceSchuif, membraanSchuif, poiseuilleSchuif, rolSchuif, schaatsSchuif, snaarSchuif, vernauwingSchuif } from './intuitie'

describe('intuïtie-schuifjes', () => {
  it('Poiseuille: dubbele straal = 16 × debiet', () => {
    expect(poiseuilleSchuif(2).verhouding).toBeCloseTo(16, 10)
    expect(poiseuilleSchuif(0.5).verhouding).toBeCloseTo(1 / 16, 10)
  })
  it('rollen: blok > bol > cilinder > holle bol > ring; snelheid onafhankelijk van massa', () => {
    const v = rolSchuif(1).map((x) => x.v)
    for (let i = 1; i < v.length; i++) expect(v[i - 1]).toBeGreaterThan(v[i])
    expect(rolSchuif(1)[0].rotatieDeel).toBe(0)
    expect(rolSchuif(1).at(-1)!.rotatieDeel).toBeCloseTo(0.5, 10)
  })
  it('schaatser: L behouden, ω en K stijgen als I daalt', () => {
    const s = schaatsSchuif(1.5)
    expect(s.L).toBe(6)
    expect(s.omega).toBeCloseTo(4, 10)
    expect(s.K).toBeGreaterThan(s.K0)
  })
  it('vernauwing: kleiner → sneller en lagere druk', () => {
    const a = vernauwingSchuif(0.5)
    expect(a.v2).toBeCloseTo(2, 10)
    expect(a.P2).toBeLessThan(13000)
    expect(vernauwingSchuif(1).P2).toBeCloseTo(13000, 8)
    // het kleinste schuifje (0,35) geeft nog een positieve druk (Bernoulli zonder negatieve druk)
    expect(vernauwingSchuif(0.35).P2).toBeGreaterThan(0)
  })
  it('Laplace: kleine alveole heeft de grootste druk en loopt leeg in de grote', () => {
    const l = laplaceSchuif(50e-6, 100e-6)
    expect(l.P1).toBeCloseTo(2 * l.P2, 8)
    expect(l.stroomtNaar).toBe(2)
  })
  it('Doppler: naderen hoger, verwijderen lager, stilstand gelijk', () => {
    expect(dopplerSchuif(440, 30, 'bron')).toBeGreaterThan(440)
    expect(dopplerSchuif(440, -30, 'waarnemer')).toBeLessThan(440)
    expect(dopplerSchuif(440, 0, 'bron')).toBe(440)
  })
  it('decibel: dubbele afstand −6 dB, tien bronnen +10 dB', () => {
    expect(decibelSchuif(1, 2).beta - decibelSchuif(1, 1).beta).toBeCloseTo(-6.02, 2)
    expect(decibelSchuif(10, 1).beta - decibelSchuif(1, 1).beta).toBeCloseTo(10, 8)
  })
  it('staande golven: f ∝ n/l, λ = 2l/n', () => {
    const a = snaarSchuif(1, 1, 100, 0.01)
    const b = snaarSchuif(2, 1, 100, 0.01)
    expect(b.f).toBeCloseTo(2 * a.f, 8)
    expect(a.lambda).toBe(2)
  })
  it('dipool: τ maximaal bij 90°, U minimaal bij 0°', () => {
    expect(dipoolSchuif(90).tau).toBeGreaterThan(dipoolSchuif(30).tau)
    expect(dipoolSchuif(0).U).toBeLessThan(dipoolSchuif(90).U)
    expect(dipoolSchuif(0).tau).toBeCloseTo(0, 30)
  })
  it('membraan: E_K ≈ −90 mV bij 5/140 mM, en 0 bij gelijke concentraties', () => {
    expect(membraanSchuif(5, 140).E_K * 1000).toBeCloseTo(-89, 0)
    expect(membraanSchuif(10, 10).E_K).toBe(0)
  })
})
