import { describe, expect, it } from 'vitest'
import { beoordeel, nodigVoor } from './regel'

describe('Wetenschappelijke fundamenten: 10/20 gemiddeld en 8/20 per deel', () => {
  it('slaagt met gemiddeld ≥ 10 en elk deel ≥ 8', () => {
    expect(beoordeel({ biofysica: 10, biologie: 10, chemie: 10 }).geslaagd).toBe(true)
    expect(beoordeel({ biofysica: 8, biologie: 11, chemie: 11 }).geslaagd).toBe(true)
  })
  it('zakt met een gemiddelde onder 10, ook als elk deel ≥ 8', () => {
    const u = beoordeel({ biofysica: 9, biologie: 9, chemie: 11.9 })
    expect(u.geslaagd).toBe(false)
    expect(u.teLaag).toEqual([])
    expect(u.overgedragen).toEqual([])
  })
  it('zakt met een deel onder 8, ook bij een goed gemiddelde; delen ≥ 12 worden overgedragen', () => {
    const u = beoordeel({ biofysica: 7.5, biologie: 12, chemie: 14 })
    expect(u.gemiddelde).toBeCloseTo(11.17, 2)
    expect(u.geslaagd).toBe(false)
    expect(u.teLaag).toEqual(['biofysica'])
    expect(u.overgedragen).toEqual(['biologie', 'chemie'])
  })
  it('kan niet slagen zolang een deel ontbreekt', () => {
    const u = beoordeel({ biofysica: 16 })
    expect(u.geslaagd).toBe(false)
    expect(u.ontbreekt).toEqual(['biologie', 'chemie'])
    expect(u.gemiddelde).toBe(16)
    expect(beoordeel({}).gemiddelde).toBeNull()
  })
  it('weigert scores buiten 0–20', () => {
    expect(() => beoordeel({ biofysica: 21 })).toThrow()
    expect(() => beoordeel({ chemie: -1 })).toThrow()
  })
  it('berekent wat een deel nog moet halen', () => {
    expect(nodigVoor('biofysica', { biologie: 12, chemie: 12 })).toBe(8)
    expect(nodigVoor('biofysica', { biologie: 9, chemie: 9 })).toBe(12)
    expect(nodigVoor('biofysica', { biologie: 7, chemie: 20 })).toBeNull()
    expect(nodigVoor('chemie', { biofysica: 8, biologie: 8 })).toBe(14)
  })
})
