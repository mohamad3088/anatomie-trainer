// Rapport van Filosofie (rapport.ts).
import { describe, expect, it } from 'vitest'
import type { LogRec } from '../../lib/db'
import { hoofdstukVaardigheid, matrix, pct, prestatie, vaardigheidVan, vergeetLijst, verwarringen, voorspelling } from './rapport'

let ts = 0
const log = (kaartId: string, soort: string, punten: number, gegeven?: string, hoofdstuk = 'FI5'): LogRec => ({ kaartId, soort, punten, gegeven, hoofdstuk, ts: ++ts, rating: punten >= 1 ? 3 : 1, ms: 0, type: 'filo', prof: 'FI', bron: 'oefenen' })

describe('rapport', () => {
  it('vaardigheid per log', () => {
    expect(vaardigheidVan(log('fi:beg:a', 'invul', 1))).toBe('begrip')
    expect(vaardigheidVan(log('fi:beg:a', 'omgekeerd', 1))).toBe('begrip')
    expect(vaardigheidVan(log('fi:gen:stelling-fi2', 'stelling', 1))).toBe('stelling')
    expect(vaardigheidVan(log('fi:ess:x', 'essay', 0.5))).toBe('essay')
    expect(vaardigheidVan(log('fi:gen:popper', 'trainer', 1))).toBe('trainer')
    expect(vaardigheidVan(log('fi:arg:x', 'argument', 1))).toBe('trainer')
  })
  it('hoofdstuk × vaardigheid', () => {
    const m = hoofdstukVaardigheid([log('fi:beg:a', 'invul', 1), log('fi:beg:b', 'invul', 0), log('fi:stel:c', 'stelling', 1, undefined, 'FI7'), log('fi:concept:a', 'concept', 1)])
    expect(pct(m.get('FI5|begrip'))).toBe(50)
    expect(pct(m.get('FI7|stelling'))).toBe(100)
    expect(m.size).toBe(2)
  })
  it('vergeetlijst: lapses wegen dubbel', () => {
    const l = vergeetLijst([log('fi:beg:a', 'invul', 0), log('fi:beg:a', 'invul', 0), log('fi:beg:b', 'invul', 0)], [{ id: 'fi:concept:b', lapses: 2 }], (id) => [id.split(':')[2]])
    expect(l.map((x) => x.concept)).toEqual(['b', 'a'])
    expect(l[0].score).toBe(5)
  })
  it('verwarringen: geen oordeel, reden of woord', () => {
    const v = verwarringen([
      { gegeven: 'lab:normativisten@eliminativisten' },
      { gegeven: 'lab:normativisten@eliminativisten' },
      { gegeven: 'lab:juist@fout' },
      { gegeven: 'lab:reden:iets@reden' },
      { gegeven: 'lab:woord:Nagel@woord:Popper' },
      { gegeven: 'lab:naturalisme@naturalisme' },
      { gegeven: 'lab:0,1,2@0,2,1' },
      { gegeven: 'inv:popper' },
      { gegeven: 'lab:Williams@Heidegger' },
    ])
    expect(v).toEqual([{ gekozen: 'normativisten', juist: 'eliminativisten', n: 2 }, { gekozen: 'Williams', juist: 'Heidegger', n: 1 }])
    const m = matrix(v)
    expect(m.namen).toHaveLength(4)
    expect(m.cel('eliminativisten', 'normativisten')).toBe(2)
    expect(m.cel('normativisten', 'eliminativisten')).toBe(0)
  })
  it('voorspelling: invul streng, 6 + 8 + 6, proefexamens voor de helft', () => {
    const logs = [
      ...Array.from({ length: 10 }, (_, i) => log('fi:beg:a', 'invul', i < 5 ? 1 : 0.5)),
      ...Array.from({ length: 10 }, () => log('fi:stel:a', 'stelling', 1)),
      log('fi:ess:a', 'essay', 0.5),
      log('fi:ess:b', 'essay', 0.5),
    ]
    const p = prestatie(logs)
    expect(p.invul).toBe(0.5)
    const v = voorspelling(logs)
    expect(v.waarde).toBe(13)
    expect(v.weinig).toBe(false)
    expect(voorspelling(logs, [{ ts: 1, score: 9 }]).waarde).toBe(11)
    expect(voorspelling([log('fi:beg:a', 'invul', 1)]).waarde).toBeNull()
    expect(voorspelling([], [{ ts: 1, score: 12 }]).waarde).toBe(12)
  })
})
