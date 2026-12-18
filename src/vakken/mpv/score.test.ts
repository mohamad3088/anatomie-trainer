import { describe, expect, it } from 'vitest'
import { leesLabels, roosterFractie, scoreOpgave, scoreRangschik, telWoorden, verwarLabel, voorgevinkt } from './score'
import type { Opgave } from './types'

const basis: Opgave = { kaart: 'mp:v:x', hoofdstuk: 2, kop: 'k', vaardigheid: 'communicatie', tags: [], vorm: 'een', casus: '', vraag: '?', opties: ['zorgethiek', 'deontologie', 'c', 'd', 'e', 'f'], juist: [1], waarom: ['', '', '', '', '', ''], uitleg: '', bron: '' }

describe('score MPV (geen giscorrectie)', () => {
  it('een: juist 1, fout of leeg 0', () => {
    expect(scoreOpgave(basis, { vorm: 'een', keuze: 1 })).toBe(1)
    expect(scoreOpgave(basis, { vorm: 'een', keuze: 0 })).toBe(0)
    expect(scoreOpgave(basis, { vorm: 'een', keuze: null })).toBe(0)
  })
  it('kies k: elke juiste keuze 1/k, hoogstens k keuzes tellen', () => {
    const o = { ...basis, vorm: 'kies' as const, juist: [0, 2, 4] }
    expect(scoreOpgave(o, { vorm: 'kies', keuzes: [0, 2, 4] })).toBe(1)
    expect(scoreOpgave(o, { vorm: 'kies', keuzes: [0, 1, 4] })).toBeCloseTo(2 / 3)
    expect(scoreOpgave(o, { vorm: 'kies', keuzes: [1, 3, 5, 0] })).toBe(0)
    expect(scoreOpgave(o, { vorm: 'kies', keuzes: [] })).toBe(0)
  })
  it('rangschik: deelpunten naar afstand', () => {
    expect(scoreRangschik([0, 1, 2, 3], [0, 1, 2, 3])).toBe(1)
    expect(scoreRangschik([0, 1, 2, 3], [3, 2, 1, 0])).toBe(0)
    // twee buren verwisseld: som 2 op max 8
    expect(scoreRangschik([0, 1, 2, 3], [1, 0, 2, 3])).toBeCloseTo(0.75)
    expect(scoreRangschik([0, 1, 2, 3, 4], [4, 3, 2, 1, 0])).toBe(0)
    const o = { ...basis, vorm: 'rangschik' as const, juist: [], volgorde: [2, 0, 1, 3, 4, 5] }
    expect(scoreOpgave(o, { vorm: 'rangschik', volgorde: [2, 0, 1, 3, 4, 5] })).toBe(1)
    expect(scoreOpgave(o, { vorm: 'rangschik', volgorde: [0, 2, 1, 3, 4, 5] })).toBeGreaterThan(0.8)
  })
  it('sorteer: fractie juist geplaatst; leeg telt niet', () => {
    const o = { ...basis, vorm: 'sorteer' as const, juist: [], opties: ['a', 'b', 'c', 'd'], waarom: ['', '', '', ''], bakken: ['S', 'O'], bakVan: [0, 1, 0, 1] }
    expect(scoreOpgave(o, { vorm: 'sorteer', bakken: [0, 1, 0, 1] })).toBe(1)
    expect(scoreOpgave(o, { vorm: 'sorteer', bakken: [0, 0, null, 1] })).toBe(0.5)
    expect(verwarLabel(o, { vorm: 'sorteer', bakken: [1, 1, 0, 1] })).toBe('lab:O@S')
  })
  it('verwarringen: label alleen bij korte opties', () => {
    const l = verwarLabel(basis, { vorm: 'een', keuze: 0 })
    expect(l).toBe('lab:zorgethiek@deontologie')
    expect(leesLabels(l)).toEqual([{ gekozen: 'zorgethiek', juist: 'deontologie' }])
    expect(verwarLabel({ ...basis, opties: ['x'.repeat(80), ...basis.opties.slice(1)] }, { vorm: 'een', keuze: 0 })).toBeUndefined()
  })
  it('rooster en woorden', () => {
    const bs = [{ gewicht: 2, trefwoorden: [['ventil']] }, { gewicht: 3, trefwoorden: [['emotie', 'boos'], ['benoem']] }]
    expect(voorgevinkt('Ik laat haar eerst ventileren en benoem dat ze boos is.', bs)).toEqual([])
    const lang = 'Ik laat haar eerst rustig ventileren over wat er gebeurd is. Daarna benoem ik dat ze boos is, en ik vraag wat ze nu het meest nodig heeft van ons team.'
    expect(voorgevinkt(lang, bs)).toEqual([0, 1])
    expect(voorgevinkt('Ik laat haar eerst ventileren en benoem dat ze boos is.', bs, 8)).toEqual([0, 1])
    expect(roosterFractie(bs, [1])).toBe(0.6)
    expect(roosterFractie(bs, [1, 1, 7])).toBe(0.6)
    expect(telWoorden('  een  twee\ndrie ')).toBe(3)
  })
  it('een lijst losse trefwoorden wordt niet voorgevinkt', () => {
    const graten = ['kop', 'mens', 'methode', 'organisatie', 'materiaal', 'omgeving', 'verbeter', 'betrokken', 'vertrouwen', 'discussie'].map((w) => ({ gewicht: 1, trefwoorden: [[w]] }))
    const lijst = 'kop probleem, betrokken, vertrouwen, beurt, discussie, mens, methode, organisatie, materiaal, verbeter, patient'
    expect(voorgevinkt(lijst, graten)).toEqual([])
    const langeLijst = `${lijst}, ${lijst}, ${lijst}`
    expect(roosterFractie(graten, voorgevinkt(langeLijst, graten))).toBe(0)
    expect(roosterFractie(graten, voorgevinkt(langeLijst.replace(/,/g, ''), graten))).toBe(0)
    const zin = 'Bij de mens ging het mis omdat de verpleegkundige alleen was. De methode van het ontslaggesprek was niet duidelijk en de organisatie van de afdeling liet dat toe.'
    expect(voorgevinkt(zin, graten)).toEqual([1, 2, 3])
  })
})
