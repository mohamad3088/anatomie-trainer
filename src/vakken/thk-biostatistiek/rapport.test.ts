import { describe, expect, it } from 'vitest'
import type { LogRec } from '../../lib/db'
import { BEKENDE_PAREN, leesPerHoofdstuk, perBlok, perVaardigheid, telbaar, vergeetConcepten, verwarringsparen, voorspel, type KaartInfo } from './rapport'
import type { Blok } from './types'

const KAART: Record<string, KaartInfo> = {
  'tbs:v:a': { blok: 'molenberghs', vaardigheid: 'herkennen', concepten: ['mcnemar'], sectie: 'tbs7-x', telMee: true, verwar: 'chi2-onafhankelijkheid' },
  'tbs:v:b': { blok: 'verbakel', vaardigheid: 'begrijpen', concepten: ['sensitiviteit'], sectie: 'tbs12-x', telMee: true, verwar: 'ppv' },
  'tbs:gen:toets-h0': { blok: 'molenberghs', vaardigheid: 'herkennen', concepten: ['mcnemar', 'chi2-onafhankelijkheid'], sectie: 'tbs7-y', telMee: true },
  'tbs:ex:onzeker': { blok: 'molenberghs', vaardigheid: 'begrijpen', concepten: ['mcnemar'], sectie: 'tbs7-x', telMee: false, verwar: 'chi2-onafhankelijkheid' },
  'tbs:v:tc': { blok: 'werkzitting', vaardigheid: 'aflezen', concepten: ['spss-chi2'], sectie: 'tbs13-x', telMee: false },
  'tbs:v:vd': { blok: 'vandamme', vaardigheid: 'rekenen', concepten: ['impactfactor'], sectie: 'tbs3-x', telMee: true },
  'tbs:v:vb': { blok: 'verbeke', vaardigheid: 'begrijpen', concepten: ['blindering'], sectie: 'tbs4-x', telMee: true },
  'tbs:v:ws': { blok: 'werkzitting', vaardigheid: 'aflezen', concepten: ['levene'], sectie: 'tbs13-y', telMee: true },
}
const info = (id: string) => KAART[id]
let ts = 0
const log = (kaartId: string, juist: boolean, gegeven?: string): LogRec => ({ kaartId, ts: ++ts, rating: juist ? 3 : 1, punten: juist ? 1 : 0, ms: 0, hoofdstuk: 'TBS7', soort: '', type: 'thkbs', prof: '', bron: 'oefenen', gegeven })
const reeks = (id: string, juist: number, fout: number) => [...Array.from({ length: juist }, () => log(id, true)), ...Array.from({ length: fout }, () => log(id, false))]

describe('rapport biostatistiek tandheelkunde', () => {
  it('onzekere en te controleren vragen tellen nergens mee', () => {
    const logs = [...reeks('tbs:ex:onzeker', 0, 5), ...reeks('tbs:v:tc', 0, 5), log('bs:andervak', false), log('tbs:onbekend', false)]
    expect(telbaar(logs, info)).toEqual([])
    expect(perBlok(logs, info).molenberghs.n).toBe(0)
    expect(verwarringsparen(logs, info, () => true).every((p) => p.n === 0)).toBe(true)
    expect(vergeetConcepten(logs, info)).toEqual([])
    expect(voorspel(logs, info).n).toBe(0)
  })

  it('per blok en per vaardigheid: % juist, aantal en trend', () => {
    const logs = [...reeks('tbs:v:a', 2, 13), ...reeks('tbs:v:a', 15, 0)]
    const b = perBlok(logs, info).molenberghs
    expect(b).toMatchObject({ n: 30, juist: 17, pct: 57 })
    expect(b.trend).toBe(87) // 15/15 tegenover 2/15
    expect(perVaardigheid(logs, info).herkennen.n).toBe(30)
    expect(perBlok(logs, info).verbakel).toMatchObject({ n: 0, pct: null, trend: null })
  })

  it('voorspelling: gewogen naar 18/9/7/6 met giscorrectie; zonder gegevens 50 % en breed', () => {
    const leeg = voorspel([], info)
    // p = 0,5 overal: 0,5 − 0,5/3 = 1/3 punt per vraag → 40/3 punten → 6,7/20
    expect(leeg.op20).toBeCloseTo(6.7, 1)
    expect(leeg.weinig).toBe(true)
    expect(leeg.hoog - leeg.laag).toBeGreaterThan(8)

    // theorie perfect, de rest niets juist: theorie weegt 18/40
    const theorie = reeks('tbs:v:a', 60, 0)
    const v = voorspel(theorie, info)
    const t = v.blokken.find((b) => b.id === 'theorie')!
    expect(t).toMatchObject({ vragen: 18, n: 60 })
    expect(t.kans).toBeCloseTo(61 / 62, 3)
    const verwacht = 18 * (61 / 62 - (1 / 62) / 3) + 22 * (1 / 3)
    expect(v.op20).toBeCloseTo(Math.round((20 * verwacht / 40) * 10) / 10, 5)

    // dezelfde kwaliteit in het kleine tandheelkundige blok weegt minder dan in theorie
    const tand = voorspel([...reeks('tbs:v:vd', 30, 0), ...reeks('tbs:v:vb', 30, 0)], info)
    expect(tand.op20).toBeLessThan(v.op20)

    // veel goede gegevens in alle blokken: smal en hoog
    const alles = voorspel(['tbs:v:a', 'tbs:v:b', 'tbs:v:ws', 'tbs:v:vd'].flatMap((id) => reeks(id, 54, 6)), info)
    expect(alles.weinig).toBe(false)
    expect(alles.op20).toBeGreaterThan(15)
    expect(alles.hoog - alles.laag).toBeLessThan(leeg.hoog - leeg.laag)
  })

  it('verwarringsparen uit lab:<gekozen>@<juist> en uit het verwar-veld', () => {
    const logs = [
      log('tbs:gen:toets-h0', false, 'lab:chi2@mcnemar'),
      log('tbs:gen:toets-h0', false, 'lab:mcnemar@chi2fisher'),
      log('tbs:gen:toets-h0', true, 'lab:mcnemar@mcnemar'),
      log('tbs:v:b', false, 'lab:een-tekst@andere-tekst'),
      log('tbs:v:a', false, 'lab:x@y'),
    ]
    const tags = new Set(['mcnemar', 'chi2-onafhankelijkheid', 'sensitiviteit', 'ppv'])
    const p = verwarringsparen(logs, info, (t) => tags.has(t))
    const mc = p.find((x) => [x.a, x.b].includes('mcnemar') && [x.a, x.b].includes('chi2-onafhankelijkheid'))!
    expect(mc.n).toBe(3) // 2 via de sleutels, 1 via verwar van tbs:v:a
    expect(mc.bekend).toBe(true)
    expect(p.find((x) => x.a === 'ppv' && x.b === 'sensitiviteit')!.n).toBe(1)
    // de bekende valkuilen staan er altijd bij
    for (const [a, b] of BEKENDE_PAREN) expect(p.some((x) => [x.a, x.b].sort().join() === [a, b].sort().join()), `${a}-${b}`).toBe(true)
    expect(p[0]).toBe(mc)
  })

  it('dit vergeet je steeds: minstens twee keer fout', () => {
    const logs = [log('tbs:v:a', false), log('tbs:v:a', true), log('tbs:v:a', false), log('tbs:v:b', false), log('tbs:v:b', true)]
    const v = vergeetConcepten(logs, info)
    expect(v.map((x) => x.sleutel)).toEqual(['mcnemar'])
    expect(v[0]).toMatchObject({ fout: 2, n: 3, laatsteFout: true, sectie: 'tbs7-x' })
  })

  it('leesvoortgang per hoofdstuk', () => {
    const r = leesPerHoofdstuk([{ id: 'TBS1', titel: 'x', secties: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] }], { a: { gelezen: 1 }, b: { begrepen: 2 } })
    expect(r[0]).toMatchObject({ secties: 3, gelezen: 2, begrepen: 1 })
  })

  it('kent alle blokken', () => {
    const blokken: Blok[] = ['vandamme', 'verbeke', 'molenberghs', 'verbakel', 'werkzitting']
    expect(Object.keys(perBlok([], info)).sort()).toEqual([...blokken].sort())
  })
})
