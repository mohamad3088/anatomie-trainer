// Shockprofielen: het juiste type volgt uit de overzichtstabel van H12.
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../../lib/questions'
import { MENG, SHOCK, SHOCK_OORZAKEN, TABEL, maakProfielVoor, passendeTypes } from './shock'

describe('zorgtraject: shockprofielen', () => {
  it('de tabel: distributief is de omgekeerde, cardiogeen en obstructief stuwen', () => {
    expect(TABEL.distributief.acra).toBe('warm')
    expect(TABEL.distributief.svo2).toBe('nl-hoog')
    expect((Object.keys(TABEL) as (keyof typeof TABEL)[]).filter((t) => TABEL[t].cvd === 'hoog').sort()).toEqual(['cardiogeen', 'obstructief'])
    expect(passendeTypes({ co: 'laag', cvd: 'hoog', hf: 'hoog', svo2: 'laag', acra: 'koud', refill: 'vertraagd' }).sort()).toEqual(['cardiogeen', 'obstructief'])
    expect(passendeTypes({ co: 'laag', cvd: 'hoog', hf: 'laag', svo2: 'laag', acra: 'koud', refill: 'vertraagd' })).toEqual(['cardiogeen'])
  })
  for (const o of SHOCK_OORZAKEN)
    it(`${o.id}: profiel, type en waarden`, () => {
      for (let seed = 1; seed <= 100; seed++) {
        const p = maakProfielVoor(o.id, mulberry32(seed))
        const j = p.stappen[0].opties.find((x) => x.juist)!.tekst
        const passend = passendeTypes({ ...TABEL[o.type], hf: o.hf as 'laag' | 'normaal' | 'hoog' })
        expect(passend).toContain(o.type)
        if (passend.length > 1) expect(j).toContain('Cardiogeen of obstructief')
        else expect(j.toLowerCase()).toBe(o.type)
        const w = Object.fromEntries(p.waarden!.map((x) => [x.naam, x.waarde]))
        const [s] = w['Bloeddruk'].split('/').map(Number)
        expect(s).toBeLessThan(90) // systolisch < 90: shock
        const hf = Number(w['Hartfrequentie'])
        if (o.hf === 'laag') expect(hf).toBeLessThan(60)
        else if (o.hf === 'normaal') expect(hf).toBeLessThan(100)
        else expect(hf).toBeGreaterThan(100)
        const svo2 = Number(w['SvO₂'])
        if (o.type === 'distributief') expect(svo2).toBeGreaterThanOrEqual(70)
        else expect(svo2).toBeLessThan(70)
        expect(w['Acra']).toBe(o.type === 'distributief' ? 'warm' : 'koud')
      }
    })
  it('mengvormen: septische shock heeft geen obstructieve component', () => {
    expect(MENG.find((m) => m.situatie === 'Septische shock')!.delen.obstructief).toBeUndefined()
    const g = SHOCK.find((x) => x.id === 'zt:gen:mengvorm')!
    for (let seed = 1; seed <= 200; seed++) {
      const o = g.maak(mulberry32(seed))
      if (o.data.situatie === 'Septische shock') expect(o.stappen.at(-1)!.opties.find((x) => x.juist)!.tekst).toBe('Obstructief')
      if (o.data.situatie === 'Addison-crisis') expect(o.stappen.at(-1)!.opties.find((x) => x.juist)!.tekst).toBe('Obstructief en cardiogeen')
    }
  })
})
