import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../../lib/questions'
import { DB } from '../databank'
import { IX } from '../kaarten'
import { kanWaarZijn } from '../waarheid'
import {
  BAKJES, BEWEGINGEN, BOT_KAARTEN, GATEN, KAUWSPIEREN, KENMERKEN, SORTEER, bakjesVanZenuw, bewegingOpgave, botOpgave, botSleutel, detectiveOpgave, doetMee,
  functieOpgave, gatenMetInhoud, overlapt, verklapt, inhoudOpgave, inhoudVan, klikOpgave, type Aanzicht,
} from './trainers'

const SEEDS = 200
const aanzichten: Aanzicht[] = ['binnen', 'onder']

describe('foramenkaart', () => {
  it('elke opening van de tekening bestaat in de databank en heeft inhoud', () => {
    for (const a of aanzichten) for (const g of GATEN[a]) {
      expect(DB.entiteiten.get(g.id)?.soort, g.id).toBe('opening')
      expect(inhoudVan(g.id).length, g.id).toBeGreaterThan(0)
    }
    expect(gatenMetInhoud('binnen').length).toBeGreaterThanOrEqual(12)
  })
  it('wat loopt hierdoor: precies één juist, afleiders lopen er zeker niet door', () => {
    for (const a of aanzichten)
      for (let s = 0; s < SEEDS; s++) {
        const o = inhoudOpgave(a, mulberry32(s))
        if (!o) continue
        expect(new Set(o.opties).size).toBe(4)
        expect(o.opties.filter((x) => o.alleJuiste.includes(x))).toEqual([o.juist])
        for (const x of o.opties) if (x !== o.juist) expect(kanWaarZijn(IX, x, 'loopt_door', o.opening), `${x} → ${o.opening}`).toBe(false)
      }
  })
  it('waar loopt dit door: er is altijd minstens één juiste opening', () => {
    for (const a of aanzichten)
      for (let s = 0; s < SEEDS; s++) {
        const o = klikOpgave(a, mulberry32(s))!
        expect(o.juiste.length).toBeGreaterThan(0)
      }
  })
})

describe('innervatie sorteren', () => {
  it('bakjes zijn uniek en elke spier valt in precies één bakje', () => {
    expect(new Set(BAKJES.map((b) => b.id)).size).toBe(BAKJES.length)
    for (const b of BAKJES) for (const z of b.zenuwen) expect(DB.entiteiten.has(z), z).toBe(true)
    expect(SORTEER.length).toBeGreaterThan(40)
    for (const k of SORTEER) {
      const bakjes = new Set(k.zenuwen.flatMap(bakjesVanZenuw))
      expect([...bakjes], k.spier).toEqual([k.bakje])
    }
    // elk bakje heeft minstens één spier
    for (const b of BAKJES) expect(SORTEER.some((k) => k.bakje === b.id), b.id).toBe(true)
  })
})

describe('spierlogica', () => {
  it('functie: precies één juiste optie, afleiders kunnen niet waar zijn', () => {
    let n = 0
    for (let s = 0; s < SEEDS; s++) {
      const o = functieOpgave(mulberry32(s))
      if (!o) continue
      n++
      expect(o.origo.length && o.insertie.length).toBeTruthy()
      expect(new Set([o.juist, ...o.fout]).size).toBe(4)
      for (const f of o.fout) {
        expect(o.alleFuncties).not.toContain(f)
        expect(kanWaarZijn(IX, o.spier, 'functie', f), `${o.spier}: ${f}`).toBe(false)
      }
    }
    expect(n).toBeGreaterThan(SEEDS * 0.8)
  })
  it('kaakbewegingen: rijen zijn juist of zeker fout', () => {
    expect(KAUWSPIEREN.length).toBeGreaterThan(5)
    for (const b of BEWEGINGEN) expect(KAUWSPIEREN.some((s) => doetMee(s, b.id) === true), b.id).toBe(true)
    for (let s = 0; s < SEEDS; s++) {
      const o = bewegingOpgave(mulberry32(s))
      if (!o) continue
      expect(o.rijen.some((r) => r.juist)).toBe(true)
      expect(o.rijen.some((r) => !r.juist)).toBe(true)
      for (const r of o.rijen) expect(doetMee(r.spier, o.beweging)).toBe(r.juist)
    }
  })
})

describe('wervel- en botdetective', () => {
  it('kenmerken: precies één optie heeft alle kenmerken', () => {
    expect(KENMERKEN.size).toBeGreaterThan(15)
    const gelukt = { wervel: 0, bot: 0 }
    for (const soort of ['wervel', 'bot'] as const)
      for (let s = 0; s < SEEDS; s++) {
        const o = detectiveOpgave(mulberry32(s), soort)
        if (!o) continue
        gelukt[soort]++
        expect(new Set(o.opties).size).toBe(o.opties.length)
        expect(o.opties.length).toBeGreaterThanOrEqual(3)
        expect(o.opties).toContain(o.doel)
        for (const k of o.kenmerken) expect(kanWaarZijn(IX, k, 'deel_van', o.doel)).toBe(true)
        for (const x of o.opties)
          if (x !== o.doel) {
            expect(DB.entiteiten.get(x)?.soort).toBe(soort)
            expect(overlapt(o.doel, x), `${x} overlapt met ${o.doel}`).toBe(false)
            for (const k of o.kenmerken) expect(verklapt(k, o.doel)).toBe(false)
            expect(o.kenmerken.every((k) => kanWaarZijn(IX, k, 'deel_van', x)), `${x} heeft alle kenmerken van ${o.doel}`).toBe(false)
          }
      }
  })
  it('welk bot: één juiste, afleiders uit een andere groep', () => {
    expect(BOT_KAARTEN.length).toBeGreaterThan(300)
    for (let s = 0; s < SEEDS; s++) {
      const o = botOpgave(mulberry32(s))!
      expect(new Set(o.opties).size).toBe(4)
      expect(o.opties.filter((x) => x === o.juist).length).toBe(1)
      expect(new Set(o.opties.map(botSleutel)).size).toBe(4)
    }
  })
})
