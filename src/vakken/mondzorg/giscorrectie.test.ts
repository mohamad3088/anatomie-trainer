import { describe, expect, it } from 'vitest'
import { analyse, drempel, komma, perZekerheid, score, verwachting } from './giscorrectie'

describe('giscorrectie (H0)', () => {
  it('14 juist / 6 fout / 0 blanco → 12/20', () => {
    expect(score(14, 6, 0).opTwintig).toBeCloseTo(12, 10)
  })
  it('14 / 2 / 4 → 13,3/20', () => {
    expect(komma(score(14, 2, 4).opTwintig)).toBe('13,3')
  })
  it('5 opties: blind gokken is neutraal, vanaf 1 geschrapte optie loont invullen', () => {
    expect(verwachting(5, 0)).toBeCloseTo(0, 10)
    for (let g = 1; g <= 3; g++) expect(verwachting(5, g)).toBeGreaterThan(0)
  })
  it('4 opties en −⅓: gokken neutraal, 1 schrappen loont', () => {
    expect(verwachting(4, 0, 1 / 3)).toBeCloseTo(0, 10)
    expect(verwachting(4, 1, 1 / 3)).toBeGreaterThan(0)
    expect(drempel()).toBeCloseTo(0.25, 10)
  })
  it('Durf ik?: verloren door twijfel en laten liggen door blanco', () => {
    const a = [
      ...Array(4).fill({ zekerheid: 'twijfel', blanco: false, juist: true }),
      ...Array(2).fill({ zekerheid: 'twijfel', blanco: false, juist: false }),
      { zekerheid: 'twijfel', blanco: true, juist: false },
      { zekerheid: 'zeker', blanco: false, juist: true },
    ]
    const r = analyse(a)
    expect(r.verloren).toBeCloseTo(2 / 3, 10)
    expect(r.netto).toBeCloseTo(4 - 2 / 3, 10)
    // trefkans twijfel 4/6: verwachte winst 2/3 − 1/3 · 1/3 = 5/9
    expect(r.laten).toBeCloseTo(5 / 9, 10)
    expect(perZekerheid(a).find((x) => x.zekerheid === 'twijfel')!.loont).toBe(true)
  })
})
