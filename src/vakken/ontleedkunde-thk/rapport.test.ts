import { describe, expect, it } from 'vitest'
import type { ExamRec, LogRec } from '../../lib/db'
import { examensVan, pct, soortRegio, vergeetLijst, verwarringen, voorspelling } from './rapport'

const log = (kaartId: string, soort: string, prof: string, punten: number, gegeven?: string, ts = 1): LogRec =>
  ({ kaartId, ts, rating: punten >= 1 ? 3 : 1, punten, ms: 1000, hoofdstuk: 'H1', soort, type: 'thk', prof, bron: 'oefenen', gegeven })

const LOGS: LogRec[] = [
  log('ok:rel:v:n-maxillaris:loopt_door', 'loopt_door', 'hoofdhals', 1),
  log('ok:rel:v:n-maxillaris:loopt_door', 'loopt_door', 'hoofdhals', 0, 'lab:op-foramen-ovale@op-foramen-rotundum'),
  log('ok:rel:v:n-mandibularis:loopt_door', 'loopt_door', 'hoofdhals', 0, 'lab:op-foramen-rotundum@op-foramen-ovale'),
  log('ok:rel:v:n-mandibularis:loopt_door', 'loopt_door', 'hoofdhals', 0),
  log('ok:rel:v:m-deltoideus:insertie', 'insertie', 'lichaam', 0.5),
  log('ok:st:H1-s01', 'strik', 'hoofdhals', 0, 'lab:J@F'),
  log('sp:v:1', 'beeld', 'x', 1),
]

describe('rapport THK', () => {
  it('telt per relatiesoort en regio, alleen ok:-logs', () => {
    const r = soortRegio(LOGS)
    expect(r.soorten[0]).toBe('loopt_door')
    expect(r.soorten).not.toContain('beeld')
    expect(pct(r.cel('loopt_door', 'hoofdhals'))).toBe(25)
    expect(pct(r.cel('insertie', 'lichaam'))).toBe(50)
    expect(r.cel('insertie', 'hoofdhals')).toBeUndefined()
  })
  it('vergeetlijst: minstens 2 fouten of 2 lapses', () => {
    const v = vergeetLijst(LOGS, [{ id: 'ok:st:H2-s03', lapses: 3 }, { id: 'ok:st:H2-s04', lapses: 1 }])
    expect(v.map((x) => x.id)).toEqual(['ok:st:H2-s03', 'ok:rel:v:n-mandibularis:loopt_door'])
  })
  it('verwarringsparen worden ongeordend samengeteld, J/F telt niet', () => {
    const v = verwarringen(LOGS)
    expect(v).toHaveLength(1)
    expect(v[0].n).toBe(2)
  })
  it('voorspelling: laatste 3 proefexamens, anders uit oefenen', () => {
    const ex = (ts: number, score: number, vak = 'ontleedkunde-thk') => ({ ts, score, maxScore: 20, procent: 0, duurSec: 0, aantal: 1, perHoofdstuk: {}, config: { vak }, vragen: [] }) as ExamRec
    const lijst = [ex(1, 4), ex(2, 10), ex(3, 12), ex(4, 14), ex(5, 2, 'spijs')]
    expect(examensVan(lijst)).toHaveLength(4)
    expect(voorspelling(lijst, [])).toEqual({ op20: 12, basis: 'examens', n: 3 })
    expect(voorspelling([], LOGS)).toBeNull()
    const veel = Array.from({ length: 40 }, (_, i) => log(`ok:rel:${i}`, 'tak_van', 'lichaam', i % 2, undefined, i))
    expect(voorspelling([], veel)).toEqual({ op20: 10, basis: 'oefenen', n: 40 })
  })
})
