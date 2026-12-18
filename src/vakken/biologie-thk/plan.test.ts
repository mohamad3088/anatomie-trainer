import { describe, expect, it } from 'vitest'
import { State } from 'ts-fsrs'
import { mulberry32 } from '../../lib/questions'
import type { KaartRec } from '../../lib/db'
import { concepten, conceptKaartId, telbaar } from './meta'
import { PER_CONCEPT, nieuweConceptKaart, planSessie } from './plan'

describe('sessie per concept', () => {
  it('elke sectie-concept heeft telbare bronnen en een bestaand hoofdstuk', () => {
    const c = concepten()
    expect(c.length).toBeGreaterThan(80)
    for (const x of c) { expect(x.bronnen.every(telbaar)).toBe(true); expect(x.hoofdstuk).toMatch(/^BT\d+$/) }
  })
  it('plant nieuwe concepten (klassiekers eerst), max 3 vragen per concept, niet twee keer na elkaar', () => {
    const plan = planSessie({ concepten: concepten(), kaarten: new Map(), gezien: new Map(), now: new Date(2027, 0, 5, 10), nieuwPerDag: 8, maxPerSessie: 40, rng: mulberry32(3) })
    expect(plan.nieuw).toHaveLength(8)
    expect(plan.due).toEqual([])
    const per = new Map<string, number>()
    for (const x of plan.volgorde) per.set(x.concept, (per.get(x.concept) ?? 0) + 1)
    for (const n of per.values()) expect(n).toBeLessThanOrEqual(PER_CONCEPT)
    // ronde 1: elk concept één keer, dus niet twee keer na elkaar
    expect(new Set(plan.volgorde.slice(0, per.size).map((x) => x.concept)).size).toBe(per.size)
    const klassiekers = concepten().filter((c) => c.klassieker).length
    if (klassiekers >= 8) expect(plan.nieuw.every((id) => concepten().find((c) => c.id === id)!.klassieker)).toBe(true)
  })
  it('vervallen concepten komen terug, nieuwe tellen per dag mee', () => {
    const now = new Date(2027, 0, 5, 10)
    const c = concepten()[0]
    const k: KaartRec = { ...nieuweConceptKaart(c, new Date(2027, 0, 1)), state: State.Review, due: new Date(2027, 0, 4), eersteKeer: new Date(2027, 0, 1).getTime() }
    const vandaag = concepten().slice(1, 6).map((x) => nieuweConceptKaart(x, now))
    const kaarten = new Map([[k.id, k], ...vandaag.map((x) => [x.id, { ...x, state: State.Learning, due: new Date(2027, 0, 6) }] as [string, KaartRec])])
    const plan = planSessie({ concepten: concepten(), kaarten, gezien: new Map(), now, nieuwPerDag: 8, maxPerSessie: 40, rng: mulberry32(1) })
    expect(plan.due).toEqual([c.id])
    expect(plan.nieuw).toHaveLength(3)
    expect(conceptKaartId(c.id)).toBe(`bt:concept:${c.id}`)
  })
})
