import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { AANTAL_GESLOTEN, VERDELING, eindScore, kiesGesloten, kiesOpen, type Kandidaat } from './examen'
import { VAARDIGHEDEN } from './types'

describe('proefexamen MPV', () => {
  it('de verdeling telt op tot 50', () => {
    expect(Object.values(VERDELING).reduce((s, x) => s + x, 0)).toBe(AANTAL_GESLOTEN)
  })
  it('kiest 50 unieke vragen volgens de verdeling, ook als een hoofdstuk te klein is', () => {
    const pool: Kandidaat[] = []
    for (let h = 1; h <= 13; h++) for (let i = 0; i < (h === 3 ? 1 : 20); i++) pool.push({ id: `v${h}-${i}`, hoofdstuk: h, vaardigheid: VAARDIGHEDEN[(h + i) % VAARDIGHEDEN.length] })
    const ids = kiesGesloten(pool, mulberry32(1))
    expect(ids.length).toBe(50)
    expect(new Set(ids).size).toBe(50)
    expect(ids.filter((x) => x.startsWith('v2-')).length).toBeGreaterThanOrEqual(6)
    expect(ids.filter((x) => x.startsWith('v3-')).length).toBe(1)
  })
  it('kiest één open vraag per type', () => {
    const ids = kiesOpen([{ id: 'a', type: 'views', herkomst: 'examen' }, { id: 'a2', type: 'views', herkomst: 'examen' }, { id: 'b', type: 'views', herkomst: 'eigen' }, { id: 'c', type: 'ars', herkomst: 'eigen' }], mulberry32(2), (id) => (id === 'a' ? 5 : 0))
    expect(ids).toEqual(['a2', 'c'])
  })
  it('open vragen: liefst een examencasus, ook als je die vaker zag; nooit een casus buiten het model', () => {
    const pool = [{ id: 'ex', type: 'kaders', herkomst: 'examen', buitenModel: false }, { id: 'eigen', type: 'kaders', herkomst: 'eigen' }, { id: 'bengaals', type: 'kaders', herkomst: 'examen', buitenModel: true }] as const
    for (let s = 1; s < 20; s++) expect(kiesOpen([...pool], mulberry32(s), (id) => (id === 'ex' ? 9 : 0))).toEqual(['ex'])
    expect(kiesOpen([{ id: 'x', type: 'ars', herkomst: 'eigen', buitenModel: true }], mulberry32(1))).toEqual([])
  })
  it('eindscore: gesloten ¾, open ¼, geen giscorrectie', () => {
    expect(eindScore([1, 1, 0, 0], [1]).op20).toBe(12.5)
    expect(eindScore([1, 0], null).op20).toBe(10)
    expect(eindScore(null, [0.5]).op20).toBe(10)
  })
})
