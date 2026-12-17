import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { MINIMA_50, PRESETS, VERDELING_50, examenWaardig, quota, score, stelSamen } from './examen'
import { docentVan } from './inhoud'
import { K, type SpijsSpec } from './kaarten'
import type { Vaardigheid } from './types'

const VAARD: Vaardigheid[] = ['diagnose', 'onderzoek', 'behandeling', 'beeld', 'getal', 'niet', 'mechanisme']
/** kunstmatige pool: per hoofdstuk 12 vragen met wisselende vaardigheden en concepten */
function pool(): SpijsSpec[] {
  const uit: SpijsSpec[] = []
  for (let h = 1; h <= 24; h++)
    for (let i = 0; i < 12; i++)
      uit.push({ id: `t:${h}:${i}`, type: 'spijs' as SpijsSpec['type'], hoofdstuk: `SP${h}`, prof: '', soort: 'overig' as SpijsSpec['soort'], fsrs: false, herkomst: 'bank', nr: h, sectie: '', docent: docentVan(h), vaardigheid: VAARD[i % 7], concept: `c${h}-${i % 6}`, fiche: '', klassieker: false, beeld: VAARD[i % 7] === 'beeld', betwist: i === 11, teControleren: false })
  return uit
}

describe('proefexamen: samenstelling', () => {
  it('de verdeling telt op tot 50', () => {
    expect(Object.values(VERDELING_50).reduce((a, b) => a + b, 0)).toBe(50)
  })
  it('quota volgen de verdeling en tellen op tot het gevraagde aantal', () => {
    for (const p of PRESETS) {
      const q = quota(p.aantal, p.hoofdstukken)
      expect([...q.values()].reduce((a, b) => a + b, 0)).toBe(p.aantal)
      if (p.hoofdstukken) expect([...q.keys()].every((h) => p.hoofdstukken!.includes(h))).toBe(true)
    }
    expect(Object.fromEntries(quota(50, null))).toEqual(Object.fromEntries(Object.entries(VERDELING_50).map(([h, n]) => [Number(h), n])))
  })
  it('50 vragen, quota per hoofdstuk, minima per vaardigheid, geen betwiste, geen dubbele', () => {
    const p = pool().filter((s) => examenWaardig(s, () => false))
    expect(p.some((s) => s.betwist)).toBe(false)
    for (let s = 0; s < 300; s++) {
      const r = stelSamen(p, 50, null, mulberry32(s))
      expect(r.vragen).toHaveLength(50)
      expect(new Set(r.vragen.map((x) => x.id)).size).toBe(50)
      expect(r.tekort).toEqual([])
      for (const [h, n] of Object.entries(VERDELING_50)) expect(r.vragen.filter((x) => x.nr === Number(h))).toHaveLength(n)
      for (const [v, n] of Object.entries(MINIMA_50)) expect(r.vragen.filter((x) => x.vaardigheid === v).length).toBeGreaterThanOrEqual(Math.min(n!, r.minima[v as Vaardigheid]!.gehaald))
      // per hoofdstuk nooit twee keer hetzelfde concept als er genoeg andere zijn
      for (let h = 1; h <= 24; h++) {
        const c = r.vragen.filter((x) => x.nr === h).map((x) => x.concept)
        expect(new Set(c).size).toBe(c.length)
      }
    }
  })
  it('een leeg hoofdstuk wordt aangevuld en gemeld', () => {
    const p = pool().filter((s) => s.nr !== 8 && !s.betwist)
    const r = stelSamen(p, 50, null, mulberry32(1))
    expect(r.vragen).toHaveLength(50)
    expect(r.tekort).toEqual([{ h: 8, gevraagd: 4, gevonden: 0 }])
    // aangevuld bij dezelfde docent (D'Hoore: H6–H12 = 12 vragen)
    expect(r.vragen.filter((x) => x.docent === "D'Hoore").length).toBe(12)
  })
  it('met de echte kaarten: geen betwiste, geen kaarten zonder opties', () => {
    const isKaart = (s: SpijsSpec) => K.maak(s)?.vorm !== 'mc'
    const p = K.vragen.filter((s) => examenWaardig(s, isKaart))
    expect(p.length).toBeGreaterThan(100)
    const r = stelSamen(p, 50, null, mulberry32(3))
    expect(r.vragen.length).toBe(50)
    expect(r.vragen.every((s) => !s.betwist && K.maak(s)?.vorm === 'mc')).toBe(true)
  })
})

describe('proefexamen: wat er niet in mag', () => {
  it('geen vraag die nog nagekeken moet worden, ook geen gegenereerde (beeld-item of fiche met teControleren)', () => {
    const gen = K.vragen.filter((s) => s.herkomst === 'gen' && s.teControleren)
    expect(gen.length).toBeGreaterThan(0)
    for (const s of gen) expect(examenWaardig(s, () => false)).toBe(false)
  })
  it('geen beeldvraag met een verklappend label zonder masker', () => {
    const s = K.vragen.find((x) => x.herkomst === 'bank' && examenWaardig(x, () => false))!
    expect(examenWaardig({ ...s, beeldVerklapt: true }, () => false)).toBe(false)
    for (const x of K.vragen.filter((y) => y.beeldVerklapt)) expect(examenWaardig(x, () => false)).toBe(false)
  })
})

describe('proefexamen: score', () => {
  const a = (j: number, f: number, b: number) => [...Array(j).fill({ juist: true, blanco: false }), ...Array(f).fill({ juist: false, blanco: false }), ...Array(b).fill({ juist: false, blanco: true })]
  it('+1 / −1/3 / 0', () => {
    const s = score(a(30, 12, 8), 0.3333)
    expect(s).toMatchObject({ juist: 30, fout: 12, blanco: 8, max: 50 })
    expect(s.punten).toBeCloseTo(26, 1)
    expect(s.op20).toBeCloseTo(10.4, 1)
  })
  it('zonder giscorrectie telt een fout als blanco', () => {
    expect(score(a(30, 12, 8), 0).punten).toBe(30)
    expect(score(a(30, 12, 8), 0.25).punten).toBe(27)
  })
  it('nooit onder nul', () => {
    expect(score(a(0, 50, 0), 0.3333).op20).toBe(0)
  })
})
