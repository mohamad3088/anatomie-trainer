import { describe, expect, it } from 'vitest'
import { State } from 'ts-fsrs'
import type { KaartRec } from '../../lib/db'
import { mulberry32 } from '../../lib/questions'
import { ITEM, POOL } from './alle'
import { PER_CONCEPT, planBiofys } from './plan'

const now = new Date('2026-12-18T10:00:00')
const basis = { pool: POOL, gezien: new Map<string, number>(), now, nieuwPerDag: 8, maxPerSessie: 40, hoofdstukken: null, rng: mulberry32(3) }

describe('sessieplanner biofysica', () => {
  it('lege voortgang: nieuwe concepten, vroegste hoofdstuk eerst, tot 3 vragen van verschillende vaardigheid', () => {
    const p = planBiofys({ ...basis, kaarten: new Map() })
    expect(p.nieuw.length).toBe(8)
    expect(p.due).toEqual([])
    expect(p.volgorde.length).toBeGreaterThan(8)
    expect(p.volgorde.length).toBeLessThanOrEqual(8 * PER_CONCEPT)
    for (const c of p.nieuw) expect(POOL.get(c)![0].hoofdstuk).not.toBe('H0')
    const h = p.nieuw.map((c) => Number(POOL.get(c)![0].hoofdstuk.slice(1)))
    expect([...h].sort()).toEqual(h)
    for (const c of p.nieuw) {
      const items = p.volgorde.filter((x) => x.concept === c).map((x) => ITEM.get(x.item)!)
      expect(new Set(items.map((i) => i.id)).size).toBe(items.length)
      expect(items.every((i) => i.concept === c && !i.onvolledig)).toBe(true)
    }
  })
  it('hoofdstukfilter en maximum per sessie', () => {
    const p = planBiofys({ ...basis, kaarten: new Map(), hoofdstukken: ['H4'], maxPerSessie: 5 })
    expect(p.volgorde.length).toBe(5)
    expect(p.volgorde.every((x) => ITEM.get(x.item)!.hoofdstuk === 'H4')).toBe(true)
  })
  it('vervallen kaarten eerst, toekomstige niet', () => {
    const [c1, c2] = [...POOL.keys()].filter((c) => POOL.get(c)![0].hoofdstuk === 'H2')
    const rec = (id: string, due: Date): KaartRec => ({ id, due, state: State.Review, lapses: 0 } as unknown as KaartRec)
    const p = planBiofys({ ...basis, nieuwPerDag: 0, kaarten: new Map([[c1, rec(c1, new Date('2026-12-17'))], [c2, rec(c2, new Date('2026-12-25'))]]) })
    expect(p.due).toEqual([c1])
    expect(p.volgorde.every((x) => x.concept === c1)).toBe(true)
  })
})
