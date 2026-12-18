// De dagelijkse sessie van chemie: herhalen, nieuw (oud examen eerst), zwakke vaardigheden, misvattingen, interleaving.
import { describe, expect, it } from 'vitest'
import { State, createEmptyCard } from 'ts-fsrs'
import type { KaartRec } from '../../lib/db'
import { mulberry32 } from '../../lib/questions'
import { interleave, planChem, terugkerendeMisvattingen, zwakkeVaardigheden, type PlanKaart, type PlanLog } from './plan'
import { gegevenVan } from './score'

const nu = new Date('2026-12-20T10:00:00')
const k = (id: string, hoofdstuk: string, vaardigheid: PlanKaart['vaardigheid'], extra: Partial<PlanKaart> = {}): PlanKaart => ({ id, hoofdstuk, vaardigheid, herkomst: 'hand', ongezien: true, ...extra })
const rec = (id: string, due: Date, state = State.Review): KaartRec => ({ ...createEmptyCard(due), id, due, state, hoofdstuk: 'CH1', prof: 'goderis', type: 'chem', soort: 'trends', eersteKeer: 0 })
const log = (kaartId: string, soort: string, a: number, v: number, mis?: string[]): PlanLog => ({ kaartId, soort, ts: 0, gegeven: gegevenVan({ antwoord: a, verantwoording: v, vorm: 'kies', mis }) })

describe('chemie: sessieplanning', () => {
  it('herhaalt vervallen kaarten, vroegst eerst', () => {
    const kaarten = [k('a', 'CH1', 'trends'), k('b', 'CH2', 'structuur'), k('c', 'CH3', 'diagram')]
    const recs = new Map([['a', rec('a', new Date('2026-12-19'))], ['b', rec('b', new Date('2026-12-18'))], ['c', rec('c', new Date('2027-01-05'))]])
    const p = planChem({ kaarten, recs, logs: [], now: nu, nieuwPerDag: 0, maxPerSessie: 30, extraZwak: 0, hoofdstukken: null, rng: mulberry32(1) })
    expect(p.due).toEqual(['b', 'a'])
    expect(p.volgorde.map((x) => x.id)).toEqual(['b', 'a'])
  })
  it('nieuw: oude examenvragen eerst, dan klassiekers, om beurt per hoofdstuk, binnen het dagquotum', () => {
    const kaarten = [k('h1', 'CH1', 'trends'), k('ex1', 'CH1', 'trends', { herkomst: 'ex' }), k('kl', 'CH7', 'zuurbase', { klassieker: true }), k('h7', 'CH7', 'zuurbase')]
    const p = planChem({ kaarten, recs: new Map(), logs: [], now: nu, nieuwPerDag: 2, maxPerSessie: 30, extraZwak: 0, hoofdstukken: null, rng: mulberry32(3) })
    expect(new Set(p.nieuw)).toEqual(new Set(['ex1', 'kl']))
  })
  it('hoofdstukfilter', () => {
    const kaarten = [k('a', 'CH1', 'trends'), k('b', 'CH2', 'structuur')]
    const p = planChem({ kaarten, recs: new Map(), logs: [], now: nu, nieuwPerDag: 10, maxPerSessie: 30, extraZwak: 0, hoofdstukken: ['CH2'], rng: mulberry32(1) })
    expect(p.nieuw).toEqual(['b'])
  })
  it('zwakste vaardigheid en terugkerende misvatting krijgen extra vragen; ongeziene varianten eerst', () => {
    const logs = [log('x', 'diagram', 0, 0), log('x', 'diagram', 1, 0), log('x', 'diagram', 0, 1), log('y', 'trends', 1, 1), log('y', 'trends', 1, 1), log('y', 'trends', 1, 1), log('z', 'zuurbase', 0, 0, ['katalysator']), log('z2', 'zuurbase', 0, 1, ['katalysator'])]
    expect(zwakkeVaardigheden(logs)).toEqual(['diagram'])
    expect(terugkerendeMisvattingen(logs).map((m) => m.id)).toEqual(['katalysator'])
    const kaarten = [k('d1', 'CH3', 'diagram', { ongezien: false }), k('d2', 'CH3', 'diagram', { herkomst: 'gen' }), k('m1', 'CH6', 'lechatelier', { mis: ['katalysator'] }), k('t1', 'CH1', 'trends')]
    const recs = new Map(kaarten.map((x) => [x.id, rec(x.id, new Date('2027-02-01'))]))
    const p = planChem({ kaarten, recs, logs, now: nu, nieuwPerDag: 0, maxPerSessie: 30, extraZwak: 1, hoofdstukken: null, rng: mulberry32(2) })
    expect(p.zwak).toEqual(['d2'])
    expect(p.misvatting).toEqual(['m1'])
    expect(p.volgorde.map((x) => x.reden).sort()).toEqual(['misvatting', 'zwak'])
  })
  it('maximum per sessie: herhalen gaat voor', () => {
    const kaarten = Array.from({ length: 10 }, (_, i) => k(`k${i}`, `CH${(i % 8) + 1}`, 'trends'))
    const recs = new Map(kaarten.slice(0, 4).map((x) => [x.id, rec(x.id, new Date('2026-12-01'))]))
    const p = planChem({ kaarten, recs, logs: [], now: nu, nieuwPerDag: 10, maxPerSessie: 5, extraZwak: 0, hoofdstukken: null, rng: mulberry32(1) })
    expect(p.volgorde).toHaveLength(5)
    expect(p.volgorde.filter((x) => x.reden === 'herhalen')).toHaveLength(4)
  })
  it('interleave: geen twee na elkaar met hetzelfde hoofdstuk of dezelfde vaardigheid als het kan', () => {
    const items = [{ hoofdstuk: 'CH1', vaardigheid: 'a' }, { hoofdstuk: 'CH1', vaardigheid: 'a' }, { hoofdstuk: 'CH2', vaardigheid: 'b' }, { hoofdstuk: 'CH2', vaardigheid: 'b' }]
    const uit = interleave(items, (x) => x)
    for (let i = 1; i < uit.length; i++) expect(uit[i].hoofdstuk).not.toBe(uit[i - 1].hoofdstuk)
  })
})
