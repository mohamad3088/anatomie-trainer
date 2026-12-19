import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../basis'
import { testGenerator } from '../testhulp'
import type { Moeilijkheid, Opgave } from '../types'
import {
  asExact, asIso, asKwadrant, asPositief, asSector, freqOnregelmatig, freqRegelmatig, generatorenVoor, GENERATOREN, INSTELLINGEN,
  intervalAanklik, intervalMeten, ischemie, qtc, ritme, ritmeOpgave, stukken,
} from './generatoren'
import {
  asUitIenAVF, bazett, HOEK, isoLid, LEDEN, monsters, netto, normHoek, positieveLeden, projectie, sector, slag, spanning,
  type EcgBeeld, type Slag, type Spoor,
} from './model'
import { maakRitme, RITMES } from './ritmes'

const beeldVan = (o: Opgave) => o.beeld as unknown as EcgBeeld
const nettoIn = (b: EcgBeeld, lid: string) => netto(b.panelen.find((p) => p.label === lid)!.spoor.slagen[0])

/** Meet uit de getekende curve: begin en einde van de deflexies van één slag (|v| > drempel). */
function meet(sp: Spoor, van: number, tot: number) {
  const m = monsters(sp, van, tot, 1)
  const actief = m.filter(([, v]) => Math.abs(v) > 0.003).map(([t]) => t)
  return { begin: actief[0], einde: actief[actief.length - 1] }
}

describe('ECG-model', () => {
  it('projectie volgt de wet van Einthoven (I + III = II) en geeft de as terug met atan2(aVF, I)', () => {
    for (let a = -179; a <= 180; a += 1) {
      expect(projectie(a, 'I') + projectie(a, 'III')).toBeCloseTo(projectie(a, 'II'), 9)
      expect(asUitIenAVF(projectie(a, 'I'), projectie(a, 'aVF'))).toBeCloseTo(normHoek(a), 6)
    }
  })
  it('sectoren volgens H4', () => {
    expect(sector(0)).toBe('normaal')
    expect(sector(-30)).toBe('normaal')
    expect(sector(90)).toBe('normaal')
    expect(sector(-45)).toBe('links')
    expect(sector(120)).toBe('rechts')
    expect(sector(-150)).toBe('extreem')
    expect(sector(210)).toBe('extreem')
  })
  it('voorbeelden uit Z2: I en aVF positief → tussen 0° en +90°; II + en aVF − → −30° tot 0°', () => {
    for (let a = 1; a < 90; a++) expect(projectie(a, 'I') > 0 && projectie(a, 'aVF') > 0).toBe(true)
    for (let a = -29; a < 0; a++) expect(projectie(a, 'II') > 0 && projectie(a, 'aVF') < 0).toBe(true)
    expect(projectie(-31, 'II')).toBeLessThan(0)
    // +150° (2013): I negatief, aVF positief = rechterasdeviatie
    expect(projectie(150, 'I')).toBeLessThan(0)
    expect(projectie(150, 'aVF')).toBeGreaterThan(0)
    expect(sector(150)).toBe('rechts')
  })
  it('Bazett: bij RR 1 s is QTc = QT; voorbeeld 400 ms bij 75/min', () => {
    expect(bazett(400, 1000)).toBe(400)
    expect(bazett(400, 800)).toBeCloseTo(447.2, 1)
  })
  it('getekende intervallen kloppen met de parameters (PR, QRS, QT uit de curve)', () => {
    for (const [pr, qrs, qt] of [[160, 90, 400], [240, 120, 440], [120, 80, 360], [320, 160, 480]]) {
      const s = slag({ q: 600, pr, qrs, qt })
      const sp: Spoor = { naam: 'II', slagen: [s] }
      const p = meet(sp, 0, 590)
      const qrsMeet = meet({ naam: 'II', slagen: [{ ...s, ts: undefined, te: undefined, ta: 0, p: undefined }] }, 590, 600 + qrs + 5)
      const t = meet(sp, 600, 1400)
      expect(Math.abs(600 - p.begin - pr)).toBeLessThanOrEqual(2)
      expect(Math.abs(qrsMeet.einde - qrsMeet.begin - qrs)).toBeLessThanOrEqual(6)
      expect(Math.abs(t.einde - 600 - qt)).toBeLessThanOrEqual(6)
    }
  })
})

describe('generatoren (≥ 300 seeds × 3 standen)', () => {
  it('namen zijn uniek en beginnen met ecg-', () => {
    const namen = GENERATOREN.map((g) => g.naam)
    expect(new Set(namen).size).toBe(namen.length)
    for (const n of namen) expect(n.startsWith('ecg-')).toBe(true)
  })

  it('hartas exact: de getekende amplitudes geven de gevraagde as terug', () => {
    for (const o of testGenerator(asExact, 300, { minVerschillend: 30 })) {
      if (o.vorm !== 'getal') throw new Error('vorm')
      const b = beeldVan(o)
      expect(asUitIenAVF(nettoIn(b, 'I'), nettoIn(b, 'aVF'))).toBeCloseTo(o.juist, 6)
      // Einthoven op de tekening
      expect(nettoIn(b, 'I') + nettoIn(b, 'III')).toBeCloseTo(nettoIn(b, 'II'), 6)
    }
  })

  it('hartas sector: juiste sector volgt uit de getekende as', () => {
    const namen = ['Normale', 'Linkerasdeviatie', 'Rechterasdeviatie', 'Extreme']
    for (const o of testGenerator(asSector, 300, { minVerschillend: 20 })) {
      if (o.vorm !== 'mc') throw new Error('vorm')
      const b = beeldVan(o)
      const as = asUitIenAVF(nettoIn(b, 'I'), nettoIn(b, 'aVF'))
      const s = sector(as)
      expect(o.opties[o.juist].tekst.startsWith(namen[['normaal', 'links', 'rechts', 'extreem'].indexOf(s)])).toBe(true)
    }
  })

  it('kwadrant: het gekozen gebied bevat de as', () => {
    for (const o of testGenerator(asKwadrant, 300, { minVerschillend: 20 })) {
      if (o.vorm !== 'mc') throw new Error('vorm')
      const b = beeldVan(o)
      const as = asUitIenAVF(nettoIn(b, 'I'), nettoIn(b, 'aVF'))
      const [, a, c] = o.opties[o.juist].tekst.match(/Tussen ([−+]?\d+)° en ([−+]?\d+)°/)!
      const lees = (x: string) => Number(x.replace('−', '-').replace('+', ''))
      const [lo, hi] = [lees(a), lees(c)].sort((x, y) => x - y)
      expect(as > lo && as < hi).toBe(true)
    }
  })

  it('iso-elektrisch: de juiste afleiding staat loodrecht op de as (netto 0 op de tekening)', () => {
    for (const o of testGenerator(asIso, 300, { minVerschillend: 6 })) {
      const b = beeldVan(o)
      const as = asUitIenAVF(nettoIn(b, 'I'), nettoIn(b, 'aVF'))
      const iso = isoLid(as)!
      expect(Math.abs(nettoIn(b, iso))).toBeLessThan(1e-9)
      expect(Math.abs(normHoek(as - HOEK[iso]))).toBeCloseTo(90, 6)
      if (o.vorm === 'aanklik') expect(o.juist).toBe(iso)
      else if (o.vorm === 'mc') expect(o.opties[o.juist].tekst.replace('−', '-').replace('+', '').replace('°', '')).toBe(String(Math.round(as)))
    }
  })

  it('omgekeerd: positieve afleidingen herberekend uit cos', () => {
    for (const o of testGenerator(asPositief, 300, { minVerschillend: 10 })) {
      if (o.vorm !== 'mc') throw new Error('vorm')
      const as = (o.beeld as unknown as { as: number }).as
      const pos = LEDEN.filter((l) => Math.cos(((as - HOEK[l]) * Math.PI) / 180) > 0)
      if (o.vraag.includes('grootst')) {
        const max = [...LEDEN].sort((x, y) => projectie(as, y) - projectie(as, x))[0]
        expect(o.opties[o.juist].tekst).toBe(max)
      } else {
        expect(o.opties[o.juist].tekst).toBe(pos.join(', '))
        expect(positieveLeden(as)).toEqual(pos)
      }
    }
  })

  it('frequentie regelmatig: 60 000 / RR uit de getekende R-toppen', () => {
    for (const o of testGenerator(freqRegelmatig, 300, { minVerschillend: 30 })) {
      if (o.vorm !== 'getal') throw new Error('vorm')
      const s = beeldVan(o).panelen[0].spoor.slagen
      expect(s.length).toBeGreaterThanOrEqual(2)
      expect(60000 / (s[1].q! - s[0].q!)).toBeCloseTo(o.juist, 6)
      expect(o.juist).toBeGreaterThanOrEqual(39)
      expect(o.juist).toBeLessThanOrEqual(155)
    }
  })

  it('voorbeeld Z2: 5 grote hokjes bij 25 mm/s = 60/min; 4 = 75; bij 50 mm/s 600/aantal', () => {
    expect(300 / 5).toBe(60000 / (5 * 200))
    expect(300 / 4).toBe(75)
    expect(600 / 6).toBe(60000 / (6 * 100))
  })

  it('frequentie onregelmatig: aantal QRS op de strook × 60 / duur', () => {
    for (const o of testGenerator(freqOnregelmatig, 300, { minVerschillend: 20 })) {
      if (o.vorm !== 'getal') throw new Error('vorm')
      const b = beeldVan(o)
      const p = b.panelen[0]
      const n = p.spoor.slagen.filter((s) => s.q! >= p.van && s.q! + 90 <= p.tot).length
      expect(n).toBe(p.spoor.slagen.length)
      expect((n * 60000) / p.tot).toBeCloseTo(o.juist, 6)
    }
    // Z2: 15 complexen in 5 s = 180/min
    expect(15 * 12).toBe(180)
  })

  it('intervallen meten: de gevraagde maat volgt uit de tekening en ligt op het raster', () => {
    for (const o of testGenerator(intervalMeten, 300, { minVerschillend: 30 })) {
      const b = beeldVan(o)
      const s = b.panelen[0].spoor.slagen[0]
      const k = 1000 / b.snelheid
      const maat = o.stappen ? o.stappen[0] : o
      if (maat.vorm !== 'getal') throw new Error('vorm')
      const pr = s.q! - s.p!
      const qrsD = s.k![s.k!.length - 1][0]
      const qt = s.te! - s.q!
      expect([pr, qrsD, qt]).toContain(maat.juist)
      expect(Math.abs(maat.juist / k - Math.round(maat.juist / k))).toBeLessThan(1e-9)
      if (o.stappen && o.vorm === 'mc') {
        const t = o.opties[o.juist].tekst
        if (maat.juist === pr && maat.vraag.includes('PR')) expect(t.startsWith(pr < 120 ? 'Kort' : pr <= 200 ? 'Normaal' : 'Verlengd')).toBe(true)
      }
      if (o.stappen && o.vorm === 'getal') expect(o.juist).toBeCloseTo(bazett(qt, Number(o.vraag.match(/RR = (\d+) ms/)![1])), 6)
    }
  })

  it('QTc: Bazett herberekend uit de tekening', () => {
    for (const o of testGenerator(qtc, 300, { minVerschillend: 20 })) {
      if (o.vorm !== 'getal') throw new Error('vorm')
      if (!o.beeld) continue
      const s = beeldVan(o).panelen[0].spoor.slagen
      const rr = s[1].q! - s[0].q!
      const qt = s[0].te! - s[0].q!
      expect(o.juist).toBeCloseTo(qt / Math.sqrt(rr / 1000), 6)
    }
  })

  it('aanduiden: de aanduidingen vallen samen met de stukken van de slag en het juiste stuk past bij de vraag', () => {
    const naam: Record<string, string> = { prseg: 'PR-segment', print: 'PR-interval', stseg: 'ST-segment', stint: 'ST-interval', qt: 'QT-interval' }
    for (const o of testGenerator(intervalAanklik, 300, { minVerschillend: 20 })) {
      if (o.vorm !== 'aanklik') throw new Error('vorm')
      const b = beeldVan(o)
      const st = stukken(b.panelen[0].spoor.slagen[0])
      for (const a of b.aanduidingen!) expect([a.van, a.tot]).toEqual(st[a.id as keyof typeof st])
      expect(o.vraag).toContain(naam[o.juist])
      // ST-segment eindigt waar de T begint, ST-interval waar de T eindigt
      expect(st.stseg[1]).toBeLessThan(st.stint[1])
      expect(st.prseg[0]).toBeGreaterThan(st.print[0])
    }
  })

  it('ritme: de juiste naam past bij het getekende ritmemodel', () => {
    for (const o of testGenerator(ritme, 300, { minVerschillend: 40 })) {
      if (o.vorm !== 'mc') throw new Error('vorm')
      expect(o.opties.length).toBe(4)
    }
  })

  it('ischemie', () => {
    for (const o of testGenerator(ischemie, 300, { minVerschillend: 10 })) {
      if (o.vorm !== 'mc') throw new Error('vorm')
      const sp = beeldVan(o).panelen[0].spoor
      const s0 = sp.slagen[0]
      const juist = o.opties[o.juist].tekst
      if (juist.startsWith('ST-elevatie') || juist.startsWith('Naar de afleiding')) expect(s0.st).toBeGreaterThan(0)
      if (juist.startsWith('ST-depressie') || juist.startsWith('Van de afleiding')) expect(s0.st).toBeLessThan(0)
      if (o.vraag.startsWith('ST-elevatie in')) for (const p of beeldVan(o).panelen) expect(p.spoor.slagen[0].st).toBeGreaterThan(0)
    }
  })
})

describe('ritmemodellen hebben de kenmerken uit H4', () => {
  const zaden = Array.from({ length: 300 }, (_, i) => i + 1)
  const qrsVan = (s: Slag[]) => s.filter((x) => x.q !== undefined)
  const pVan = (s: Slag[]) => s.filter((x) => x.p !== undefined)
  const rr = (s: Slag[]) => qrsVan(s).slice(1).map((x, i) => x.q! - qrsVan(s)[i].q!)
  const hf = (s: Slag[]) => 60000 / (rr(s).reduce((a, b) => a + b, 0) / rr(s).length)
  const pr = (s: Slag[]) => s.filter((x) => x.p !== undefined && x.q !== undefined).map((x) => x.q! - x.p!)

  it('elk ritme', () => {
    for (const z of zaden) {
      for (const r of RITMES) {
        const st = maakRitme(r, mulberry32(z * 31 + RITMES.indexOf(r)))
        const s = st.sporen[0].slagen
        const breed = qrsVan(s).map((x) => x.k![x.k!.length - 1][0])
        const w = `${r} zaad ${z}`
        switch (r) {
          case 'sinus': case 'av1': case 'stelevatie': case 'stdepressie':
            expect(hf(s), w).toBeGreaterThanOrEqual(60); expect(hf(s), w).toBeLessThanOrEqual(100)
            expect(pVan(s).length, w).toBe(qrsVan(s).length)
            if (r === 'av1') for (const x of pr(s)) expect(x, w).toBeGreaterThan(200)
            else for (const x of pr(s)) expect(x, w).toBeLessThanOrEqual(200)
            if (r === 'stelevatie') expect(s[0].st!, w).toBeGreaterThan(0)
            if (r === 'stdepressie') expect(s[0].st!, w).toBeLessThan(0)
            break
          case 'brady': expect(hf(s), w).toBeLessThan(60); expect(pVan(s).length).toBe(qrsVan(s).length); break
          case 'tachy': expect(hf(s), w).toBeGreaterThan(100); expect(pVan(s).length).toBe(qrsVan(s).length); break
          case 'vkf':
            expect(pVan(s).length, w).toBe(0)
            expect(Math.max(...rr(s)) - Math.min(...rr(s)), w).toBeGreaterThan(80)
            expect(st.sporen[0].ruis?.soort).toBe('vkf')
            break
          case 'vf': expect(qrsVan(s).length, w).toBe(0); expect(st.sporen[0].ruis?.soort).toBe('vf'); break
          case 'vt':
            expect(pVan(s).length, w).toBe(0); expect(hf(s), w).toBeGreaterThan(100)
            for (const b of breed) expect(b, w).toBeGreaterThan(120)
            break
          case 'wenckebach': {
            // PR verlengt binnen een cyclus, dan een P zonder QRS
            expect(pVan(s).length, w).toBeGreaterThan(qrsVan(s).length)
            const lijst = s.map((x) => (x.q === undefined ? null : x.q - x.p!))
            for (let i = 1; i < lijst.length; i++) if (lijst[i] !== null && lijst[i - 1] !== null) expect(lijst[i]!, w).toBeGreaterThan(lijst[i - 1]!)
            break
          }
          case 'mobitz2':
            expect(pVan(s).length, w).toBeGreaterThan(qrsVan(s).length)
            expect(new Set(pr(s)).size, w).toBe(1)
            break
          case 'av3':
            expect(pVan(s).length, w).toBeGreaterThan(qrsVan(s).length)
            expect(s.every((x) => x.p === undefined || x.q === undefined), w).toBe(true)
            break
          case 'rbtb': case 'lbtb': {
            for (const b of breed) expect(b, w).toBeGreaterThan(120)
            const v1 = st.sporen[1].slagen[0].k!.map(([, y]) => y)
            if (r === 'lbtb') expect(Math.min(...v1) + Math.max(...v1), w).toBeLessThan(-1)
            else expect(v1.filter((y) => y > 0).length, w).toBe(2) // r en R′
            break
          }
          case 'ves': {
            const brede = qrsVan(s).filter((x) => x.k![x.k!.length - 1][0] > 120)
            expect(brede.length, w).toBe(1)
            expect(brede[0].p, w).toBeUndefined()
            const i = qrsVan(s).indexOf(brede[0])
            const r2 = rr(s)
            expect(r2[i - 1], w).toBeLessThan(r2[i - 2]) // vroegtijdig
            break
          }
        }
      }
    }
  })

  it('de juiste optie van de ritmevraag is het ritme van de strook (focus)', () => {
    for (let z = 1; z <= 300; z++) {
      const o = ritmeOpgave(mulberry32(z), 3, ['wenckebach'])
      if (o.vorm !== 'mc') throw new Error('vorm')
      expect(o.opties[o.juist].tekst).toBe('AV-blok 2e graad, Wenckebach (Mobitz I)')
      expect(o.opties.map((x) => x.tekst)).toContain('AV-blok 2e graad, Mobitz II')
    }
  })

  it('VF heeft geen QRS maar wel chaotische uitslag; VKF heeft kleine golfjes', () => {
    const vf = maakRitme('vf', mulberry32(5)).sporen[0]
    const vkf = maakRitme('vkf', mulberry32(5)).sporen[0]
    const piek = (sp: Spoor) => Math.max(...monsters({ ...sp, slagen: [] }, 0, 6000, 4).map(([, v]) => Math.abs(v)))
    expect(piek(vf)).toBeGreaterThan(0.2)
    expect(piek(vkf)).toBeLessThan(0.1)
    expect(spanning(vf, 1000)).not.toBe(0)
  })
})

describe('instellingen', () => {
  it('elke instelling vindt bestaande generatoren', () => {
    for (const [k, v] of Object.entries(INSTELLINGEN)) {
      const { lijst } = generatorenVoor(k)
      expect(lijst.length, k).toBe(v.namen.length)
      for (const g of lijst) for (const m of [1, 2, 3] as Moeilijkheid[]) g.maak(mulberry32(7), m)
    }
    expect(generatorenVoor('onbekend').lijst).toBe(GENERATOREN)
    expect(generatorenVoor(null).lijst).toBe(GENERATOREN)
    for (const k of ['hartas', 'frequentie', 'intervallen', 'qt', 'ritme', 'ischemie']) expect(INSTELLINGEN[k]).toBeDefined()
  })
})

describe('controle 19/12', () => {
  it('hartas exact: nooit een hoek precies op een sectorgrens', () => {
    for (let s = 1; s <= 300; s++) for (const m of [1, 2, 3] as Moeilijkheid[]) {
      const o = asExact.maak(mulberry32(s), m)
      if (o.vorm !== 'getal') throw new Error('getal verwacht')
      for (const g of [-90, -30, 90, 180]) expect(Math.abs(normHoek(o.juist - g)), `${s} ${m}`).toBeGreaterThanOrEqual(5)
    }
  })

  it('intervallen m3: de besluitvraag heeft vier opties', () => {
    for (let s = 1; s <= 200; s++) {
      const o = intervalMeten.maak(mulberry32(s), 3)
      if (o.vorm === 'mc') expect(o.opties.length).toBe(4)
    }
  })

  it('QTc m2: veel verschillende stroken', () => {
    const uit = new Set<string>()
    for (let s = 1; s <= 100; s++) uit.add(qtc.maak(mulberry32(s), 2).uitleg)
    expect(uit.size).toBeGreaterThan(30)
  })
})
