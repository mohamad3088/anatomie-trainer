import { describe, expect, it } from 'vitest'
import type { LogRec } from '../../lib/db'
import type { SpijsSpec } from './kaarten'
import { docentVaardigheid, klassiekersOpen, pct, perHoofdstuk, vergeetlijst, verwarringen } from './rapport'

const spec = (id: string, o: Partial<SpijsSpec>): SpijsSpec => ({ id, type: 'spijs' as SpijsSpec['type'], hoofdstuk: 'SP18', prof: '', soort: 'overig' as SpijsSpec['soort'], fsrs: false, herkomst: 'oud', nr: 18, sectie: '', docent: 'Laleman', vaardigheid: 'getal', concept: 'saag', fiche: '', klassieker: true, beeld: false, betwist: false, teControleren: false, ...o })
const specs = new Map([
  ['sp:ex:a', spec('sp:ex:a', {})],
  ['sp:ex:b', spec('sp:ex:b', { betwist: true })],
  ['sp:gen:x', spec('sp:gen:x', { docent: 'Konijn', vaardigheid: 'beeld', hoofdstuk: 'SP24', nr: 24, concept: 'hcc' })],
])
const log = (kaartId: string, punten: number, ts: number, gegeven?: string): LogRec => ({ kaartId, ts, rating: punten ? 3 : 1, punten, ms: 0, hoofdstuk: specs.get(kaartId)?.hoofdstuk ?? 'SP1', soort: 'overig', type: 'spijs', prof: '', bron: 'oefenen', gegeven })
const logs = [log('sp:ex:a', 1, 1), log('sp:ex:a', 0, 2), log('sp:ex:b', 0, 3), log('sp:gen:x', 0, 4, 'lab:fnh@hcc'), log('sp:gen:x', 0, 5, 'lab:fnh@hcc'), log('sp:gen:x', 1, 6, 'lab:hcc@hcc'), log('anders', 0, 7)]
const s = (id: string) => specs.get(id)

describe('rapport', () => {
  it('docent × vaardigheid zonder betwiste vragen', () => {
    const d = docentVaardigheid(logs, s)
    expect(d.cel('Laleman', 'getal')).toEqual({ n: 2, punten: 1 })
    expect(pct(d.cel('Konijn', 'beeld'))).toBe(33)
    expect(d.docenten).toEqual(['Konijn', 'Laleman'])
  })
  it('heatmap per hoofdstuk', () => {
    const h = perHoofdstuk(logs, s)
    expect(h.get('SP18')).toEqual({ n: 2, punten: 1 })
    expect(h.get('SP24')!.n).toBe(3)
  })
  it('verwarringsmatrix uit lab:-logs', () => {
    expect(verwarringen(logs)).toEqual([{ gekozen: 'fnh', juist: 'hcc', n: 2 }])
  })
  it('klassiekers: laatste antwoord fout of nooit geoefend', () => {
    const k = klassiekersOpen(new Map([['saag', 5], ['ander', 3]]), (c) => [...specs.values()].filter((x) => x.concept === c), logs)
    expect(k).toEqual([{ concept: 'saag', zittingen: 5, status: 'fout' }, { concept: 'ander', zittingen: 3, status: 'nooit' }])
  })
  it('vergeetlijst: achterstallige concepten eerst', () => {
    const nu = Date.UTC(2027, 0, 10)
    const v = vergeetlijst([{ id: 'sp:concept:a', due: Date.UTC(2027, 0, 9) }, { id: 'sp:concept:b', due: Date.UTC(2027, 0, 1) }, { id: 'sp:concept:c', due: Date.UTC(2027, 0, 20) }, { id: 'ad:x', due: 0 }], nu)
    expect(v.map((x) => x.concept)).toEqual(['b', 'a'])
  })
})
