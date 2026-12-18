import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { ITEM } from './alle'
import { examenVoorSeed, fundamenten, PROFIELEN, scoreOp20, stelSamen } from './examen'

describe('proefexamen', () => {
  for (const aantal of [8, 10] as const)
    it(`${aantal} vragen volgens het profiel, over 40 seeds`, () => {
      for (let s = 1; s <= 40; s++) {
        const ex = stelSamen(aantal, mulberry32(s))
        expect(ex.length, `seed ${s}`).toBe(aantal)
        const p = PROFIELEN[aantal]
        for (const [h, n] of Object.entries(p.perHoofdstuk)) expect(ex.filter((e) => e.vraag.hoofdstuk === h).length, `seed ${s} ${h}`).toBe(n)
        // H2 (rotaties) krijgt de meeste vragen
        expect(ex.filter((e) => e.vraag.hoofdstuk === 'H2').length).toBeGreaterThanOrEqual(Math.max(...Object.entries(p.perHoofdstuk).filter(([h]) => h !== 'H2').map(([, n]) => n)))
        expect(ex.some((e) => e.item.startsWith('bf:oud:')), `seed ${s}: een oude vraag`).toBe(true)
        expect(ex.every((e) => !e.vraag.teControleren && !ITEM.get(e.item)!.teControleren), `seed ${s}: geen twijfel`).toBe(true)
        expect(ex.every((e) => e.vraag.vorm !== 'mk' || !!e.vraag.redeneringen?.length), `seed ${s}: argumentatiestap`).toBe(true)
        expect(new Set(ex.map((e) => e.item)).size).toBe(aantal)
      }
    })
  it('zelfde seed = zelfde examen', () => {
    expect(examenVoorSeed(8, 5).map((e) => e.item)).toEqual(examenVoorSeed(8, 5).map((e) => e.item))
  })
  it('score op 20 zonder giscorrectie', () => {
    expect(scoreOp20([1, 1, 0.5, 0])).toBe(12.5)
    expect(scoreOp20([0, 0])).toBe(0)
    expect(scoreOp20([])).toBe(0)
  })
  it('deelscore naar fundamenten: ≥ 8/20 nodig', () => {
    expect(fundamenten(7.9).genoeg).toBe(false)
    expect(fundamenten(8).genoeg).toBe(true)
    expect(fundamenten(12).tekst).toBe('Telt als deel Biofysica: ≥8/20 nodig')
  })
})
