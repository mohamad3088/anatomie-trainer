import { describe, expect, it } from 'vitest'
import type { LogRec } from '../../lib/db'
import { heatmap, pct, telbaar, vergeetlijst, verwarringen, voorspel } from './rapport'
import { BRON_VAN, BRONNEN } from './opgaven'
import { OUD } from './bank'

const log = (kaartId: string, punten: number, extra: Partial<LogRec> = {}): LogRec => ({ kaartId, ts: 1, rating: punten ? 3 : 1, punten, ms: 0, hoofdstuk: 'BT8', soort: 'gevolg', type: 'thkbio', prof: 'oud', bron: 'oefenen', ...extra })

describe('rapport Biologie THK', () => {
  it('telt onvolledige, te controleren en flashcards niet', () => {
    const onv = OUD.find((o) => o.onvolledig)!.id
    const goed = BRONNEN.find((b) => b.telMee && !b.teControleren)!.id
    const uit = telbaar([log(onv, 1), log(goed, 1), log('bt:bg:H1:x', 1), log('bt:concept:bt1-x', 1)], (id) => BRON_VAN.get(id))
    expect(uit.map((l) => l.kaartId)).toEqual([goed])
  })
  it('heatmap per hoofdstuk en soort, met totalen', () => {
    const h = heatmap([log('a', 1), log('b', 0), log('c', 1, { soort: 'feit', hoofdstuk: 'BT1' })])
    expect(pct(h('BT8', 'gevolg'))).toBe(50)
    expect(h('BT8', '*')!.n).toBe(2)
    expect(h('*', 'feit')!.n).toBe(1)
    expect(h('BT2', 'beeld')).toBeUndefined()
  })
  it('verwarringen uit lab:-logs, zonder oude letterlogs', () => {
    const v = verwarringen([log('a', 0, { gegeven: 'lab:Insuline@Glucagon' }), log('b', 0, { gegeven: 'lab:Insuline@Glucagon' }), log('c', 0, { gegeven: 'lab:b@a' }), log('e', 0, { gegeven: 'lab:Lijn 2@Lijn 1' }), log('d', 1, { gegeven: 'lab:X@X' })])
    expect(v).toEqual([{ gekozen: 'Insuline', juist: 'Glucagon', n: 2 }])
  })
  it('vergeetlijst: alleen vervallen conceptkaarten, oudste eerst', () => {
    const nu = Date.UTC(2027, 0, 10)
    const d = (dagen: number) => new Date(nu - dagen * 86_400_000)
    expect(vergeetlijst([{ id: 'bt:concept:x', due: d(2) }, { id: 'bt:concept:y', due: d(9) }, { id: 'bt:concept:z', due: d(-3) }, { id: 'bt:bg:H1:a', due: d(5) }], nu)).toEqual([{ concept: 'y', dagen: 9 }, { concept: 'x', dagen: 2 }])
  })
  it('voorspelling: alles juist = 20, half juist met −1/3 = 6,7, te weinig = null', () => {
    const veel = (p: number) => Array.from({ length: 40 }, (_, i) => log(`x${i}`, p === 0.5 ? i % 2 : p, { ts: i }))
    expect(voorspel(veel(1))!.op20).toBe(20)
    expect(voorspel(veel(0.5))!.op20).toBe(6.7)
    expect(voorspel(veel(0.5))!.zonderStraf).toBe(10)
    expect(voorspel(veel(0))!.op20).toBe(0)
    expect(voorspel(veel(1).slice(0, 10))).toBeNull()
  })
})
