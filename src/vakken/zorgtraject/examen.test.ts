import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { CASUSVRAAG_BY_ID, HOOFDVRAAG_BY_ID, ITEM_BY_ID } from './bank'
import { fractie, scoreExamen, stelSamen, type Bronnen, type ExamAntwoord, type ExamVraag, type Preset } from './examen'
import type { CasusVraag } from './schema'
import type { CasusAntwoord } from './score'

const B: Bronnen = { item: (id) => ITEM_BY_ID.get(id), hoofdvraag: (id) => HOOFDVRAAG_BY_ID.get(id), casusvraag: (id) => CASUSVRAAG_BY_ID.get(id) }

function perfectCasus(v: CasusVraag): CasusAntwoord {
  switch (v.vorm) {
    case 'mkv':
    case 'classificeer':
      return { vorm: v.vorm, keuze: v.juist }
    case 'medicatiebeleid':
      return { vorm: 'medicatiebeleid', beleid: v.middelen.map((m) => m.beleid as never) }
    case 'rangschik':
      return { vorm: 'rangschik', volgorde: [...v.items] }
    case 'sorteer':
      return { vorm: 'sorteer', bakken: v.items.map((x) => x.bak) }
    case 'bloedgas':
      return { vorm: 'bloedgas', keuzes: v.stappen.map((s) => s.juist) }
    case 'kortopen':
      return { vorm: 'kortopen', tekst: 'x', aan: v.bouwstenen.map((_, i) => i) }
    case 'getal':
      return { vorm: 'getal', waarde: String(v.antwoord).replace('.', ',') }
  }
}
function perfect(v: ExamVraag): ExamAntwoord {
  if (v.soort === 'mkv') return { soort: 'mkv', keuze: (ITEM_BY_ID.get(v.id) as { juist: number }).juist }
  if (v.soort === 'stelling') return { soort: 'stelling', jf: (ITEM_BY_ID.get(v.id) as { juist: boolean }).juist, verbetering: 'x', verbeteringOk: true }
  if (v.soort === 'kortopen') return { soort: 'open', tekst: 'x', aan: (ITEM_BY_ID.get(v.id) as { bouwstenen: unknown[] }).bouwstenen.map((_, i) => i) }
  if (v.soort === 'hoofdvraag') return { soort: 'open', tekst: 'x', aan: HOOFDVRAAG_BY_ID.get(v.id)!.bouwstenen.map((_, i) => i) }
  return { soort: 'casus', a: perfectCasus(CASUSVRAAG_BY_ID.get(v.id)!) }
}
function leeg(v: ExamVraag): ExamAntwoord {
  if (v.soort === 'mkv') return { soort: 'mkv', keuze: null }
  if (v.soort === 'stelling') return { soort: 'stelling', jf: null, verbetering: '', verbeteringOk: false }
  if (v.soort === 'casus') {
    const cv = CASUSVRAAG_BY_ID.get(v.id)!
    const a: CasusAntwoord = cv.vorm === 'rangschik' ? { vorm: 'rangschik', volgorde: [] } : cv.vorm === 'medicatiebeleid' ? { vorm: 'medicatiebeleid', beleid: cv.middelen.map(() => null) } : cv.vorm === 'sorteer' ? { vorm: 'sorteer', bakken: [] } : cv.vorm === 'bloedgas' ? { vorm: 'bloedgas', keuzes: [] } : cv.vorm === 'kortopen' ? { vorm: 'kortopen', tekst: '', aan: [] } : cv.vorm === 'getal' ? { vorm: 'getal', waarde: '' } : { vorm: cv.vorm, keuze: null }
    return { soort: 'casus', a }
  }
  return { soort: 'open', tekst: '', aan: [] }
}

describe('examensimulatie', () => {
  for (let seed = 1; seed <= 40; seed++) {
    it(`juni 2026 (seed ${seed}): HK 30 · ANE 30 · IZ 30 · SEM 10, alles juist = 100, leeg = 0`, () => {
      const vragen = stelSamen('juni2026', mulberry32(seed))
      const max = scoreExamen(vragen, vragen.map(perfect), B)
      expect(max.max).toBeCloseTo(100, 6)
      expect(max.score).toBeCloseTo(100, 6)
      expect(max.perOnderdeel.HK.max).toBeCloseTo(30, 6)
      expect(max.perOnderdeel.ANE.max).toBeCloseTo(30, 6)
      expect(max.perOnderdeel.IZ.max).toBeCloseTo(30, 6)
      expect(max.perOnderdeel.SEM.max).toBeCloseTo(10, 6)
      expect(vragen.filter((v) => v.soort === 'hoofdvraag')).toHaveLength(3)
      expect(new Set(vragen.filter((v) => v.soort === 'casus').map((v) => (v as { casus: string }).casus)).size).toBe(1)
      expect(scoreExamen(vragen, vragen.map(leeg), B).score).toBe(0)
      expect(scoreExamen(vragen, [], B).score).toBe(0)
      // elke vraag bestaat in de bank
      for (const v of vragen) expect(v.soort === 'hoofdvraag' ? HOOFDVRAAG_BY_ID.has(v.id) : v.soort === 'casus' ? CASUSVRAAG_BY_ID.has(v.id) : ITEM_BY_ID.has(v.id)).toBe(true)
    })
  }
  for (const p of ['oud', 'mkv', 'casus'] as Preset[]) {
    it(`${p}: alles juist = max, leeg = 0`, () => {
      for (let seed = 1; seed <= 15; seed++) {
        const vragen = stelSamen(p, mulberry32(seed))
        expect(vragen.length).toBeGreaterThan(0)
        const u = scoreExamen(vragen, vragen.map(perfect), B)
        expect(u.score).toBeCloseTo(u.max, 6)
        expect(u.procent).toBe(100)
        expect(scoreExamen(vragen, vragen.map(leeg), B).score).toBe(0)
        if (p === 'oud') {
          expect(u.max).toBeCloseTo(100, 6)
          expect(u.perOnderdeel.ANE.max).toBe(30)
          expect(u.perOnderdeel.HK.max).toBe(30)
          expect(u.perOnderdeel.IZ.max).toBe(30)
          expect(u.perOnderdeel.SEM.max).toBe(10)
        }
        if (p === 'mkv') expect(u.max).toBe(40)
      }
    })
  }
  it('fout antwoord = 0 punten (geen giscorrectie, geen strafpunten)', () => {
    const vragen = stelSamen('mkv', mulberry32(3))
    const fout = vragen.map((v): ExamAntwoord => ({ soort: 'mkv', keuze: ((ITEM_BY_ID.get(v.id) as { juist: number }).juist + 1) % 4 }))
    expect(scoreExamen(vragen, fout, B).score).toBe(0)
  })
  it('stelling: fout herkend zonder juiste verbetering = halve punten', () => {
    const v = stelSamen('oud', mulberry32(5)).find((x) => x.soort === 'stelling' && !(ITEM_BY_ID.get(x.id) as { juist: boolean }).juist)
    if (!v) return
    expect(fractie(v, { soort: 'stelling', jf: false, verbetering: '', verbeteringOk: false }, B)).toBe(0.5)
    expect(fractie(v, { soort: 'stelling', jf: true, verbetering: '', verbeteringOk: false }, B)).toBe(0)
  })
})
