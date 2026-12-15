import { describe, expect, it } from 'vitest'
import { biBreedte, gepaardOngepaard, kaplanMeierTabel, kmCurve, phi, powerRekening, qnorm } from './intuitie'

describe('normale verdeling', () => {
  it('kent de bekende waarden', () => {
    expect(phi(0)).toBeCloseTo(0.5, 6)
    expect(phi(1.96)).toBeCloseTo(0.975, 3)
    expect(phi(-1.96)).toBeCloseTo(0.025, 3)
    expect(qnorm(0.975)).toBeCloseTo(1.96, 2)
    expect(qnorm(0.995)).toBeCloseTo(2.576, 2)
  })
})

describe('betrouwbaarheidsinterval', () => {
  it('is x̄ ± 1,96·s/√n bij 95 %', () => {
    const b = biBreedte(100, 20, 0.95)
    expect(b.se).toBe(2)
    expect(b.half).toBeCloseTo(3.92, 2)
  })
  it('wordt de helft zo breed bij 4 keer zoveel personen en breder bij hogere zekerheid', () => {
    for (const n of [5, 25, 90, 400]) expect(biBreedte(4 * n, 15, 0.95).half).toBeCloseTo(biBreedte(n, 15, 0.95).half / 2, 9)
    expect(biBreedte(50, 10, 0.99).half).toBeGreaterThan(biBreedte(50, 10, 0.95).half)
    expect(biBreedte(50, 10, 0.9).half).toBeLessThan(biBreedte(50, 10, 0.95).half)
  })
})

describe('gepaard of ongepaard', () => {
  it('geeft geen winst bij ρ = 0, winst bij ρ > 0 en verlies bij ρ < 0', () => {
    expect(gepaardOngepaard(10, 10, 0, 30).verhouding).toBeCloseTo(1, 12)
    expect(gepaardOngepaard(10, 10, 0.5, 30).verhouding).toBeLessThan(1)
    expect(gepaardOngepaard(10, 10, -0.5, 30).verhouding).toBeGreaterThan(1)
  })
  it('klopt met de formules σ₁² + σ₂² ∓ 2ρσ₁σ₂', () => {
    const g = gepaardOngepaard(6, 8, 0.5, 25)
    expect(g.varVerschil).toBeCloseTo(36 + 64 - 48, 9)
    expect(g.varSom).toBeCloseTo(36 + 64 + 48, 9)
    expect(g.seGepaard).toBeCloseTo(Math.sqrt(52 / 25), 9)
    // het verschil en de som zijn samen even groot als twee keer de onafhankelijke som
    expect(g.varVerschil + g.varSom).toBeCloseTo(2 * g.varOnafhankelijk, 9)
  })
  it('perfecte correlatie met gelijke spreiding maakt het verschil constant', () => {
    expect(gepaardOngepaard(7, 7, 1, 10).varVerschil).toBeCloseTo(0, 12)
  })
})

describe('Kaplan-Meier-bouwer', () => {
  // voorbeeld uit de les: 10 personen at risk, 1 sterft -> 0,9; daarna 8 at risk (1 gecensureerd) en 1 sterft -> × 7/8
  const w = [
    { tijd: 2, gebeurtenis: true },
    { tijd: 4, gebeurtenis: false },
    { tijd: 6, gebeurtenis: true },
    ...[8, 9, 10, 11, 12, 13, 14].map((tijd) => ({ tijd, gebeurtenis: false })),
  ]
  it('vermenigvuldigt met 1 − d/n op elk gebeurtenistijdstip', () => {
    const t = kaplanMeierTabel(w)
    expect(t[0]).toMatchObject({ tijd: 2, atRisk: 10, gebeurtenissen: 1, factor: 0.9 })
    expect(t[1]).toMatchObject({ tijd: 4, atRisk: 9, gebeurtenissen: 0, gecensureerd: 1, factor: 1 })
    expect(t[2]).toMatchObject({ tijd: 6, atRisk: 8 })
    expect(t[2].s).toBeCloseTo(0.9 * (1 - 1 / 8), 12)
  })
  it('een censurering telt niet in de teller en laat de curve niet dalen', () => {
    const t = kaplanMeierTabel([{ tijd: 3, gebeurtenis: false }, { tijd: 5, gebeurtenis: true }])
    expect(t[0].s).toBe(1)
    expect(t[1]).toMatchObject({ atRisk: 1, s: 0 })
  })
  it('een censurering op hetzelfde tijdstip als een gebeurtenis blijft at risk tot na dat tijdstip', () => {
    const t = kaplanMeierTabel([{ tijd: 5, gebeurtenis: true }, { tijd: 5, gebeurtenis: false }, { tijd: 9, gebeurtenis: false }])
    expect(t[0]).toMatchObject({ atRisk: 3, gebeurtenissen: 1, gecensureerd: 1 })
    expect(t[0].s).toBeCloseTo(2 / 3, 12)
    expect(t[1].atRisk).toBe(1)
  })
  it('geeft zonder gegevens een lege tabel en een vlakke curve', () => {
    expect(kaplanMeierTabel([])).toEqual([])
    expect(kmCurve([], 10)).toEqual([[0, 1], [10, 1]])
  })
  it('stappencurve: horizontaal tot de gebeurtenis, dan een sprong', () => {
    expect(kmCurve(kaplanMeierTabel(w), 14)).toEqual([[0, 1], [2, 1], [2, 0.9], [6, 0.9], [6, 0.9 * 7 / 8], [14, 0.9 * 7 / 8]])
  })
  it('komt overeen met het rekenvoorbeeld van de generator (20 patiënten)', () => {
    // 20 at risk, 4 gebeurtenissen op 13, 6 gecensureerd op 20, 2 gebeurtenissen op 28: S(33) = 0,8 × 0,8
    const x = [
      ...Array(4).fill({ tijd: 13, gebeurtenis: true }),
      ...Array(6).fill({ tijd: 20, gebeurtenis: false }),
      ...Array(2).fill({ tijd: 28, gebeurtenis: true }),
      ...Array(8).fill({ tijd: 40, gebeurtenis: false }),
    ]
    const t = kaplanMeierTabel(x)
    expect(t.find((r) => r.tijd === 28)!.s).toBeCloseTo(0.64, 12)
  })
})

describe('α, β en power', () => {
  it('geeft 80 % power bij de klassieke steekproefgrootte (effect 6, sd 12, 63 per groep)', () => {
    expect(powerRekening(6, 12, 63, 0.05).power).toBeCloseTo(0.8, 2)
  })
  it('heeft bij effect 0 een power gelijk aan α', () => {
    for (const a of [0.01, 0.05, 0.1]) expect(powerRekening(0, 10, 40, a).power).toBeCloseTo(a, 4)
  })
  it('stijgt met het effect, n en α en daalt met de spreiding', () => {
    const basis = powerRekening(5, 10, 30, 0.05).power
    expect(powerRekening(8, 10, 30, 0.05).power).toBeGreaterThan(basis)
    expect(powerRekening(5, 10, 60, 0.05).power).toBeGreaterThan(basis)
    expect(powerRekening(5, 10, 30, 0.1).power).toBeGreaterThan(basis)
    expect(powerRekening(5, 15, 30, 0.05).power).toBeLessThan(basis)
  })
  it('β = 1 − power en de kritieke waarde is z·se', () => {
    const r = powerRekening(4, 10, 25, 0.05)
    expect(r.beta).toBeCloseTo(1 - r.power, 12)
    expect(r.kritiek).toBeCloseTo(1.96 * 10 * Math.sqrt(2 / 25), 2)
  })
})
