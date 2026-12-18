// Essaytrainer: bankregels voor de essays en de pure logica van essay.ts.
import { describe, expect, it } from 'vitest'
import { ESSAYS, ESSAY_BY_ID } from './bank'
import { essayFractie, essayPunten, isVoorbeeldExamen, skeletFeedback, skeletOpties, volgordeFeedback, volzinCheck, voorvink, zinnenVan } from './essay'
import { ITEMS, SPEC_BY_ID, essayKaart } from './kaarten'

describe('essays in de bank', () => {
  it('83 essays, elk met een kaart en een oefenitem', () => {
    expect(ESSAYS).toHaveLength(83)
    for (const e of ESSAYS) {
      expect(SPEC_BY_ID.get(essayKaart(e.id))?.kaart).toBe('ess')
      expect(ITEMS.some((it) => it.kaartId === essayKaart(e.id) && it.vorm === 'essay')).toBe(true)
    }
  })
  it('gewichten tellen op tot de punten (2 of 3)', () => {
    for (const e of ESSAYS) {
      expect([2, 3], e.id).toContain(e.punten)
      expect(e.bouwstenen.reduce((s, b) => s + b.gewicht, 0), e.id).toBeCloseTo(e.punten, 6)
    }
  })
  it('≥ 3 bouwstenen, ≥ 3 afleiders, eerst kader, unieke id\'s, logische volgorde van de rollen', () => {
    const orde = { kader: 0, kern: 1, besluit: 2 }
    for (const e of ESSAYS) {
      expect(e.bouwstenen.length, e.id).toBeGreaterThanOrEqual(3)
      expect(e.afleiders.length, e.id).toBeGreaterThanOrEqual(3)
      expect(e.bouwstenen[0].rol, e.id).toBe('kader')
      expect(new Set(e.bouwstenen.map((b) => b.id)).size, e.id).toBe(e.bouwstenen.length)
      const r = e.bouwstenen.map((b) => orde[b.rol])
      expect(r, e.id).toEqual([...r].sort((a, b) => a - b))
    }
  })
  it('voorbeeldexamen A7/A8/A9 met 3/3/2 punten', () => {
    const vb = ESSAYS.filter(isVoorbeeldExamen)
    expect(vb.map((e) => [e.z2, e.punten]).sort()).toEqual([['A7', 3], ['A8', 3], ['A9', 2]])
  })
  it('het modelantwoord vinkt bij de meeste essays ≥ 80 % van de punten voor', () => {
    const slecht = ESSAYS.map((e) => ({ id: e.id, f: essayFractie(e, voorvink(e.model, e.bouwstenen)) })).filter((x) => x.f < 0.8)
    if (slecht.length) console.log(`Essays waar het modelantwoord < 80 % voorvinkt (${slecht.length}):`, slecht.map((x) => `${x.id} ${Math.round(x.f * 100)}%`).join(', '))
    expect(slecht.length).toBeLessThanOrEqual(Math.floor(ESSAYS.length * 0.2))
  })
})

describe('roosterscore en voorvinken', () => {
  const e = ESSAY_BY_ID.get('fi5-es01')!
  it('punten = fractie × punten', () => {
    expect(essayPunten(e, [])).toBe(0)
    expect(essayPunten(e, e.bouwstenen.map((_, i) => i))).toBe(e.punten)
    expect(essayPunten(e, [0, 0, 1])).toBeCloseTo(1.5)
  })
  it('accent- en hoofdletterongevoelig, EN van OF-groepen', () => {
    const i = e.bouwstenen.findIndex((b) => b.id === 'p2')
    expect(voorvink('Het criterium is TEGENINTUÏTIEF.', e.bouwstenen)).toContain(i)
    const p3 = e.bouwstenen.findIndex((b) => b.id === 'p3')
    expect(voorvink('Het strookt niet met de praktijk.', e.bouwstenen)).not.toContain(p3)
    expect(voorvink('Het strookt niet met de praktijk: men zoekt bevestiging.', e.bouwstenen)).toContain(p3)
    expect(voorvink('', e.bouwstenen)).toEqual([])
  })
})

describe('skelet en opbouw', () => {
  const e = ESSAY_BY_ID.get('fi5-es01')!
  it('skelet: gemist en onterecht', () => {
    const opties = skeletOpties(e)
    expect(opties.filter((o) => o.hoort)).toHaveLength(e.bouwstenen.length)
    expect(opties.filter((o) => !o.hoort).every((o) => o.waarom)).toBe(true)
    const alles = skeletFeedback(opties, new Set(opties.filter((o) => o.hoort).map((o) => o.sleutel)))
    expect(alles.juist).toBe(true)
    const f = skeletFeedback(opties, new Set(['b:kader', 'a:0']))
    expect(f.gemist).toBe(e.bouwstenen.length - 1)
    expect(f.onterecht).toBe(1)
    expect(f.per.get('a:0')).toBe('onterecht')
    expect(f.per.get('a:1')).toBe('terecht-weg')
  })
  it('opbouw: juist, zelfde rol en fout', () => {
    const ids = e.bouwstenen.map((b) => b.id)
    expect(volgordeFeedback(e, ids).every((x) => x === 'juist')).toBe(true)
    const kernWissel = [ids[0], ids[2], ids[1], ...ids.slice(3)]
    expect(volgordeFeedback(e, kernWissel).slice(0, 3)).toEqual(['juist', 'rol', 'rol'])
    const kaderAchteraan = [...ids.slice(1), ids[0]]
    expect(volgordeFeedback(e, kaderAchteraan)[0]).toBe('fout')
    expect(volgordeFeedback(e, kaderAchteraan)[ids.length - 1]).toBe('fout')
  })
})

describe('volzin-check', () => {
  const goed = 'Popper stelt dat een theorie wetenschappelijk is als ze weerlegd kan worden. Dat heet falsifieerbaarheid. Een eerste probleem is dat het criterium te streng is, bv. door ad-hochypothesen. Een tweede probleem is dat het tegenintuïtief is voor astrologie. Een derde probleem is dat het niet strookt met de praktijk van wetenschappers. Zo blijft het criterium omstreden.'
  it('vijf tot tien volzinnen: geen meldingen', () => {
    expect(zinnenVan(goed)).toHaveLength(6)
    expect(volzinCheck(goed)).toEqual([])
    expect(volzinCheck('')).toEqual([])
  })
  it('bullets en nummering', () => {
    const m = volzinCheck('- te streng want ad-hochypothesen worden gebruikt\n- tegenintuïtief voor de astrologie en biomedische wetenschap\n• niet zoals de praktijk van de wetenschappers\n1. dit is een vierde punt over Popper\n2) en dit is een vijfde punt over Popper')
    expect(m.find((x) => x.soort === 'bullets')?.tekst).toMatch(/5 regels/)
  })
  it('telegramstijl en te kort', () => {
    const m = volzinCheck('Falsificatie. Te streng. Tegenintuïtief. Praktijk.')
    expect(m.map((x) => x.soort)).toEqual(['telegram', 'kort'])
    expect(m.every((x) => x.ernst === 'waarschuwing')).toBe(true)
  })
  it('meer dan tien zinnen is een zachte melding', () => {
    const lang = Array.from({ length: 12 }, (_, i) => `Dit is volzin nummer ${i + 1} van het antwoord.`).join(' ')
    expect(volzinCheck(lang)).toEqual([expect.objectContaining({ soort: 'lang', ernst: 'zacht' })])
  })
  it('afkortingen en initialen splitsen geen zin', () => {
    expect(zinnenVan('Volgens K. Popper is dat o.a. zo, bv. bij Freud. Dat is een tweede zin.')).toHaveLength(2)
  })
})
