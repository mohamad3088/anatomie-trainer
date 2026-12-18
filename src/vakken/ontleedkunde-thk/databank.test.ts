import { describe, expect, it } from 'vitest'
import { DB, isEntiteitId } from './databank'
import { SECTIES } from './inhoud'

describe('databank ontleedkunde THK', () => {
  it('heeft geen fouten bij het samenvoegen', () => {
    expect(DB.fouten).toEqual([])
  })
  it('elk feit heeft een bron en verwijst naar bestaande entiteiten', () => {
    for (const f of DB.feiten) {
      expect(f.bron, f.id).toMatch(/^H[1-7] › /)
      expect(DB.entiteiten.has(f.subject), f.id).toBe(true)
      if (isEntiteitId(f.object)) expect(DB.entiteiten.has(f.object), `${f.id} → ${f.object}`).toBe(true)
    }
  })
  it('heeft genoeg inhoud', () => {
    expect(DB.entiteiten.size).toBeGreaterThan(1000)
    expect(DB.feiten.length).toBeGreaterThan(2000)
    expect(SECTIES.size).toBeGreaterThan(100)
  })
})
