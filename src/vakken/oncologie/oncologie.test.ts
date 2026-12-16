import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { isOncoKaart, isOncoExamen, vakVan } from '../../lib/vakken'
import { ONCO_SPECS, SPEC_BY_ID, maakOncoVraag } from './kaarten'
import { GENERATOREN, eqd2, recist } from './gen'
import { bouwOncoExamen, mcPool, openPool, presetConfig, score, standaardConfig, totaalMc, STANDAARD_VERDELING } from './examen'
import { SECTIES } from './inhoud'

const seeds = Array.from({ length: 300 }, (_, i) => i + 1)

describe('generatoren', () => {
  for (const g of GENERATOREN)
    it(`${g.id}: 5 verschillende opties, 1 juiste, sectie bestaat (300 seeds)`, () => {
      expect(SECTIES.has(g.sectie)).toBe(true)
      for (const s of seeds) {
        const o = g.maak(mulberry32(s))
        expect(o.opties).toHaveLength(5)
        expect(o.opties.filter((x) => x.juist)).toHaveLength(1)
        expect(new Set(o.opties.map((x) => x.tekst)).size).toBe(5)
        expect(o.vraag.length).toBeGreaterThan(20)
      }
    })
  it('EQD2 klopt met de voorbeelden uit de samenvatting (83 Gy en 130 Gy)', () => {
    expect(Math.round(eqd2(50, 10, 10))).toBe(83)
    expect(Math.round(eqd2(50, 10, 3))).toBe(130)
    expect(eqd2(50, 2, 3)).toBeCloseTo(50, 6)
  })
  it('RECIST: nieuwe letsels = PD, 30 % afname = PR, 20 % boven het nadir = PD', () => {
    expect(recist(100, 100, 69, false)).toBe('PR')
    expect(recist(100, 100, 85, false)).toBe('SD')
    expect(recist(100, 50, 61, false)).toBe('PD')
    expect(recist(100, 50, 40, true)).toBe('PD')
    expect(recist(100, 50, 0, false)).toBe('CR')
  })
  it('de generator voor EQD2 en RECIST rekent juist (onafhankelijk nagerekend)', () => {
    const eq = GENERATOREN.find((g) => g.id === 'on:gen:eqd2')!
    const rc = GENERATOREN.find((g) => g.id === 'on:gen:recist')!
    for (const s of seeds) {
      const o = eq.maak(mulberry32(s))
      const { D, d, ab, goed } = o.meta as Record<string, number>
      expect(goed).toBeCloseTo((D * (d + ab)) / (2 + ab), 9)
      expect(o.opties.find((x) => x.juist)!.tekst).toBe(`${goed.toFixed(1).replace('.', ',').replace(/,0+$/, '')} Gy`)
      const r = rc.maak(mulberry32(s)).meta as Record<string, number | string | boolean>
      const tekst = rc.maak(mulberry32(s)).opties.find((x) => x.juist)!.tekst
      const verwacht = r.nieuw ? 'PD' : r.nu === 0 ? 'CR' : (r.nu as number) > (r.nadir as number) * 1.2 ? 'PD' : (r.nu as number) <= (r.basis as number) * 0.7 ? 'PR' : 'SD'
      expect(r.goed).toBe(verwacht)
      expect(tekst).toContain({ CR: 'CR', PR: 'PR', SD: 'SD', PD: 'PD' }[verwacht])
    }
  })
  it('sensitiviteit en specificiteit volgen de standaardformules', () => {
    const g = GENERATOREN.find((x) => x.id === 'on:gen:sens-spec')!
    for (const s of seeds) {
      const o = g.maak(mulberry32(s))
      const m = o.meta as { tp: number; fp: number; fn: number; tn: number; vraagSens: boolean }
      const w = m.vraagSens ? (100 * m.tp) / (m.tp + m.fn) : (100 * m.tn) / (m.tn + m.fp)
      expect(o.opties.find((x) => x.juist)!.tekst).toBe(`${w.toFixed(1).replace('.', ',').replace(/,0+$/, '')} %`)
    }
  })
})

describe('kaarten', () => {
  it('id’s zijn uniek en beginnen met on:', () => {
    const ids = ONCO_SPECS.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) { expect(isOncoKaart(id)).toBe(true); expect(vakVan(id)).toBe('oncologie') }
  })
  it('stabiele id’s van generatoren', () => {
    expect(ONCO_SPECS.filter((s) => s.kaartSoort === 'generator').map((s) => s.id).sort()).toMatchSnapshot()
  })
  it('elke kaart bouwt een vraag met een bestaande sectie', () => {
    for (const s of ONCO_SPECS) {
      expect(s.sectie === '' || SECTIES.has(s.sectie), s.id).toBe(true)
      const q = maakOncoVraag(s, { rng: mulberry32(7) })
      expect(q, s.id).not.toBeNull()
      if (q!.vorm === 'mc') { expect(q!.juisteIds).toHaveLength(1); expect(new Set(q!.opties!.map((o) => o.tekst)).size).toBe(q!.opties!.length) }
    }
  })
  it('200 trekkingen per hoofdstuk geven minstens 90 % verschillende stammen', () => {
    for (let h = 1; h <= 10; h++) {
      const pool = ONCO_SPECS.filter((s) => s.nummer === h && !s.oudVak)
      if (pool.length < 10) continue
      const rng = mulberry32(h)
      const stammen = new Set<string>()
      const n = Math.min(200, pool.length)
      const kies = [...pool].sort(() => rng() - 0.5).slice(0, n)
      for (const s of kies) stammen.add(maakOncoVraag(s, { rng })!.prompt)
      expect(stammen.size / n, `H${h}`).toBeGreaterThanOrEqual(0.9)
    }
  })
  it('de set "oud vak" is standaard uit: geen oud-vakkaart in de dagelijkse planning', async () => {
    const { binnenSelectie, ONCO_STANDAARD } = await import('./opslag')
    for (const s of ONCO_SPECS.filter((x) => x.oudVak)) expect(binnenSelectie(s, ONCO_STANDAARD, false)).toBe(false)
  })
})

describe('proefexamen', () => {
  it('standaardverdeling is 40 MC', () => {
    expect(Object.values(STANDAARD_VERDELING).reduce((a, b) => a + b, 0)).toBe(40)
    expect(totaalMc(standaardConfig())).toBe(40)
  })
  it('40 unieke meerkeuzevragen met 5 opties + 1 open vraag', () => {
    const cfg = standaardConfig()
    for (const s of [1, 2, 3]) {
      const lijst = bouwOncoExamen(cfg, mulberry32(s), { keren: new Map(), fouten: new Set() })
      expect(lijst.filter((x) => x.deel === 'mc')).toHaveLength(40)
      expect(lijst.filter((x) => x.deel === 'open')).toHaveLength(1)
      expect(new Set(lijst.map((x) => x.kaartId)).size).toBe(41)
      for (const x of lijst.filter((y) => y.deel === 'mc')) expect(maakOncoVraag(SPEC_BY_ID.get(x.kaartId)!, { rng: mulberry32(1) })!.opties).toHaveLength(5)
    }
    expect(mcPool(cfg).length).toBeGreaterThan(40)
    expect(openPool(cfg).length).toBeGreaterThan(0)
  })
  it('gokcorrectie: +1, −1/4, blanco 0, MC 14/20 en open 6/20', () => {
    const mc = (juist: boolean, blanco = false) => ({ deel: 'mc' as const, juist, blanco })
    const a = [...Array(30).fill(0).map(() => mc(true)), ...Array(8).fill(0).map(() => mc(false)), mc(false, true), mc(false, true), { deel: 'open' as const, juist: false, blanco: false, aandeel: 0.5 }]
    const s = score(a)
    expect(s.mc).toBe(28)
    expect(s.totaal).toBeCloseTo((0.7 * 28 / 40 + 0.3 * 0.5) * 20, 1)
    expect(score([mc(false), mc(false)]).totaal).toBe(0)
  })
  it('presets', () => {
    const c = standaardConfig()
    expect(presetConfig('mc', c).aantalOpen).toBe(0)
    expect(totaalMc(presetConfig('open', c))).toBe(0)
    expect(totaalMc(presetConfig('hoofdstuk', c, { hoofdstuk: 8 }))).toBe(40)
    expect(totaalMc(presetConfig('docent', c, { docent: 'Pirenne' }))).toBeGreaterThanOrEqual(39)
    expect(isOncoExamen({ config: { vak: 'oncologie' } })).toBe(true)
    expect(isOncoExamen({ config: { vak: 'adem' } })).toBe(false)
  })
})

describe('dekking van de samenvatting', async () => {
  const { berekenDekking, UITZONDERINGEN } = await import('./dekking')
  const dekking = berekenDekking()
  const toegelaten = (lijst: { id: string }[]) => new Set(lijst.map((x) => x.id))
  it('elke Let op heeft een vraag of staat met reden in de uitzonderingenlijst', () => {
    const ok = toegelaten(UITZONDERINGEN.letop)
    const mist = dekking.flatMap((h) => h.letop.filter((l) => !l.gedekt && !ok.has(l.id)).map((l) => `${l.id}: ${l.tekst}`))
    expect(mist).toEqual([])
  })
  it('elke tabelrij komt in de bank terug of staat in de uitzonderingenlijst', () => {
    const ok = toegelaten(UITZONDERINGEN.tabelrij)
    const mist = dekking.flatMap((h) => h.rijen.filter((l) => !l.gedekt && !ok.has(l.id)).map((l) => `${l.id}: ${l.tekst}`))
    expect(mist).toEqual([])
  })
  it('minstens 97 % van de vette termen is gedekt; de rest staat in de uitzonderingenlijst', () => {
    const ok = toegelaten(UITZONDERINGEN.term)
    const alle = dekking.flatMap((h) => h.termen)
    const gedekt = alle.filter((t) => t.gedekt || ok.has(t.id)).length
    expect(gedekt / alle.length).toBeGreaterThanOrEqual(0.97)
    expect(alle.filter((t) => !t.gedekt && !ok.has(t.id)).map((t) => t.id)).toEqual([])
  })
})
