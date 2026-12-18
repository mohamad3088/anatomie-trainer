import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { MC_SOORTEN, STANDAARD_VERDELING, labVan, mcWaardig, nakijken, oudeExamens, proefexamen, somVerdeling, stelSamen, type ExamSpec } from './examen'
import { INHOUD } from './inhoud'
import { KAART, MORF_KAARTEN, maakOpgave, type MorfSpec } from './kaarten'
import type { Opgave, VraagSoort } from './opgave'
import { mcPunt } from './score'
import type { OpenVraag } from './schema'

const opgave = (kaart: string, soort: VraagSoort, k = 5, teControleren = false): Opgave => ({
  kaart, soort, hoofdstuk: 'MO2', titel: '', vraag: kaart, uitleg: '', bron: 'test', tanden: [], teControleren,
  opties: Array.from({ length: k }, (_, i) => ({ id: `o${i}`, tekst: `optie ${i}`, juist: i === 0, waarom: i ? 'fout' : undefined })),
})
const SOORTEN: VraagSoort[] = ['herkennen', 'regels', 'doorbraak', 'theorie', 'tekenen']
const SPECS: ExamSpec[] = SOORTEN.flatMap((s) => Array.from({ length: 12 }, (_, i) => ({ id: `mo:${s}:${i}`, vorm: s === 'tekenen' ? 'teken' : 'mc', vraagSoort: s, teControleren: i === 11 })))
const maak = (s: ExamSpec) => opgave(s.id, s.vraagSoort)
const OPEN: OpenVraag[] = [
  { id: 'a', vraag: 'a', tanden: ['t11', 't12'], teken: [{ tand: 't11', aanzichten: ['V'] }], model: 'm', checklist: [{ tekst: 'x', gewicht: 4 }], bron: 'b' },
  { id: 'b', vraag: 'b', tanden: ['t11'], teken: [{ tand: 't11', aanzichten: ['V'] }], model: 'm', checklist: [{ tekst: 'x', gewicht: 4 }], bron: 'b' },
  { id: 'c', vraag: 'c', tanden: ['t44'], teken: [{ tand: 't44', aanzichten: ['V'] }], model: 'm', checklist: [{ tekst: 'x', gewicht: 4 }], bron: 'b' },
  { id: 'd', vraag: 'd', tanden: ['t46'], model: 'm', checklist: [{ tekst: 'x', gewicht: 4 }], bron: 'b' },
  { id: 'e', vraag: 'e', tanden: ['t47'], teken: [{ tand: 't47', aanzichten: ['V'] }], model: 'm', checklist: [{ tekst: 'x', gewicht: 4 }], bron: 'b', teControleren: true },
]

describe('proefexamen morfologie: samenstelling', () => {
  it('standaardverdeling = 18 meerkeuzevragen', () => {
    expect(somVerdeling(STANDAARD_VERDELING)).toBe(18)
    expect(STANDAARD_VERDELING).toEqual({ herkennen: 8, regels: 5, doorbraak: 4, theorie: 1 })
  })
  it('juiste aantallen per soort, geen dubbele, geen te controleren, 2 open over verschillende tanden', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const s = stelSamen({ specs: SPECS, maak, open: OPEN, rng: mulberry32(seed) })
      expect(s.mc).toHaveLength(18)
      for (const k of MC_SOORTEN) expect(s.mc.filter((m) => m.spec.vraagSoort === k)).toHaveLength(STANDAARD_VERDELING[k])
      expect(new Set(s.mc.map((m) => m.id)).size).toBe(18)
      expect(s.mc.some((m) => m.spec.teControleren || m.spec.vraagSoort === 'tekenen')).toBe(false)
      expect(s.open).toHaveLength(2)
      expect(s.open.some((o) => o.id === 'd' || o.id === 'e')).toBe(false)
      expect(s.open.map((o) => o.id).sort()).not.toEqual(['a', 'b'])
      expect(s.tekort).toEqual([])
    }
  })
  it('instelbare verdeling en tekort zonder aanvullen', () => {
    const s = stelSamen({ specs: SPECS, maak, open: OPEN, verdeling: { herkennen: 2, regels: 0, doorbraak: 14, theorie: 1 }, rng: mulberry32(3) })
    expect(s.mc.filter((m) => m.spec.vraagSoort === 'herkennen')).toHaveLength(2)
    expect(s.mc.filter((m) => m.spec.vraagSoort === 'doorbraak')).toHaveLength(11)
    expect(s.tekort).toEqual([{ soort: 'doorbraak', gevraagd: 14, gevonden: 11 }])
  })
  it('een opgave die zelf te controleren is of geen geldige opties heeft, gaat niet in het examen', () => {
    const s = stelSamen({ specs: SPECS, maak: (x) => (x.id.endsWith(':0') ? opgave(x.id, x.vraagSoort, 5, true) : x.id.endsWith(':1') ? opgave(x.id, x.vraagSoort, 3) : maak(x)), open: OPEN, rng: mulberry32(9) })
    expect(s.mc.some((m) => /:(0|1)$/.test(m.id))).toBe(false)
  })
  it('met de echte kaarten: 18 meerkeuzevragen volgens de verdeling', () => {
    const specs = MORF_KAARTEN as MorfSpec[]
    for (let seed = 1; seed <= 10; seed++) {
      const s = stelSamen({ specs, maak: (x, r) => maakOpgave(x as MorfSpec, r), open: INHOUD.open, rng: mulberry32(seed) })
      expect(s.tekort).toEqual([])
      expect(s.mc).toHaveLength(18)
      expect(new Set(s.mc.map((m) => m.id)).size).toBe(18)
      expect(s.mc.every((m) => mcWaardig(m.spec) && !m.opgave.teControleren)).toBe(true)
      expect(s.open).toHaveLength(2)
    }
  })
  it('preset proefexamen 10-12-2026: dia 2–19 in volgorde + open dia 27 en 29', () => {
    const s = proefexamen({ vragen: INHOUD.vragen, spec: (id) => KAART.get(id), maak: (x, r) => maakOpgave(x as MorfSpec, r), open: INHOUD.open, rng: mulberry32(1) })
    expect(s.mc).toHaveLength(18)
    expect(s.mc.map((m) => m.id)).toEqual(Array.from({ length: 18 }, (_, i) => `mo:v:pe-${String(i + 2).padStart(2, '0')}`))
    expect(s.open.map((o) => o.open.proefexamen?.dia)).toEqual([27, 29])
  })
  it('oude examens: alleen mo:ex-kaarten', () => {
    const specs: ExamSpec[] = [...SPECS, ...Array.from({ length: 20 }, (_, i) => ({ id: `mo:ex:${i}`, vorm: 'mc', vraagSoort: 'regels' as const, teControleren: false }))]
    const s = oudeExamens({ specs, maak, open: OPEN, rng: mulberry32(2) })
    expect(s.mc).toHaveLength(18)
    expect(s.mc.every((m) => m.id.startsWith('mo:ex:'))).toBe(true)
  })
})

describe('proefexamen morfologie: giscorrectie', () => {
  it('juist +1, fout −1/(k−1), blanco 0; totaal op 20', () => {
    expect(mcPunt({ antwoord: 'fout', opties: 5 })).toBeCloseTo(-0.25)
    expect(mcPunt({ antwoord: 'fout', opties: 4 })).toBeCloseTo(-1 / 3)
    const mc = Array.from({ length: 18 }, (_, i) => ({ opgave: opgave(`k${i}`, i < 8 ? 'herkennen' : 'regels'), soort: (i < 8 ? 'herkennen' : 'regels') as VraagSoort, gekozen: i < 12 ? 'o0' : i < 16 ? 'o1' : null }))
    const u = nakijken(mc, [{ afgevinkt: [1, 1, 0.5] }, { afgevinkt: [4] }])
    // 12 juist, 4 fout (−0,25), 2 blanco → ruw 11 → 11/18 × 12 = 7,33
    expect(u.mc).toBeCloseTo(7.3, 1)
    expect(u.open).toEqual([2.5, 4])
    expect(u.totaal).toBeCloseTo(13.8, 1)
    expect(u.max).toBe(20)
    const herk = u.perSoort.find((r) => r.soort === 'herkennen')!
    expect(herk).toMatchObject({ aantal: 8, juist: 8, fout: 0, blanco: 0 })
    expect(herk.punten).toBeCloseTo(5.3, 1)
    expect(u.perSoort.find((r) => r.soort === 'tekenen')).toMatchObject({ aantal: 2, punten: 6.5, max: 8 })
  })
  it('alles fout geeft 0 op het MC-deel, niet negatief', () => {
    const mc = Array.from({ length: 18 }, (_, i) => ({ opgave: opgave(`k${i}`, 'regels'), soort: 'regels' as VraagSoort, gekozen: 'o1' }))
    expect(nakijken(mc, []).mc).toBe(0)
  })
  it('verwarringslabel alleen bij tandnummers', () => {
    const o = { ...opgave('x', 'herkennen'), opties: [{ id: 'f44', tekst: '44', juist: true }, { id: 'f45', tekst: '45', juist: false, waarom: '.' }] }
    expect(labVan(o, 'f45')).toBe('lab:f45@f44')
    expect(labVan(opgave('y', 'regels'), 'o2')).toBeUndefined()
  })
})
