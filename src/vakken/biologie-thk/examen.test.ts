import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { BRON_VAN, maak } from './opgaven'
import { OUD } from './bank'
import { A_CONCEPTEN, groepVan, HOOFDSTUK_20, SOORT_20, examenPool, naarRato, score, slotsVan, stelSamen } from './examen'
import { metaVan } from './meta'

describe('proefexamen Biologie THK', () => {
  it('verdeelt naar rato met de grootste rest', () => {
    expect(naarRato(SOORT_20, 20)).toEqual(SOORT_20)
    expect(naarRato(HOOFDSTUK_20, 20)).toEqual(HOOFDSTUK_20)
    expect(Object.values(naarRato(HOOFDSTUK_20, 10)).reduce((a, b) => a + b, 0)).toBe(10)
    expect(Object.values(naarRato(SOORT_20, 40)).reduce((a, b) => a + b, 0)).toBe(40)
  })

  it('heeft genoeg vragen in elk vakje en elk A-concept in de pool', () => {
    const pool = examenPool()
    for (const slot of Object.keys(SOORT_20)) expect(pool.filter((b) => slotsVan(b, metaVan(b)!).includes(slot as never)).length, slot).toBeGreaterThanOrEqual(3)
    for (const a of A_CONCEPTEN) expect(pool.some((b) => metaVan(b)!.tags.some((t) => a.tags.includes(t))), a.id).toBe(true)
  })

  it('20 vragen: verdeling per soort en hoofdstuk, alle A-concepten, geen onvolledige, 4 opties en 1 juist', { timeout: 60_000 }, () => {
    const onvolledig = new Set(OUD.filter((o) => o.onvolledig).map((o) => o.id))
    for (let seed = 1; seed <= 60; seed++) {
      const s = stelSamen(20, mulberry32(seed))
      expect(s.bronnen).toHaveLength(20)
      expect(s.aGemist, `seed ${seed}`).toEqual([])
      expect(s.tekort, `seed ${seed}`).toBe(0)
      expect(new Set(s.bronnen.map((b) => b.id)).size).toBe(20)
      const telSlot: Record<string, number> = {}
      for (const x of s.slots) telSlot[x] = (telSlot[x] ?? 0) + 1
      expect(telSlot).toEqual(SOORT_20)
      const telH: Record<string, number> = {}
      for (const b of s.bronnen) telH[b.hoofdstuk] = (telH[b.hoofdstuk] ?? 0) + 1
      expect(telH).toEqual(HOOFDSTUK_20)
      for (const [k, b] of s.bronnen.entries()) {
        expect(onvolledig.has(b.id)).toBe(false)
        expect(b.teControleren).toBe(false)
        const o = maak(BRON_VAN.get(b.id)!, seed * 100 + k)!
        expect(o.opties, b.id).toHaveLength(4)
        expect(o.opties.filter((x) => x.juist), b.id).toHaveLength(1)
      }
      const niet = s.bronnen.filter((b, k) => s.slots[k] === 'gevolgNiet' || (s.slots[k] === 'gevolg' && metaVan(b)!.niet)).length
      expect(niet).toBeGreaterThanOrEqual(2)
      expect(new Set(s.bronnen.map((b) => groepVan(b.id))).size).toBe(20)
    }
  })

  it('kort en dubbel lukken ook', () => {
    for (const n of [10, 40]) {
      const s = stelSamen(n, mulberry32(7))
      expect(s.bronnen).toHaveLength(n)
      expect(s.tekort).toBe(0)
    }
  })

  it('score: +1 / −1/3 / 0, nooit onder 0, instelbaar', () => {
    const r = (j: number, f: number, b: number) => [...Array(j).fill({ juist: true, blanco: false }), ...Array(f).fill({ juist: false, blanco: false }), ...Array(b).fill({ juist: false, blanco: true })]
    expect(score(r(20, 0, 0)).op20).toBe(20)
    expect(score(r(14, 3, 3)).punten).toBe(13)
    expect(score(r(14, 3, 3)).op20).toBe(13)
    expect(score(r(0, 20, 0)).op20).toBe(0)
    expect(score(r(14, 3, 3), { juist: 1, fout: 0, blanco: 0 }).op20).toBe(14)
  })
})
