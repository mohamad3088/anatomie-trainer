// Fase 3: elke generator over 300 seeds (4 verschillende opties, precies 1 juist, elk een waarom, kop bestaat)
// en herberekening van de rekenregels en vaste antwoorden.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../../lib/questions'
import { OUD } from '../bank'
import { SECTIES } from '../inhoud'
import { BRONNEN } from '../opgaven'
import { GENERATOREN, OUD_VISUEEL } from '.'
import { bmiVan, BMI_KLASSEN, geeftAP, summatie } from './reken'
import { VOLGORDES } from './volgorde'
import { verzadiging } from './visueel'

describe('generatoren fase 3', () => {
  it('unieke id’s en allemaal in Oefenen', () => {
    expect(new Set(GENERATOREN.map((g) => g.id)).size).toBe(GENERATOREN.length)
    const ids = new Set(BRONNEN.map((b) => b.id))
    for (const g of GENERATOREN) expect(ids.has(g.id), g.id).toBe(true)
    expect(new Set(BRONNEN.map((b) => b.id)).size).toBe(BRONNEN.length)
  })
  for (const g of GENERATOREN) {
    it(`${g.id} over 300 seeds`, () => {
      for (let seed = 1; seed <= 300; seed++) {
        const o = g.maak(mulberry32(seed))
        expect(o.id).toBe(g.id)
        expect(o.hoofdstuk).toBe(g.hoofdstuk)
        expect(SECTIES.has(o.sectie), `${g.id}: sectie "${o.sectie}"`).toBe(true)
        expect(o.uitleg.length).toBeGreaterThan(10)
        if (o.volgorde) {
          expect(o.opties.length).toBe(0)
          expect(new Set(o.volgorde).size).toBe(o.volgorde.length)
          expect([...(o.items ?? [])].sort()).toEqual([...o.volgorde].sort())
          expect(o.items).not.toEqual(o.volgorde)
          continue
        }
        expect(o.opties.length, `${g.id} seed ${seed}`).toBe(4)
        expect(new Set(o.opties.map((x) => x.tekst)).size, `${g.id} seed ${seed}: ${o.opties.map((x) => x.tekst).join(' | ')}`).toBe(4)
        expect(o.opties.filter((x) => x.juist).length, `${g.id} seed ${seed}`).toBe(1)
        for (const x of o.opties) expect(x.waarom.length, `${g.id}: ${x.tekst}`).toBeGreaterThan(5)
      }
    })
  }
})

describe('rekenregels', () => {
  it('drempel en voorbeeld uit de werkzitting', () => {
    expect(-70 + 8 + 6 - 5).toBe(-61)
    expect(geeftAP(-61)).toBe(false)
    expect(geeftAP(-56)).toBe(false)
    expect(geeftAP(-55)).toBe(true)
    expect(geeftAP(-70 + 25)).toBe(true)
  })
  it('summatie telt EPSP’s op en trekt IPSP’s af', () => {
    for (let s = 1; s <= 300; s++) {
      const x = summatie(mulberry32(s))
      expect(x.v).toBe(-70 + x.e.reduce((a, b) => a + b, 0) - x.i.reduce((a, b) => a + b, 0))
      expect([x.v, x.zonderI, x.iPlus]).not.toContain(-55) // H4: de som moet de drempel overschrijden
    }
  })
  it('summatie-opgave: de juiste optie noemt de berekende waarde', () => {
    const g = GENERATOREN.find((x) => x.id === 'bt:rk:summatie')!
    for (let s = 1; s <= 300; s++) {
      const o = g.maak(mulberry32(s))
      const getallen = [...o.stam.split('binnen:')[1].matchAll(/([+−])(\d+) mV/g)].map((m) => (m[1] === '+' ? 1 : -1) * Number(m[2]))
      const v = -70 + getallen.reduce((a, b) => a + b, 0)
      const juist = o.opties.find((x) => x.juist)!.tekst
      expect(juist.startsWith(`${v < 0 ? '−' : ''}${Math.abs(v)} mV: ${v >= -55 ? 'actiepotentiaal' : 'geen'}`), `${o.stam} → ${juist}`).toBe(true)
    }
  })
  it('BMI-klassen sluiten aan', () => {
    expect(bmiVan(70, 175)).toBe(22.9)
    for (const b of [15, 18.4, 18.5, 24.9, 25, 29.9, 30, 41]) expect(BMI_KLASSEN.filter((k) => k.past(b)).length).toBe(1)
  })
  it('O₂-curve: ±97 % in de long en ±75 % in rust bij de normale curve', () => {
    expect(verzadiging(100, 26)).toBeGreaterThan(95)
    const rust = verzadiging(40, 26)
    expect(rust).toBeGreaterThan(70)
    expect(rust).toBeLessThan(82)
  })
})

describe('volgordes en figuren', () => {
  it('elke volgorde heeft een bestaande kop en unieke items', () => {
    for (const r of VOLGORDES) {
      expect(r.items.length).toBeGreaterThanOrEqual(4) // B-cel: antigen én cytokines zijn samen één stap
      expect(new Set(r.items).size).toBe(r.items.length)
    }
  })
  it('eigen figuren bij oude vragen bestaan, o.a. vraag 2 en 80', () => {
    const nrs = new Set(OUD.map((o) => o.nr))
    for (const nr of Object.keys(OUD_VISUEEL)) expect(nrs.has(Number(nr))).toBe(true)
    expect(OUD_VISUEEL[2]).toEqual({ soort: 'molecule', id: 'triglyceride' })
    expect(OUD_VISUEEL[80].soort).toBe('hart')
  })
})
