// Elke trainer over 300 seeds: elke stap heeft precies één juiste keuze, verschillende teksten, een bestaande kop en een bron.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../../lib/questions'
import { sectieBijKop } from '../inhoud'
import { GENERATOREN } from './index'

describe('zorgtraject: alle trainers', () => {
  it('unieke id’s met zt:gen:-voorvoegsel en een bestaande kop', () => {
    expect(new Set(GENERATOREN.map((g) => g.id)).size).toBe(GENERATOREN.length)
    for (const g of GENERATOREN) {
      expect(g.id.startsWith('zt:gen:')).toBe(true)
      expect(sectieBijKop(g.hoofdstuk, g.kop), `${g.id}: kop ${g.kop}`).not.toBeNull()
    }
  })
  for (const g of GENERATOREN)
    it(`${g.id} over 300 seeds`, () => {
      for (let seed = 1; seed <= 300; seed++) {
        const o = g.maak(mulberry32(seed))
        expect(o.generator).toBe(g.id)
        expect(o.stappen.length).toBeGreaterThan(0)
        expect(o.casus).not.toMatch(/undefined|NaN|\$/)
        for (const w of o.waarden ?? []) expect(w.waarde, `${g.id} ${w.naam}`).not.toMatch(/undefined|NaN/)
        for (const s of o.stappen) {
          const ctx = `${g.id} seed ${seed}: ${s.vraag}`
          expect(s.opties.filter((x) => x.juist).length, ctx).toBe(1)
          expect(s.opties.length, ctx).toBeGreaterThanOrEqual(2)
          expect(new Set(s.opties.map((x) => x.tekst)).size, ctx).toBe(s.opties.length)
          expect(sectieBijKop(s.kop.h, s.kop.kop), `${ctx}: kop ${s.kop.kop}`).not.toBeNull()
          expect(s.bron).toMatch(/H\d+ › /)
          for (const t of [s.vraag, s.uitleg, ...s.opties.map((x) => x.tekst), s.rodeDraad ?? '', s.valkuil ?? '']) expect(t, ctx).not.toMatch(/undefined|NaN|\[object/)
        }
      }
    })
})
