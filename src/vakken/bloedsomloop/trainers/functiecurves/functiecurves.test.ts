import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../basis'
import { testAlleGeneratoren, testGenerator } from '../testhulp'
import { controleerOpgave, type Moeilijkheid } from '../types'
import { BEGRIPPEN } from './data/begrippen'
import { INTERVENTIE, INTERVENTIES } from './data/interventies'
import { AANVAARDE_INSTELLINGEN, GENERATOREN, instelling, maakCoRap, maakSnijpunt, maakVerschuiving, MIN_AFSTAND, pixelAfstand, type FcBeeld } from './generatoren'
import { coHart, NORMAAL, snijpunt, toestandVan, verandering, veneuzeReturn, type Toestand } from './model'

/** Onafhankelijke herberekening: fijn raster in plaats van bisectie. */
function snijpuntRaster(t: Toestand) {
  let best = { rap: 0, co: 0, d: Infinity }
  for (let r = -5; r <= 20; r += 0.0005) {
    const d = Math.abs(coHart(r, t) - veneuzeReturn(r, t))
    if (d < best.d) best = { rap: r, co: coHart(r, t), d }
  }
  return best
}

describe('model', () => {
  it('normaal snijpunt: CO = 5 l/min bij RAP = 2 mmHg (samenvatting: CO ≈ 5 bij RAP ≈ 0–2)', () => {
    const p = snijpunt(NORMAAL)
    expect(p.co).toBeCloseTo(5, 6)
    expect(p.rap).toBeCloseTo(2, 6)
  })
  it('vasculaire curve: VR = 0 bij de MSFP (± 7 mmHg), helling −1/RVR, vlak bij negatieve RAP', () => {
    expect(veneuzeReturn(7, NORMAAL)).toBe(0)
    expect(veneuzeReturn(9, NORMAAL)).toBe(0)
    const t = { msfp: 9, rvr: 1.5 }
    expect((veneuzeReturn(5, t) - veneuzeReturn(3, t)) / 2).toBeCloseTo(-1 / 1.5, 10)
    expect(veneuzeReturn(-1, t)).toBe(veneuzeReturn(-3, t))
    expect(veneuzeReturn(-1, t)).toBeCloseTo(9 / 1.5, 10)
  })
  it('cardiale curve stijgt en vlakt af (Frank-Starling-plateau)', () => {
    const steil = coHart(2, NORMAAL) - coHart(0, NORMAAL)
    const vlak = coHart(12, NORMAAL) - coHart(10, NORMAAL)
    expect(steil).toBeGreaterThan(1)
    expect(vlak).toBeGreaterThan(0)
    expect(vlak).toBeLessThan(0.01)
  })
  it('snijpunt numeriek: CO_hart(RAP) = VR(RAP), ook herberekend met een raster (300 willekeurige toestanden)', () => {
    const rng = mulberry32(42)
    for (let i = 0; i < 300; i++) {
      const t = { c: 0.3 + rng() * 2, msfp: 3 + rng() * 11, rvr: 0.5 + rng() * 1.5 }
      const p = snijpunt(t)
      expect(Math.abs(coHart(p.rap, t) - veneuzeReturn(p.rap, t))).toBeLessThan(1e-8)
      if (i < 40) {
        const q = snijpuntRaster(t)
        expect(Math.abs(q.rap - p.rap)).toBeLessThan(0.01)
        expect(Math.abs(q.co - p.co)).toBeLessThan(0.01)
      }
    }
  })
  it('elke interventie verandert CO en RAP zoals de samenvatting zegt', () => {
    for (const I of INTERVENTIES) {
      if (!I.verwacht) continue
      expect(verandering(NORMAAL, toestandVan(I)), I.id).toEqual(I.verwacht)
    }
  })
  it('HFrEF: acuut lagere CO bij hogere RAP; na maanden iets lagere CO bij veel hogere RAP, CO deels hersteld', () => {
    const n = snijpunt(NORMAAL)
    const acuut = snijpunt(toestandVan(INTERVENTIE['hfref-acuut']))
    const maanden = snijpunt(toestandVan(INTERVENTIE['hfref-maanden']))
    expect(acuut.co).toBeLessThan(n.co)
    expect(acuut.rap).toBeGreaterThan(n.rap)
    expect(maanden.co).toBeGreaterThan(acuut.co)
    expect(maanden.co).toBeLessThan(n.co)
    expect(maanden.rap - n.rap).toBeGreaterThan(4)
  })
  it('inspanning: CO stijgt sterk, RAP ± gelijk (H7 proefexamen)', () => {
    const n = snijpunt(NORMAAL)
    const p = snijpunt(toestandVan(INTERVENTIE.inspanning))
    expect(p.co).toBeGreaterThan(2 * n.co)
    expect(Math.abs(p.rap - n.rap)).toBeLessThan(0.5)
  })
  it('Z2-klassiekers: triatlete = venoconstrictie + positief inotroop; HFrEF met hoger ECV = cardiaal omlaag + vasculair rechts', () => {
    expect(INTERVENTIE['koud-zwemmen']).toMatchObject({ cardiaal: 'hoger', vasculair: 'rechts' })
    expect(INTERVENTIE['hfref-maanden']).toMatchObject({ cardiaal: 'lager', vasculair: 'verRechts' })
    expect(INTERVENTIE.venodilatatie).toMatchObject({ cardiaal: 'normaal', vasculair: 'links' })
  })
})

describe('generatoren', () => {
  testAlleGeneratoren(GENERATOREN, 300)

  it('fc-snijpunt: het juiste punt is het berekende snijpunt, de punten liggen uit elkaar en de controle is gelabeld', () => {
    const gen = GENERATOREN.find((g) => g.naam === 'fc-snijpunt')!
    for (const o of testGenerator(gen, 300)) {
      const b = o.beeld as FcBeeld
      const I = INTERVENTIES.find((i) => o.vraag.startsWith(i.situatie))!
      expect(I, o.vraag).toBeTruthy()
      const p = snijpunt(toestandVan(I))
      if (o.vorm !== 'mc') throw new Error('mc verwacht')
      const label = o.opties[o.juist].tekst.replace('Punt ', '')
      const juist = b.punten.find((x) => x.label === label)!
      expect(Math.abs(juist.rap - p.rap)).toBeLessThan(0.01)
      expect(Math.abs(juist.co - p.co)).toBeLessThan(0.01)
      expect(b.punten.filter((x) => x.controle)).toHaveLength(1)
      expect(b.punten.length).toBe(o.moeilijkheid === 3 ? 5 : 4)
      expect(new Set(b.punten.map((x) => x.label)).size).toBe(b.punten.length)
      for (let i = 0; i < b.punten.length; i++) for (let j = i + 1; j < b.punten.length; j++)
        expect(pixelAfstand(b.punten[i], b.punten[j], b.xMax, b.yMax)).toBeGreaterThanOrEqual(MIN_AFSTAND.label - 0.5)
      // elk gelabeld punt ligt echt op een getekende cardiale én vasculaire curve
      for (const x of b.punten) {
        expect(b.cardiaal.some((c) => Math.abs(coHart(x.rap, { c }) - x.co) < 0.02)).toBe(true)
        expect(b.vasculair.some(([msfp, rvr]) => Math.abs(veneuzeReturn(x.rap, { msfp, rvr }) - x.co) < 0.02)).toBe(true)
      }
      // afleiders: altijd een benoemde fout, nooit dezelfde fouttekst twee keer
      const fouten = o.opties.filter((x) => x.fout).map((x) => x.fout)
      expect(new Set(fouten).size).toBe(fouten.length)
    }
  })

  it('elke interventie lukt vanaf haar niveau in elke generator (300 seeds)', () => {
    for (const I of INTERVENTIES)
      for (const m of [1, 2, 3] as Moeilijkheid[]) {
        if (m < I.niveau) continue
        for (let s = 1; s <= 300; s++) {
          expect(() => maakSnijpunt(mulberry32(s), m, [I.id]), `${I.id} ${m} ${s}`).not.toThrow()
          expect(() => maakVerschuiving(mulberry32(s), m, [I.id]), `${I.id} ${m} ${s}`).not.toThrow()
          if (I.verwacht) expect(() => maakCoRap(mulberry32(s), m, [I.id]), `${I.id} ${m} ${s}`).not.toThrow()
        }
      }
  }, 60_000)

  it('fc-co-rap: het juiste antwoord volgt uit het model', () => {
    const gen = GENERATOREN.find((g) => g.naam === 'fc-co-rap')!
    for (const o of testGenerator(gen, 300)) {
      if (o.vorm !== 'mc') throw new Error('mc verwacht')
      const I = INTERVENTIES.find((i) => o.vraag.startsWith(i.situatie))!
      const van = o.vraag.includes('acute fase') ? toestandVan(INTERVENTIE['hfref-acuut']) : NORMAAL
      const v = verandering(van, toestandVan(I))
      const t = (r: string) => (r === 'gelijk' ? 'blijft ± gelijk' : r)
      expect(o.opties[o.juist].tekst).toBe(`CO ${t(v.co)}, RAP ${t(v.rap)}`)
    }
  })

  it('begrippen: elk begrip heeft minstens drie foute opties met een benoemde fout', () => {
    for (const b of BEGRIPPEN) {
      expect(b.fouten.length).toBeGreaterThanOrEqual(3)
      for (const f of b.fouten) expect(f.fout.length).toBeGreaterThan(10)
    }
  })

  it('?instelling=: elke aanvaarde waarde geeft geldige opgaven', () => {
    for (const w of [...AANVAARDE_INSTELLINGEN, 'onbekend', '']) {
      const ins = instelling(w)
      expect(ins.generatoren.length, w).toBeGreaterThan(0)
      for (const g of ins.generatoren)
        for (let s = 1; s <= 20; s++)
          for (const m of [1, 2, 3] as Moeilijkheid[]) expect(controleerOpgave(g.maak(mulberry32(s), m)), `${w} ${g.naam}`).toEqual([])
    }
    expect(instelling('tekenen').tekenen).toBe(true)
    // hfref: alleen hartfalen-interventies
    const hf = instelling('hfref').generatoren[0]
    for (let s = 1; s <= 50; s++) {
      const o = hf.maak(mulberry32(s), 2)
      expect(['hfref-acuut', 'hfref-maanden', 'myocardinfarct'].some((id) => o.vraag.startsWith(INTERVENTIE[id].situatie))).toBe(true)
    }
  })
})
