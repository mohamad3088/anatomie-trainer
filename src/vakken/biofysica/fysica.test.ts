// Elke rekenoefening van de vragenbank (les, werkzitting, Z2, oud examen) wordt herrekend met de formules van fysica.ts
// (via gen/oplossers.ts). Geen enkele uitkomst is hier met de hand ingetypt: alles komt uit data/oefeningen.json.
import { describe, expect, it } from 'vitest'
import OEF from './data/oefeningen.json'
import { C, katrolVersnelling, ongeveer, rolSnelheid, ROLFACTOR, TRAAGHEID } from './fysica'
import { gegevenVan, OPLOSSERS } from './gen/oplossers'

type Oef = (typeof OEF)[number]
const numeriek = (OEF as Oef[]).filter((o) => typeof o.oplossing.waarde === 'number')

describe('fysica.ts tegen de uitgewerkte oefeningen', () => {
  it('elke rekenoefening heeft een oplosser', () => {
    const zonder = numeriek.filter((o) => !OPLOSSERS[o.id]).map((o) => o.id)
    expect(zonder).toEqual([])
  })
  it('er zijn geen oplossers voor onbestaande oefeningen', () => {
    const ids = new Set((OEF as Oef[]).map((o) => o.id))
    expect(Object.keys(OPLOSSERS).filter((id) => !ids.has(id))).toEqual([])
  })
  for (const o of numeriek)
    it(`${o.id}: ${o.titel}`, () => {
      const op = OPLOSSERS[o.id]
      if (!op) return
      const g = gegevenVan(o)
      const uit = op.juist(g)
      expect(ongeveer(uit, o.oplossing.waarde as number, op.tol ?? 0.03), `${o.id}: berekend ${uit}, bron ${o.oplossing.waarde}`).toBe(true)
      const keer = new Map<string, number>()
      for (const k of o.klassiekeFouten) {
        const n = (keer.get(k.fout) ?? 0) + 1
        keer.set(k.fout, n)
        if (typeof k.foutWaarde !== 'number') continue
        // dezelfde fout twee keer in één oefening: de tweede heet '<id>#2'
        const f = op.fouten?.[n > 1 ? `${k.fout}#${n}` : k.fout]
        expect(f, `${o.id}: geen functie voor fout ${k.fout}`).toBeTypeOf('function')
        const w = f!(g)
        expect(ongeveer(w, k.foutWaarde, op.tol ?? 0.03), `${o.id} fout ${k.fout}: berekend ${w}, bron ${k.foutWaarde}`).toBe(true)
      }
    })
})

describe('fysica.ts: basiseigenschappen', () => {
  it('katrol (Z2 A1): a = g/3 als M = 2m', () => {
    expect(katrolVersnelling(1, 4, 9.81)).toBeCloseTo(9.81 / 3, 10)
  })
  it('rollen: blok sneller dan bol, bol sneller dan cilinder, cilinder sneller dan ring', () => {
    const v = (r: keyof typeof ROLFACTOR) => rolSnelheid(1, ROLFACTOR[r])
    expect(v('blok')).toBeGreaterThan(v('volleBol'))
    expect(v('volleBol')).toBeGreaterThan(v('volleCilinder'))
    expect(v('volleCilinder')).toBeGreaterThan(v('ring'))
  })
  it('traagheidsmomenten: staaf rond uiteinde = 4 × rond midden', () => {
    expect(TRAAGHEID.staafUiteinde(2, 1)).toBeCloseTo(4 * TRAAGHEID.staafMidden(2, 1), 12)
  })
  it('constanten volgen het formularium', () => {
    expect(C.g).toBe(9.81)
    expect(C.I0).toBe(1e-12)
  })
})
