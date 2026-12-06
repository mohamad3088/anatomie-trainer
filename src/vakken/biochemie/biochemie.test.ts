import { describe, expect, it } from 'vitest'
import { beoordeel, mulberry32 } from '../../lib/questions'
import { BIO_SPECS, GENERATOREN, maakBioVraag } from './kaarten'
import { STELLINGEN, leesStelling, onwaar, waar, zin } from './stellingen'
import { SECTIES } from './inhoud'
import { BRANDSTOF, atp, dGuitE, dGuitK, kruising, meselsonStahl, peptidelading, vetzuur } from './reken'
import { aminozuur, mutatieType, reverseComplementDNA, transcribeer, vertaal, wobbleCodons } from './sequenties'
import { lacOperon } from './experimenten'
import { geremd } from './grafieken'
import { NETWERKEN } from './data/regeling'
import { bereken } from './netwerk'
import { PADEN } from './data/paden'

describe('rekenmotor', () => {
  it('ATP-opbrengst volgens de samenvatting', () => {
    expect(atp(BRANDSTOF.pyruvaat, 'glycerolfosfaat')).toBe(15)
    expect(atp(BRANDSTOF.glucose, 'malaat-aspartaat')).toBe(38)
    expect(atp(BRANDSTOF.glucose, 'glycerolfosfaat')).toBe(36)
    expect(atp(BRANDSTOF.glycogeenglucose, 'glycerolfosfaat')).toBe(37)
    expect(atp(BRANDSTOF.glycerol, 'malaat-aspartaat')).toBe(22)
    expect(atp(BRANDSTOF.acetylCoA)).toBe(12)
    for (const n of [12, 16, 18]) expect(vetzuur(n).atp).toBe(8.5 * n - 6)
  })
  it('padgegevens geven dezelfde balans als de rekenmotor', () => {
    let nadh = 0, fadh = 0, direct = 0, co2 = 0
    for (const id of ['glycolyse', 'pdh', 'cac'])
      for (const s of PADEN.find((p) => p.id === id)!.stappen) {
        const x = s.dubbel ? 2 : 1
        nadh += (s.nadh ?? 0) * x
        fadh += (s.fadh2 ?? 0) * x
        direct += ((s.atp ?? 0) + (s.gtp ?? 0)) * x
        co2 += (s.co2 ?? 0) * x
      }
    expect([nadh, fadh, direct, co2]).toEqual([10, 2, 4, 6])
    expect(nadh * 3 + fadh * 2 + direct).toBe(38)
  })
  it('thermodynamica', () => {
    expect(dGuitE(1.136)).toBeCloseTo(-52.4, 1)
    expect(dGuitK(10)).toBeCloseTo(-1.36, 1)
  })
  it('genetica en lading', () => {
    expect(meselsonStahl(3)).toMatchObject({ hybride: 2, licht: 6 })
    expect(kruising(['Aa', 'Bb'], ['Aa', 'Bb'], [true, true])).toBeCloseTo(9 / 16)
    expect(kruising(['Pp'], ['pp'], [true])).toBe(0.5)
    expect(peptidelading(['Asp', 'Lys', 'Lys'], 7)).toBe(1)
    expect(peptidelading(['Ala'], 1)).toBe(1)
    expect(geremd(2, 100, 'oncompetitief', 2)).toEqual({ km: 1, vmax: 50 })
  })
})

describe('sequenties', () => {
  it('codontabel en vertaling', () => {
    expect(aminozuur('AUG')).toBe('Met')
    expect(['UAA', 'UAG', 'UGA'].map(aminozuur)).toEqual(['Stop', 'Stop', 'Stop'])
    expect(aminozuur('UGG')).toBe('Trp')
    expect(vertaal('GGAUGUUUAAAUGAUUU')).toEqual(['Met', 'Phe', 'Lys'])
    // concept check uit H19
    expect(transcribeer('ATA')).toBe('UAU')
    expect(aminozuur(transcribeer('GTA'))).toBe('Tyr')
    expect(aminozuur(transcribeer('TTA'))).toBe('Stop')
    expect(aminozuur(transcribeer('GCA'))).toBe('Cys')
    expect(reverseComplementDNA('ATGC')).toBe('GCAT')
    expect(mutatieType('GAA', 'GUA')).toBe('missense')
    // concept check: anticodon 3′-CGU-5′ herkent GCA en GCG
    expect(wobbleCodons('UGC').sort()).toEqual(['GCA', 'GCG'])
  })
})

describe('experimenten en netwerken', () => {
  it('lac-operon volgens de tabel', () => {
    expect(lacOperon('wildtype', false, false)).toBe('geen')
    expect(lacOperon('wildtype', true, true)).toBe('laag')
    expect(lacOperon('wildtype', true, false)).toBe('hoog')
    expect(lacOperon('Iˢ', true, false)).toBe('geen')
    expect(lacOperon('Oᶜ', false, false)).toBe('hoog')
  })
  it('hormoonketen in beide richtingen', () => {
    const net = NETWERKEN.find((n) => n.id === 'glucagon')!
    const r = Object.fromEntries(bereken(net).map((g) => [g.knoop, g.richting]))
    expect(r['glucagon']).toBe(1)
    expect(r['[fructose-2,6-bisfosfaat]']).toBe(-1)
    expect(r['gluconeogenese']).toBe(1)
    expect(bereken(net, true).find((g) => g.knoop === 'glycolyse')!.richting).toBe(1)
  })
  it('elke knoop met een pijl krijgt een richting', () => {
    for (const n of NETWERKEN) expect(bereken(n).length, n.id).toBe(new Set(n.pijlen.map((p) => p[1])).size)
  })
})

describe('stellingen', () => {
  it('leest vakken en laat concentratiehaken staan', () => {
    const s = leesStelling('h9-s8', 'Bij hoge [ATP] wordt PFK-1 [geremd|geactiveerd]. #regeling')
    expect(s.vakken).toEqual([['geremd', 'geactiveerd']])
    expect(waar(s)).toBe('Bij hoge [ATP] wordt PFK-1 geremd.')
    expect(s.tag).toBe('regeling')
  })
  it('elke gegenereerde foute stelling wijkt in precies één vak af', () => {
    const rng = mulberry32(1)
    const waarheden = new Set(STELLINGEN.map(waar))
    for (const s of STELLINGEN) {
      expect(SECTIES.has(s.sectie), s.bron).toBe(true)
      expect(waar(s), s.bron).not.toMatch(/\||#/)
      for (let i = 0; i < 10; i++) {
        const f = onwaar(s, rng)
        expect(f.alternatief).toBeGreaterThan(0)
        const k: number[] = []
        k[f.vak] = f.alternatief
        expect(zin(s, k)).toBe(f.tekst)
        expect(f.tekst, s.bron).not.toBe(waar(s))
        // geen foute stelling die elders als waar in de data staat
        expect(waarheden.has(f.tekst), f.tekst).toBe(false)
      }
    }
  })
})

describe('kaarten', () => {
  it('id’s zijn uniek, beginnen met bc: en verwijzen naar bestaande secties', () => {
    expect(new Set(BIO_SPECS.map((s) => s.id)).size).toBe(BIO_SPECS.length)
    for (const s of BIO_SPECS) {
      expect(s.id.startsWith('bc:')).toBe(true)
      expect(SECTIES.has(s.sectie), s.id).toBe(true)
    }
  })
  it('elke kaart geeft een beantwoordbare vraag', () => {
    const rng = mulberry32(7)
    for (const spec of BIO_SPECS) {
      for (let i = 0; i < (spec.kaartSoort === 'generator' ? 60 : 3); i++) {
        const v = maakBioVraag(spec, { rng })!
        expect(v, spec.id).toBeTruthy()
        expect(v.prompt.length, spec.id).toBeGreaterThan(5)
        expect(v.antwoordTekst.length, spec.id).toBeGreaterThan(0)
        const teksten = v.opties?.map((o) => o.tekst) ?? []
        const label = `${spec.id}: ${v.prompt} → ${teksten.join(' | ')}`
        if (v.vorm === 'mc' || v.vorm === 'multi') {
          expect(teksten.length, label).toBeGreaterThanOrEqual(2)
          if (spec.kaartSoort !== 'examen') expect(new Set(teksten).size, label).toBe(teksten.length)
          expect(v.juisteIds!.length, label).toBeGreaterThan(0)
          for (const id of v.juisteIds!) expect(v.opties!.some((o) => o.id === id), label).toBe(true)
          expect(teksten.join(' '), label).not.toMatch(/NaN|undefined|Infinity/)
        }
        if (v.vorm === 'matrix') for (const r of v.matrix!) expect(r.opties, label).toContain(r.juist)
        if (v.vorm === 'volgorde') expect([...v.items!].sort()).toEqual([...v.juisteVolgorde!].sort())
      }
    }
  })
  it('rekenopdrachten hebben vier verschillende opties met één juist antwoord', () => {
    const rng = mulberry32(3)
    for (const g of GENERATOREN.filter((x) => x.vaardigheid === 'rekenen' || x.vaardigheid === 'sequenties'))
      for (let i = 0; i < 200; i++) {
        const v = g.maak(rng)
        const t = v.opties.map((o) => o.tekst)
        expect(v.opties.filter((o) => o.juist).length, g.id).toBe(1)
        expect(new Set(t).size, `${g.id}: ${t}`).toBe(t.length)
        expect(t.length, `${g.id}: ${v.vraag} ${t}`).toBeGreaterThanOrEqual(3)
      }
  })
  it('matrixbeoordeling', () => {
    const v = maakBioVraag(BIO_SPECS.find((s) => s.id === 'bc:net:cyanide')!, { rng: mulberry32(1) })!
    expect(beoordeel(v, { soort: 'matrix', keuzes: v.matrix!.map((r) => r.juist) }).oordeel).toBe('juist')
    expect(beoordeel(v, { soort: 'matrix', keuzes: v.matrix!.map(() => null) }).blanco).toBe(true)
  })
})
