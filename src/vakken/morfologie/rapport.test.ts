import { describe, expect, it } from 'vitest'
import type { ExamRec, LogRec } from '../../lib/db'
import { fouteStappen, leesLab, morfExamens, nummerVan, pct, perSoort, perTand, soortVan, tandenVan, verwarringen, zwaksteTanden } from './rapport'

let ts = 0
const log = (kaartId: string, punten: number, extra: Partial<LogRec> = {}): LogRec => ({
  kaartId, ts: ++ts, rating: punten >= 1 ? 3 : 1, punten, ms: 0, hoofdstuk: 'MO4', soort: '', type: 'morf', prof: 'Peumans', bron: 'oefenen', ...extra,
})

const LOGS: LogRec[] = [
  log('mo:herk:t44', 0, { soort: 'herkennen', gegeven: 'lab:t45@t44;stap:3' }),
  log('mo:herk:t44', 0, { soort: 'herkennen', gegeven: 'lab:t45@t44;stap:3' }),
  log('mo:herk:t45', 0, { soort: 'herkennen', gegeven: 'lab:t44@t45;stap:5' }),
  log('mo:herk:t45', 1, { soort: 'herkennen', gegeven: 'lab:t45@t45' }),
  log('mo:herk:t11', 0, { gegeven: 'lab:f21@f11' }),
  log('mo:stel:t16', 1),
  log('mo:door:t54', 0),
  log('mo:gen:leeftijd-hoeoud', 1),
  log('mo:teken:t14:V', 0.75),
  log('mo:open:pe-27', 0.5),
  log('mo:fdi:nummer', 1),
  log('mo:v:pe-08', 1),
  log('bc:iets', 0, { gegeven: 'lab:a@b;stap:1' }),
]

describe('rapport morfologie', () => {
  it('vraagtype uit soort of kaart-id', () => {
    expect(soortVan({ kaartId: 'mo:herk:t11', soort: '' })).toBe('herkennen')
    expect(soortVan({ kaartId: 'mo:stel:t11', soort: '' })).toBe('regels')
    expect(soortVan({ kaartId: 'mo:gen:lf-1', soort: '' })).toBe('doorbraak')
    expect(soortVan({ kaartId: 'mo:open:x', soort: '' })).toBe('tekenen')
    expect(soortVan({ kaartId: 'mo:fdi:zijde', soort: '' })).toBe('theorie')
    expect(soortVan({ kaartId: 'mo:v:pe-08', soort: '' }, () => 'regels')).toBe('regels')
    expect(soortVan({ kaartId: 'mo:v:pe-08', soort: 'theorie' }, () => 'regels')).toBe('theorie')
  })
  it('per vraagtype telt alleen mo:-logs', () => {
    const m = perSoort(LOGS, (id) => (id === 'mo:v:pe-08' ? 'regels' : undefined))
    expect(m.get('herkennen')).toEqual({ n: 5, punten: 1 })
    expect(m.get('regels')).toEqual({ n: 2, punten: 2 })
    expect(m.get('doorbraak')).toEqual({ n: 2, punten: 1 })
    expect(m.get('tekenen')).toEqual({ n: 2, punten: 1.25 })
    expect(m.get('theorie')).toEqual({ n: 1, punten: 1 })
    expect(pct(m.get('herkennen'))).toBe(20)
  })
  it('per tand uit kaart-id, structuurId of de vaste vraag', () => {
    expect(tandenVan({ kaartId: 'mo:teken:t14:V' })).toEqual(['t14'])
    expect(tandenVan({ kaartId: 'mo:v:x', structuurId: 't46' })).toEqual(['t46'])
    expect(tandenVan({ kaartId: 'mo:v:pe-08' }, () => ['t16', 't17'])).toEqual(['t16', 't17'])
    const m = perTand(LOGS, (id) => (id === 'mo:open:pe-27' ? ['t11', 't12'] : undefined))
    expect(m.get('t44')).toEqual({ n: 2, punten: 0 })
    expect(m.get('t45')).toEqual({ n: 2, punten: 1 })
    expect(m.get('t12')).toEqual({ n: 1, punten: 0.5 })
    expect(zwaksteTanden(m, 2)[0]).toEqual({ tand: 't44', n: 2, pct: 0 })
  })
  it('verwarringsparen, ongeacht de richting', () => {
    expect(nummerVan('f44')).toBe('44')
    expect(nummerVan('t45')).toBe('45')
    expect(leesLab('lab:t45@t44;stap:3')).toEqual({ gekozen: '45', juist: '44' })
    const v = verwarringen(LOGS)
    expect(v[0]).toMatchObject({ a: '44', b: '45', n: 3 })
    expect(v[0].richting[0]).toEqual({ gekozen: '45', juist: '44', n: 2 })
    expect(v[1]).toMatchObject({ a: '11', b: '21', n: 1 })
    expect(v).toHaveLength(2)
  })
  it('foute herkenningsstap', () => {
    expect(fouteStappen(LOGS)).toEqual([{ stap: 3, n: 2 }, { stap: 5, n: 1 }])
  })
  it('alleen examens van morfologie', () => {
    const e = (vak: string, t: number): ExamRec => ({ ts: t, score: 10, maxScore: 20, procent: 50, duurSec: 1, aantal: 20, perHoofdstuk: {}, config: { vak }, vragen: [] })
    expect(morfExamens([e('spijs', 1), e('morfologie', 5), e('morfologie', 2)]).map((x) => x.ts)).toEqual([2, 5])
  })
})
