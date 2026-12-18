// Proefexamen chemie: samenstelling volgens de examenanalyse, geen teControleren, score op 20, voorspelling.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { AANTAL, VERDELING, puntenVraag, score, standaardConfig, stelSamen, voorspel } from './examen'
import { KAARTEN } from './kaarten'

describe('chemie: proefexamen', () => {
  it('verdeling uit EXAMENANALYSE_CHEMIE.md: 8 vragen', () => {
    expect(AANTAL).toBe(8)
    expect(VERDELING).toEqual({ CH1: 1, CH2: 0, CH3: 1, CH4: 2, CH5: 0, CH6: 1, CH7: 2, CH8: 1 })
  })
  it('20 samenstellingen: juiste verdeling, unieke kaarten, geen teControleren, één juiste optie', () => {
    for (let s = 1; s <= 20; s++) {
      const ex = stelSamen(KAARTEN, standaardConfig(), mulberry32(s))
      expect(ex).toHaveLength(8)
      expect(new Set(ex.map((x) => x.kaartId)).size).toBe(8)
      const per: Record<string, number> = {}
      for (const x of ex) {
        per[x.opgave.hoofdstuk] = (per[x.opgave.hoofdstuk] ?? 0) + 1
        expect(x.opgave.teControleren, x.kaartId).toBeFalsy()
        expect(x.opgave.opties.some((o) => o.juist), x.kaartId).toBe(true)
        expect(x.opgave.rubriek.length, x.kaartId).toBeGreaterThan(0)
      }
      expect(per).toEqual(Object.fromEntries(Object.entries(VERDELING).filter(([, n]) => n > 0)))
    }
  }, 60_000)
  it('punten: de helft antwoord, de helft verantwoording; giscorrectie optioneel', () => {
    expect(puntenVraag({ antwoord: 1, verantwoording: 1, blanco: false, opties: 4 }, { giscorrectie: false })).toBe(1)
    expect(puntenVraag({ antwoord: 1, verantwoording: 0, blanco: false, opties: 4 }, { giscorrectie: false })).toBe(0.5)
    expect(puntenVraag({ antwoord: 0, verantwoording: 0.5, blanco: false, opties: 4 }, { giscorrectie: false })).toBe(0.25)
    expect(puntenVraag({ antwoord: 0, verantwoording: 0, blanco: false, opties: 4 }, { giscorrectie: true })).toBeCloseTo(-1 / 6)
    expect(puntenVraag({ antwoord: 0, verantwoording: 1, blanco: true, opties: 4 }, { giscorrectie: true })).toBe(0)
    const alles = Array.from({ length: 8 }, () => ({ antwoord: 1, verantwoording: 1, blanco: false, opties: 4 }))
    expect(score(alles, { giscorrectie: false }).op20).toBe(20)
    expect(score(alles.map(() => ({ antwoord: 0, verantwoording: 0, blanco: false, opties: 4 })), { giscorrectie: true }).op20).toBe(0)
  })
  it('voorspelling: recentste weegt het zwaarst', () => {
    expect(voorspel([])).toBeNull()
    expect(voorspel([10, 16])).toBe(14)
  })
})
