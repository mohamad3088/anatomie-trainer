// Proefexamen van Filosofie (examen.ts): verdeling, voorbeeldexamen en puntentelling.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { BEGRIP_BY_ID, ESSAY_BY_ID, EXAMEN, STELLING_BY_ID, examenItem } from './bank'
import { ITEM_BY_SLEUTEL } from './kaarten'
import { HOOFDSTUKKEN_EXAMEN, WETENSCHAP, ZORG, essayPunten, leegStelling, puntEssay, puntInvul, puntStelling, score, stelSamen, zittingExamen } from './examen'

const teControleren = (sleutel: string, essayId?: string) => {
  if (essayId) return ESSAY_BY_ID.get(essayId)!.teControleren
  const [k] = sleutel.split('|')
  const [, soort, id] = k.split(':')
  return soort === 'beg' ? BEGRIP_BY_ID.get(id)!.teControleren : STELLING_BY_ID.get(id)!.teControleren
}

describe('samenstelling', () => {
  it('300 seeds: 6/3/6, op 20, essays wetenschap + zorg, geen teControleren, spreiding zoals het voorbeeldexamen', () => {
    let soortenDrie = 0
    for (let seed = 1; seed <= 300; seed++) {
      const s = stelSamen(mulberry32(seed))
      expect(s.tekort).toEqual([])
      const deel = (d: string) => s.vragen.filter((v) => v.deel === d)
      expect(deel('invul')).toHaveLength(6)
      expect(deel('essay')).toHaveLength(3)
      expect(deel('stelling')).toHaveLength(6)
      expect(s.vragen.map((v) => v.deel)).toEqual([...Array(6).fill('invul'), ...Array(3).fill('essay'), ...Array(6).fill('stelling')])
      expect(s.vragen.reduce((t, v) => t + v.punten, 0)).toBe(20)
      expect(deel('essay').map((v) => v.punten).sort()).toEqual([2, 3, 3])
      const eh = deel('essay').map((v) => v.hoofdstuk)
      expect(eh.some((h) => WETENSCHAP.has(h))).toBe(true)
      expect(eh.some((h) => ZORG.has(h))).toBe(true)
      expect(new Set(eh).size).toBe(3)
      if (new Set(deel('essay').map((v) => ESSAY_BY_ID.get(v.essayId!)!.soort)).size === 3) soortenDrie++
      for (const v of s.vragen) expect(teControleren(v.sleutel, v.essayId)).toBe(false)
      for (const v of [...deel('invul'), ...deel('stelling')]) {
        expect(eh).not.toContain(v.hoofdstuk)
        expect(ITEM_BY_SLEUTEL.has(v.sleutel)).toBe(true)
      }
      // alle 11 hoofdstukken, nooit twee van hetzelfde type in een hoofdstuk, hoogstens 2 korte vragen
      expect(new Set(s.vragen.map((v) => v.hoofdstuk)).size).toBe(11)
      for (const d of ['invul', 'stelling']) expect(new Set(deel(d).map((v) => v.hoofdstuk)).size).toBe(6)
      const juist = deel('stelling').filter((v) => STELLING_BY_ID.get(v.sleutel.split('|')[0].slice('fi:stel:'.length))!.juist).length
      expect(juist).toBe(3)
    }
    expect(soortenDrie).toBeGreaterThan(200)
  })
  it('per hoofdstuk: alleen gekozen hoofdstukken, toch 6/3/6', () => {
    for (let seed = 1; seed <= 50; seed++) {
      for (const hs of [['FI5'], ['FI7', 'FI8'], ['FI1', 'FI2', 'FI3', 'FI4']]) {
        const s = stelSamen(mulberry32(seed), hs)
        expect(s.variant).toBe('hoofdstuk')
        expect(s.tekort).toEqual([])
        expect(s.vragen).toHaveLength(15)
        for (const v of s.vragen) expect(hs).toContain(v.hoofdstuk)
        expect(s.vragen.reduce((t, v) => t + v.punten, 0)).toBe(20)
      }
    }
  })
  it('essaypunten: 2 voor de inzichtsvraag', () => {
    expect(essayPunten([{ soort: 'overzicht', punten: 3 }, { soort: 'inzicht', punten: 3 }, { soort: 'dicht', punten: 3 }])).toEqual([3, 2, 3])
    expect(essayPunten([{ soort: 'overzicht', punten: 3 }, { soort: 'dicht', punten: 2 }, { soort: 'dicht', punten: 3 }])).toEqual([3, 2, 3])
    expect(HOOFDSTUKKEN_EXAMEN).toHaveLength(11)
  })
})

describe('voorbeeldexamen vb2026', () => {
  it('volledig, in de volgorde A1–A15, met de punten van de prof', () => {
    const s = zittingExamen('vb2026')
    expect(s.tekort).toEqual([])
    expect(s.vragen.map((v) => v.ex!.nr)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1))
    expect(s.vragen.map((v) => v.deel)).toEqual([...Array(6).fill('invul'), ...Array(3).fill('essay'), ...Array(6).fill('stelling')])
    expect(s.vragen.map((v) => v.punten)).toEqual([1, 1, 1, 1, 1, 1, 3, 3, 2, 1, 1, 1, 1, 1, 1])
    expect(s.vragen.slice(6, 9).map((v) => ESSAY_BY_ID.get(v.essayId!)!.z2)).toEqual(['A7', 'A8', 'A9'])
    for (const v of s.vragen.filter((x) => x.deel !== 'essay')) {
      expect(v.kaartId).toBe(`fi:ex:vb2026-${v.ex!.nr}`)
      expect(ITEM_BY_SLEUTEL.has(v.sleutel)).toBe(true)
    }
    for (const v of EXAMEN.vragen.filter((x) => x.zitting === 'vb2026' && x.vorm === 'stelling')) expect(examenItem(v)?.vorm).toBe('stelling')
    expect(score(s.vragen, s.vragen.map((v) => v.punten)).op20).toBe(20)
  })
})

describe('puntentelling', () => {
  it('invul streng: spelfout = 0, variant = 1', () => {
    const a = { begrip: 'metafysica', varianten: ['ontologie'] }
    expect(puntInvul('Metafysica', a)).toBe(1)
    expect(puntInvul('ontologie', a)).toBe(1)
    expect(puntInvul('metafysika', a)).toBe(0)
    expect(puntInvul('', a)).toBe(0)
  })
  it('stelling: punt alleen met beide stappen juist', () => {
    const a = leegStelling()
    expect(puntStelling(true, a)).toBe(0)
    expect(puntStelling(true, { ...a, oordeel: true })).toBe(0)
    expect(puntStelling(true, { ...a, oordeel: true, optie: 'r', optieJuist: true })).toBe(1)
    expect(puntStelling(true, { ...a, oordeel: false, optie: 'r', optieJuist: true })).toBe(0)
    expect(puntStelling(false, { ...a, oordeel: false, woord: 'x', woordRaak: false, optie: 'c', optieJuist: true })).toBe(0)
    expect(puntStelling(false, { ...a, oordeel: false, woord: 'x', woordRaak: true, optie: 'c', optieJuist: false })).toBe(0)
    expect(puntStelling(false, { ...a, oordeel: false, woord: 'x', woordRaak: true, optie: 'c', optieJuist: true })).toBe(1)
  })
  it('essay: rooster × punten, afgerond op 0,05; totaal op 20', () => {
    expect(puntEssay(0.5, 3)).toBe(1.5)
    expect(puntEssay(2 / 3, 2)).toBe(1.35)
    expect(puntEssay(1.2, 3)).toBe(3)
    const s = zittingExamen('vb2026')
    const punten = s.vragen.map((v) => (v.deel === 'essay' ? puntEssay(0.5, v.punten) : v.deel === 'invul' ? 1 : 0))
    const r = score(s.vragen, punten)
    expect(r.max).toBe(20)
    expect(r.op20).toBe(10)
    expect(r.perDeel.invul).toEqual({ punten: 6, max: 6 })
    expect(r.perDeel.essay).toEqual({ punten: 4, max: 8 })
    expect(r.perDeel.stelling).toEqual({ punten: 0, max: 6 })
  })
})
