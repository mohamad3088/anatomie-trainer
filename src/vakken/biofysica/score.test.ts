import { describe, expect, it } from 'vitest'
import { ratingVan, scoreBouw, scoreJf, scoreMk, scoreRang } from './score'
import type { Blokken, JfVraag, MkVraag, RangVraag } from './types'

const meta = { id: 'x', hoofdstuk: 'H2', sectie: 's', vaardigheid: 'concept', vraagsoort: 1, bron: 'b', concept: 'c' } as const
const mk: MkVraag = {
  ...meta, vorm: 'mk', vraag: 'v',
  opties: [{ id: 'a', tekst: 'A', juist: true, waarom: '' }, { id: 'b', tekst: 'B', juist: false, waarom: '', fout: 'half-vergeten-mgh' }, { id: 'c', tekst: 'C', juist: false, waarom: '' }],
  redeneringen: [{ tekst: 'r1', soort: 'sluitend', waarom: '' }, { tekst: 'r2', soort: 'onvolledig', waarom: '' }, { tekst: 'r3', soort: 'denkfout', waarom: '', fout: 'katrol-vergeten' }],
}

describe('score zoals op het examen', () => {
  it('meerkeuze: helft antwoord, helft redenering, geen giscorrectie', () => {
    expect(scoreMk(mk, 'a', 0)).toMatchObject({ punten: 1, max: 1, juist: true })
    expect(scoreMk(mk, 'a', 1).punten).toBeCloseTo(0.75)
    expect(scoreMk(mk, 'a', 2).punten).toBeCloseTo(0.5)
    // fout antwoord met goede redenering: deelpunten
    expect(scoreMk(mk, 'c', 0).punten).toBeCloseTo(0.5)
    // leeg = 0, nooit negatief
    expect(scoreMk(mk, null, null).punten).toBe(0)
    expect(scoreMk(mk, 'b', 2).fouten).toEqual(expect.arrayContaining(['half-vergeten-mgh', 'katrol-vergeten']))
  })
  it('zonder redeneringen telt alleen het antwoord', () => {
    const z = { ...mk, redeneringen: undefined }
    expect(scoreMk(z, 'a', null).punten).toBe(1)
    expect(scoreMk(z, 'b', null).punten).toBe(0)
  })
  it('juist/fout: fractie juist', () => {
    const jf = { ...meta, vorm: 'jf', vraag: '', wet: { id: 'w', naam: 'w', latex: '', voorwaarden: [], valkuilen: [] }, stellingen: [true, false, true, false].map((j, i) => ({ id: String(i), tekst: '', juist: j, waarom: '' })) } as JfVraag
    expect(scoreJf(jf, [true, false, true, false]).punten).toBe(1)
    expect(scoreJf(jf, [true, true, null, false]).punten).toBeCloseTo(0.5)
  })
  it('rangschikken: juiste volgorde is juist, gelijk telt', () => {
    const rv = { ...meta, vorm: 'rang', vraag: '', aflopend: true, uitleg: '', grootheid: 'v', items: [{ id: 'a', label: 'a', waarde: 3 }, { id: 'b', label: 'b', waarde: 2 }, { id: 'c', label: 'c', waarde: 2 }] } as RangVraag
    expect(scoreRang(rv, ['a', 'b', 'c'], new Set(['c'])).juist).toBe(true)
    expect(scoreRang(rv, ['a', 'b', 'c'], new Set()).juist).toBe(false)
    expect(scoreRang(rv, ['c', 'b', 'a'], new Set()).juist).toBe(false)
    expect(scoreRang(rv, ['c', 'b', 'a'], new Set()).punten).toBeLessThan(1)
  })
  it('bouw je redenering: precies wet, toepassing, conclusie', () => {
    const b: Blokken = { wet: 'W', toepassing: 'T', conclusie: 'C', afleiders: ['X'] }
    expect(scoreBouw(b, ['W', 'T', 'C']).juist).toBe(true)
    expect(scoreBouw(b, ['T', 'W', 'C']).juist).toBe(false)
    expect(scoreBouw(b, ['W', 'X', 'C']).juist).toBe(false)
  })
  it('rating uit de punten', () => {
    expect(ratingVan({ punten: 1, max: 1 })).toBe(3)
    expect(ratingVan({ punten: 0.5, max: 1 })).toBe(2)
    expect(ratingVan({ punten: 0.2, max: 1 })).toBe(1)
  })
})
