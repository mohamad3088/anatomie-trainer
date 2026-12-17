import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { ALLE_DELEN, HOOFDSTUKKEN, LETOPS, LEERSTOF, docentVan, sectieBijKop } from './inhoud'
import { bouwKaarten, conceptKaartId, klassiekersVan, z2Ref } from './kaarten'
import { planSpijs } from './plan'
import type { BankVraag, Misvatting, OudeVraag } from './types'

const s18 = HOOFDSTUKKEN.find((h) => h.id === 'SP18')!.secties
const vraag = (nr: number, o: Partial<BankVraag> = {}): BankVraag => ({
  id: `sp-h18-${String(nr).padStart(3, '0')}`, hoofdstuk: 18, kop: s18[0].titel, sectie: s18[0].id, soort: 'casus', vaardigheid: 'diagnose', docent: 'Laleman', fiche: 'cirrose', beeld: '',
  vraag: `Testvraag ${nr} over cirrose?`, opties: ['A', 'B', 'C', 'D'], juist: nr % 4, waarom: ['wa', 'wb', 'wc', 'wd'], marker: 'les', letop: '', ezel: false, oudConcept: '', bron: 'H18 › test', teControleren: false, ...o,
})
const mis = (nr: number, fiche = 'cirrose'): Misvatting => ({ id: `sp-mis-h18-${nr}`, hoofdstuk: 18, kop: s18[0].titel, sectie: s18[0].id, fiche, misvatting: `fout ${nr}`, juist: `juist ${nr}`, waarom: `waarom ${nr}`, letop: '', bron: '', teControleren: false })
const oud = (zitting: OudeVraag['zitting'], nr: number, o: Partial<OudeVraag> = {}): OudeVraag => ({
  id: `sp-ex-${zitting}-${String(nr).padStart(2, '0')}`, zitting, zittingNaam: zitting, nr, hoofdstuk: 16, kop: '', sectie: 'sp16-x', docent: 'Laleman', vaardigheid: 'onderzoek', fiche: 'lever',
  vraag: 'Wat is de beste leverfunctietest?', opties: ['INR', 'LDH', 'ALT', 'AST'], juist: 0, waarom: [], antwoord: 'INR', beeld: '', beeldBeschrijving: '', betwist: false, concept: 'beste-leverfunctietest', bron: '', ...o,
})

const data = {
  vragen: [vraag(1), vraag(2, { vaardigheid: 'beeld' }), vraag(3, { vaardigheid: 'niet', oudConcept: 'Z2 A1' }), vraag(4, { fiche: '', vaardigheid: 'getal' })],
  misvattingen: [mis(1), mis(2), mis(3), mis(4), mis(5, 'ander')],
  oud: [oud('aug26', 1), oud('jan26a', 3), oud('jan25a', 7, { opties: [], juist: null }), oud('jan23', 2, { betwist: true, concept: 'iets-anders' })],
  fiches: [],
}
const K = bouwKaarten(data)

describe('samenvatting spijs', () => {
  it('heeft H0–H24 en de drie slotdelen', () => {
    expect(HOOFDSTUKKEN.map((h) => h.id)).toEqual(Array.from({ length: 25 }, (_, i) => `SP${i}`))
    expect(LEERSTOF).toHaveLength(24)
    expect(ALLE_DELEN.map((h) => h.id).slice(-3)).toEqual(['SPZ1', 'SPZ2', 'SPZ3'])
  })
  it('sectie-id’s zijn uniek en hebben de vorm sp<H>-<slug>', () => {
    const ids = ALLE_DELEN.flatMap((h) => h.secties.map((s) => s.id))
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^spz?\d+-[a-z0-9-]+$/)
  })
  it('elke figuur staat in public/figs-spijs', () => {
    const figs = ALLE_DELEN.flatMap((h) => h.secties.flatMap((s) => s.blokken.flatMap((b) => (b.t === 'figuur' ? [b.bestand] : []))))
    expect(new Set(figs).size).toBe(144)
    for (const f of figs) expect(fs.existsSync(path.resolve(__dirname, '../../../public/figs-spijs', f)), f).toBe(true)
  })
  it('koppen vinden hun sectie (ook met markering) en Let op is genummerd', () => {
    expect(sectieBijKop(18, 'Ascites')).toMatch(/^sp18-/)
    expect(sectieBijKop(16, 'Casuïstiek *(les)*')).toBe(sectieBijKop(16, 'Casuïstiek'))
    expect(sectieBijKop(18, 'bestaat niet')).toBeNull()
    expect([...LETOPS.keys()].every((k) => /^SP\d+-LO\d+$/.test(k))).toBe(true)
    expect(docentVan(18)).toBe('Laleman')
  })
})

describe('kaarten spijs', () => {
  it('maakt stabiele id’s', () => {
    const ids = K.specs.map((s) => s.id)
    expect(ids).toContain('sp:v:h18-001')
    expect(ids).toContain('sp:mis:h18-1')
    expect(ids).toContain('sp:ex:aug26-01')
    expect(ids).toContain('sp:concept:cirrose')
    expect(new Set(ids).size).toBe(ids.length)
    // alleen conceptkaarten worden gepland
    expect(K.specs.filter((s) => s.fsrs).every((s) => s.id.startsWith('sp:concept:'))).toBe(true)
  })
  it('bankvraag: 4 opties, precies één juist, waarom bij elke foute optie', () => {
    for (let seed = 0; seed < 50; seed++) {
      const v = K.maak(K.byId.get('sp:v:h18-002')!, { rng: mulberry32(seed) })!
      expect(v.opties).toHaveLength(4)
      expect(v.juisteIds).toHaveLength(1)
      expect(v.antwoordTekst).toBe('C')
      expect(Object.keys(v.hints!)).toHaveLength(3)
    }
  })
  it('misvatting: nooit de eigen spiegel samen, precies één juist', () => {
    for (let seed = 0; seed < 100; seed++) {
      const v = K.maak(K.byId.get('sp:mis:h18-1')!, { rng: mulberry32(seed) })!
      const t = v.opties!.map((o) => o.tekst)
      expect(t).toHaveLength(4)
      expect(new Set(t).size).toBe(4)
      expect(t.includes('fout 1') && t.includes('juist 1')).toBe(false)
      expect(v.juisteIds).toHaveLength(1)
    }
  })
  it('misvatting zonder genoeg buren wordt een kaart', () => {
    expect(K.maak(K.byId.get('sp:mis:h18-5')!, { rng: mulberry32(1) })!.vorm).toBe('mc')
    const klein = bouwKaarten({ ...data, misvattingen: [mis(1), mis(2)] })
    expect(klein.maak(klein.byId.get('sp:mis:h18-1')!)!.vorm).toBe('kaart')
  })
  it('oude vragen: zeker = mc in de oorspronkelijke volgorde, anders toon antwoord; betwist niet in de pool', () => {
    const a = K.maak(K.byId.get('sp:ex:aug26-01')!)!
    expect(a.vorm).toBe('mc')
    expect(a.opties!.map((o) => o.tekst)).toEqual(['INR', 'LDH', 'ALT', 'AST'])
    expect(K.maak(K.byId.get('sp:ex:jan25a-07')!)!.vorm).toBe('kaart')
    expect(K.maak(K.byId.get('sp:ex:jan23-02')!)!.vorm).toBe('kaart')
    expect(K.byId.get('sp:ex:jan23-02')!.betwist).toBe(true)
    expect([...K.pool.values()].flat().some((s) => s.betwist)).toBe(false)
  })
  it('klassiekers: concept in ≥ 3 zittingen; bankvariant erft het via oudConcept', () => {
    expect(klassiekersVan(data.oud).get('beste-leverfunctietest')).toBe(3)
    expect(klassiekersVan(data.oud).has('iets-anders')).toBe(false)
    // twee momenten in januari 2026 = één examenperiode; voorbeeldvragen tellen niet
    const c = { concept: 'x' }
    expect(klassiekersVan([oud('jan26a', 1, c), oud('jan26b', 2, c), oud('laleman', 1, c), oud('roskams', 1, c)], 1).get('x')).toBe(1)
    expect(z2Ref(data.oud[0])).toBe('Z2 A1')
    expect(K.byId.get('sp:v:h18-003')!.klassieker).toBe(true)
    expect(K.byId.get('sp:v:h18-001')!.klassieker).toBe(false)
    expect(K.byId.get(conceptKaartId('lever'))!.klassieker).toBe(true)
  })
  it('vraag zonder fiche valt terug op de sectie als concept', () => {
    expect(K.byId.get('sp:v:h18-004')!.concept).toBe(s18[0].id)
  })
})

describe('sessie spijs (FSRS per concept)', () => {
  it('geeft per nieuw concept tot 3 vragen van verschillende vaardigheid, klassiekers eerst', () => {
    const p = planSpijs({ concepten: K.concepten, pool: K.pool, kaarten: new Map(), gezien: new Map(), now: new Date(), nieuwPerDag: 1, maxPerSessie: 60, hoofdstukken: null, rng: mulberry32(3) })
    expect(K.byId.get(conceptKaartId(p.nieuw[0]))!.klassieker).toBe(true)
    expect(p.volgorde.length).toBeGreaterThan(0)
    const p2 = planSpijs({ concepten: K.concepten, pool: K.pool, kaarten: new Map(), gezien: new Map(), now: new Date(), nieuwPerDag: 10, maxPerSessie: 60, hoofdstukken: null, rng: mulberry32(3) })
    const cirrose = p2.volgorde.filter((x) => x.concept === 'cirrose').map((x) => x.spec)
    expect(cirrose.length).toBeLessThanOrEqual(3)
    expect(new Set(cirrose.map((s) => s.vaardigheid)).size).toBe(cirrose.length)
    expect(new Set(p2.volgorde.map((x) => x.spec.id)).size).toBe(p2.volgorde.length)
  })
})
