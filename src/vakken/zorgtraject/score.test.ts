import { describe, expect, it } from 'vitest'
import { CASUSVRAGEN, HOOFDVRAGEN, type Bouwsteen } from './bank'
import { leegAntwoord, leesGetal, raakt, roosterFractie, scoreCasus, scoreStelling, voorgevinkt } from './score'

describe('score', () => {
  const bs: Bouwsteen[] = [
    { tekst: 'a', gewicht: 2, trefwoorden: [['hypotensie', 'lage bloeddruk'], ['shock']] },
    { tekst: 'b', gewicht: 3, trefwoorden: [['tachycardie']] },
    { tekst: 'c', gewicht: 5, trefwoorden: [['noradrenaline']] },
  ]
  it('rooster: som van de gewichten van wat aangevinkt is, dubbels en ongeldige indices tellen niet', () => {
    expect(roosterFractie(bs, [])).toBe(0)
    expect(roosterFractie(bs, [0, 1, 2])).toBe(1)
    expect(roosterFractie(bs, [2, 2, 9, -1])).toBe(0.5)
  })
  it('trefwoorden: elke groep (EN) moet één van haar woorden (OF) bevatten; accenten en hoofdletters tellen niet', () => {
    expect(raakt('Shock: de patiënt heeft een LAGE bloeddruk', bs[0].trefwoorden)).toBe(true)
    expect(raakt('hypotensie zonder meer', bs[0].trefwoorden)).toBe(false)
    expect(raakt('', bs[0].trefwoorden)).toBe(false)
    expect(voorgevinkt('Tachycardie en noradrénaline', bs)).toEqual([1, 2])
  })
  it('stelling: juist/fout en verbetering', () => {
    expect(scoreStelling(true, { jf: true, verbeteringOk: false })).toBe(1)
    expect(scoreStelling(false, { jf: false, verbeteringOk: true })).toBe(1)
    expect(scoreStelling(false, { jf: false, verbeteringOk: false })).toBe(0.5)
    expect(scoreStelling(false, { jf: true, verbeteringOk: true })).toBe(0)
    expect(scoreStelling(true, { jf: null, verbeteringOk: false })).toBe(0)
  })
  it('getal: komma of punt', () => {
    expect(leesGetal('7,4')).toBe(7.4)
    expect(leesGetal(' 12 ')).toBe(12)
    expect(leesGetal('')).toBeNull()
    expect(leesGetal('abc')).toBeNull()
  })
  it('elke casusvraag: leeg antwoord geeft 0 (behalve rangschik, die al een volgorde toont)', () => {
    for (const v of CASUSVRAGEN) {
      if (v.vorm === 'rangschik') continue
      expect(scoreCasus(v, leegAntwoord(v)), v.id).toBe(0)
    }
  })
  it('classificeer: aanvaardbaar telt als juist', () => {
    const v = CASUSVRAGEN.find((x) => x.vorm === 'classificeer' && (x.aanvaardbaar ?? []).length > 0)
    if (!v || v.vorm !== 'classificeer') return
    expect(scoreCasus(v, { vorm: 'classificeer', keuze: v.aanvaardbaar![0] })).toBe(1)
  })
  it('elke hoofdvraag: rooster telt op tot 10', () => {
    for (const h of HOOFDVRAGEN) expect(h.bouwstenen.reduce((s, b) => s + b.gewicht, 0), h.id).toBeCloseTo(10, 6)
  })
})

describe('voorvinken is niet te streng', () => {
  it('koppeltekens, subscripts, aaneengeschreven woorden en meervoud', () => {
    expect(raakt('PaO2/FiO2 onder 300', [['pao₂/fio₂']])).toBe(true)
    expect(raakt('tidalvolume 6 ml/kg', [['tidal volume']])).toBe(true)
    expect(raakt('alveolocapillair membraan', [['alveolo-capillair']])).toBe(true)
    expect(raakt('atelectase', [['atelectasen']])).toBe(true)
    expect(raakt('plateaudruk < 30', [['shock']])).toBe(false)
  })
})
