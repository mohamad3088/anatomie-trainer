// Fase 2: import-controle (schema.ts), vragenbank (data/bank.json), oude examens (data/oud.json), kaarten en dekking.
import { describe, expect, it } from 'vitest'
// @ts-expect-error: JavaScript-module zonder types (gedeeld met scripts/bloed/import.mjs en oud.mjs)
import { naarBlokken, platteTekst } from '../../../scripts/bloed/markdown.mjs'
import { mulberry32 } from '../../lib/questions'
import { maakVraagVoor } from '../../lib/vakken'
import { berekenDekking, dekkingsFouten } from './dekking'
import { SECTIES } from './inhoud'
import { BANK, BLOED_SPECS, OUD, SPEC_BY_ID, maakBloedKaart, oudPerZitting, trainerLink } from './kaarten'
import { controleerBank } from './schema'

const SECTIE = 'bl4-de-ischemievector'
const mc = (id: string, extra: Record<string, unknown> = {}) => ({
  id, sectie: SECTIE, bron: 'H4 › De ischemievector', vaardigheid: 'ecg', soort: 'feit', vraag: 'Vraag?',
  opties: ['a', 'b', 'c', 'd'], juist: 1, waarom: ['x', 'Juist', 'y', 'z'], uitleg: 'u', marker: 'les', ...extra,
})
const hoofdstuk = (extra: Record<string, unknown> = {}) => ({ hoofdstuk: 4, mc: [mc('bl-h4-mc-001')], stellingen: [], casussen: [], open: [], kernfeiten: [], ...extra })

describe('import-controle (controleerBank)', () => {
  const secties = new Set(SECTIES.keys())
  it('aanvaardt een geldig hoofdstuk', () => {
    expect(controleerBank({ 'H4.json': hoofdstuk() }, secties).fouten).toEqual([])
  })
  it('vindt dubbele id’s, ook over bestanden', () => {
    const f = controleerBank({ 'H4.json': hoofdstuk({ mc: [mc('bl-h4-mc-001'), mc('bl-h4-mc-001')] }) }, secties).fouten
    expect(f.join()).toMatch(/dubbele id bl-h4-mc-001/)
  })
  it('vindt een onbekende sectie', () => {
    expect(controleerBank({ 'H4.json': hoofdstuk({ mc: [mc('bl-h4-mc-001', { sectie: 'bl4-bestaat-niet' })] }) }, secties).fouten.join()).toMatch(/bestaat niet/)
  })
  it('eist 4 unieke opties en één juiste index', () => {
    expect(controleerBank({ 'H4.json': hoofdstuk({ mc: [mc('bl-h4-mc-001', { opties: ['a', 'a', 'c', 'd'] })] }) }, secties).fouten.join()).toMatch(/niet verschillend/)
    expect(controleerBank({ 'H4.json': hoofdstuk({ mc: [mc('bl-h4-mc-001', { opties: ['a', 'b', 'c'] })] }) }, secties).fouten.length).toBeGreaterThan(0)
    expect(controleerBank({ 'H4.json': hoofdstuk({ mc: [mc('bl-h4-mc-001', { juist: 4 })] }) }, secties).fouten.length).toBeGreaterThan(0)
    expect(controleerBank({ 'H4.json': hoofdstuk({ mc: [mc('bl-h4-mc-001', { juist: [1, 2] })] }) }, secties).fouten.length).toBeGreaterThan(0)
  })
  it('eist gewichten die optellen tot de punten', () => {
    const open = { id: 'bl-h4-open-01', sectie: SECTIE, bron: 'H4 › x', vaardigheid: 'ecg', vraag: 'v', punten: 5, puntenlijst: [{ punt: 'a', gewicht: 2 }, { punt: 'b', gewicht: 2 }], modelantwoord: 'm' }
    expect(controleerBank({ 'H4.json': hoofdstuk({ open: [open] }) }, secties).fouten.join()).toMatch(/gewichten tellen op tot 4/)
  })
  it('kent de soort en vaardigheid alleen uit de lijsten van FORMAAT.md', () => {
    expect(controleerBank({ 'H4.json': hoofdstuk({ mc: [mc('bl-h4-mc-001', { soort: 'redeneren' })] }) }, secties).fouten.length).toBeGreaterThan(0)
  })
  it('controleert hoofdstuknummer en uitzonderingen', () => {
    expect(controleerBank({ 'H5.json': hoofdstuk() }, secties).fouten.join()).toMatch(/bestandsnaam/)
    expect(controleerBank({ 'H4.json': hoofdstuk() }, secties, { 'U.json': [{ sectie: 'bl4-bestaat-niet', reden: 'r' }] }).fouten.join()).toMatch(/onbekende sectie/)
  })
})

describe('vragenbank (bank.json)', () => {
  it('heeft H1–H16 en de afgesproken omvang', () => {
    expect(BANK.map((h) => h.hoofdstuk)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1))
    const vragen = BANK.reduce((a, h) => a + h.mc.length + h.stellingen.length + h.open.length + h.casussen.reduce((b, c) => b + c.deelvragen.length, 0), 0)
    expect(vragen).toBeGreaterThanOrEqual(900)
    expect(BANK.every((h) => h.casussen.length >= 2)).toBe(true)
  })
  it('elke kaart: id bl:<bank-id>, bestaande sectie, precies één juiste optie, unieke opties', () => {
    const ids = BLOED_SPECS.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const s of BLOED_SPECS) {
      expect(s.id.startsWith('bl:bl-')).toBe(true)
      if (s.sectie) expect(SECTIES.has(s.sectie), s.id).toBe(true)
      const q = maakBloedKaart(s, { rng: mulberry32(7) })!
      expect(q, s.id).toBeTruthy()
      if (q.vorm === 'mc') {
        expect(q.juisteIds).toHaveLength(1)
        expect(new Set(q.opties!.map((o) => o.tekst)).size).toBe(q.opties!.length)
        expect(q.opties!.some((o) => o.id === q.juisteIds![0])).toBe(true)
      }
    }
  })
  it('de gedeelde runner vindt de kaarten via maakVraagVoor', () => {
    const s = SPEC_BY_ID.get('bl:bl-h4-mc-001')!
    expect(maakVraagVoor(s, {} as never, { rng: mulberry32(1) })?.kaartId).toBe('bl:bl-h4-mc-001')
  })
  it('open vragen hebben een modelantwoord als blokken en een puntenlijst', () => {
    for (const h of BANK) for (const o of h.open) expect(o.model.length, o.id).toBeGreaterThan(0)
    const s = BLOED_SPECS.find((x) => x.vorm === 'open')!
    const q = maakBloedKaart(s)!
    expect(q.vorm).toBe('bespreek')
    expect(q.checklist!.reduce((a, c) => a + (c.gewicht ?? 1), 0)).toBeGreaterThan(0)
    expect(q.bloedBlokken?.titel).toBe('Modelantwoord')
  })
  it('schudt de opties (de juiste staat niet altijd op dezelfde plaats)', () => {
    const s = SPEC_BY_ID.get('bl:bl-h4-mc-001')!
    const plaatsen = new Set(Array.from({ length: 30 }, (_, i) => { const q = maakBloedKaart(s, { rng: mulberry32(i) })!; return q.opties!.findIndex((o) => o.id === q.juisteIds![0]) }))
    expect(plaatsen.size).toBeGreaterThan(1)
  })
})

describe('oude examens (oud.json)', () => {
  it('heeft 572 vragen met unieke id’s', () => {
    expect(OUD).toHaveLength(572)
    expect(new Set(OUD.map((v) => v.id)).size).toBe(572)
  })
  it('vorm volgt uit de vlaggen', () => {
    for (const v of OUD) {
      if (v.beeldZonderAfbeelding) expect(v.vorm).toBe('beeld')
      else if (v.juist === null || v.optiesOnzeker) expect(v.vorm).toBe('toon')
      expect(v.telt).toBe(!v.onvolledig && !v.betwist)
      expect(v.uitwerking.length, v.id).toBeGreaterThan(0)
      if (v.sectie) expect(SECTIES.has(v.sectie)).toBe(true)
    }
  })
  it('beeldvragen zonder afbeelding zijn geen kaart; de rest wel, onvolledig/betwist met telt = false', () => {
    for (const v of OUD) {
      const s = SPEC_BY_ID.get(`bl:${v.id}`)
      if (v.vorm === 'beeld') expect(s).toBeUndefined()
      else {
        expect(s?.telt).toBe(v.telt)
        const q = maakBloedKaart(s!, { rng: mulberry32(3) })!
        expect(q.vorm).toBe(v.vorm === 'mc' ? 'mc' : 'kaart')
        if (q.vorm === 'mc') expect(q.opties![q.opties!.findIndex((o) => o.id === q.juisteIds![0])].tekst).toBe(v.opties[v.juist!])
      }
    }
  })
  it('trainerlink en indeling per jaar en zit', () => {
    expect(trainerLink({ naam: 'ecg', instelling: 'hartas' })).toBe('/bloed/ecg?instelling=hartas')
    const z = oudPerZitting()
    expect(z.reduce((a, x) => a + x.vragen.length, 0)).toBe(572)
    expect(z[0].jaar >= z[z.length - 1].jaar).toBe(true)
  })
  it('deelvragen die op een eerdere vraag steunen hebben hun casus bij zich (controle 19/12)', () => {
    const v = (id: string) => OUD.find((x) => x.id === id)!
    // de casus staat in de vraag zelf (bron) of in `casus` (scripts/bloed/oud.mjs)
    const tekst = (id: string) => `${v(id).casus ?? ''} ${v(id).vraag}`
    expect(tekst('bl-ex-2013-1-C1.7')).toContain('mitralisklepinsufficiëntie')
    expect(tekst('bl-ex-2013-1-C1.7')).toContain('rechter coronair')
    expect(tekst('bl-ex-2013-1-C1.8')).toContain('mitralisklepinsufficiëntie')
    expect(tekst('bl-ex-2017-1-2')).toContain('oudere man')
    expect(tekst('bl-ex-2025-1-D2-3')).toContain('levercirrose')
    expect(v('bl-ex-2013-1-C1.1').casus).toBeUndefined()
    for (const x of OUD) {
      if (!x.casus) continue
      expect(x.casus, x.id).toMatch(/^Casus: /)
      expect(x.casus, x.id).not.toMatch(/\?\s|\?$/) // alleen gegevens, geen vraagzinnen
      const q = SPEC_BY_ID.get(`bl:${x.id}`)
      if (q) expect(maakBloedKaart(q, { rng: mulberry32(1) })!.prompt.startsWith(x.casus), x.id).toBe(true)
    }
  })
})

describe('dekking en markdown', () => {
  it('elke sectie van H1–H16 heeft een item of een reden', () => {
    expect(dekkingsFouten(berekenDekking())).toEqual([])
  })
  it('zet markdown om naar blokken', () => {
    expect(naarBlokken('**Antwoord: C.** (H13)')).toEqual([{ t: 'p', tekst: '**Antwoord: C.** (H13)' }])
    expect(naarBlokken('tekst\n\n- a\n- b\n\n```latex\nQ = \\frac{a}{b}\n```')).toEqual([{ t: 'p', tekst: 'tekst' }, { t: 'ul', items: ['a', 'b'] }, { t: 'formule', tekst: 'Q = \\frac{a}{b}' }])
    expect(naarBlokken('| a | b |\n|---|---|\n| 1 | 2 |')).toEqual([{ t: 'tabel', rijen: [['a', 'b'], ['1', '2']] }])
    expect(platteTekst('**Antwoord: C** en *cursief*')).toBe('Antwoord: C en cursief')
  })
})
