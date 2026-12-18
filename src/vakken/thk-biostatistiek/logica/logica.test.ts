// Tests voor de rekenlogica en de data van de interactieve trainers (fase 3b-2). Bekende voorbeelden uit H4, H5, H6
// en H12 worden nagerekend; citaten moeten letterlijk in hun sectie staan.
import { describe, expect, it } from 'vitest'
import pico from '../data/pico.json'
import stellingen from '../data/stellingen.json'
import { SECTIES, fragmenten, plat } from '../inhoud'
import type { PicoCasus, StellingPool } from '../schema'
import { dichtheid, kwantiel, maakRng, nl, phi } from './basis'
import { BIAS, BIAS_SCENARIOS, optiesVoor } from './biasScenarios'
import { beoordelen, designTabel, ebdStappen, piramide, pirtTabel } from './bron'
import { RECHTBANK, curve, faganAflezen, maten, nakans, predictief, tabel, tabelHeel } from './diagnostiek'
import { GOED, SLECHT, fisherEenzijdig, kansen, problemen, vertekening, voerUit, type Ontwerp } from './homeopathie'
import { alfaSter, biBreedte, fouten, herhaaldeBIs, minstensEen, zVoor } from './intuitie'
import { THEMAS, isOnzeker, juistFoutReeks, stellingenVan, welkeFout } from './misvattingen'
import { nakijken, stukjes } from './pico'
import { isSpiegel } from '../kaarten'

const PICO = pico as unknown as PicoCasus[]
const POOLS = stellingen as unknown as StellingPool[]
const tekstVan = (sectie: string) => plat((SECTIES.get(sectie)?.blokken ?? []).flatMap(fragmenten).join(' ')).replace(/\s+/g, ' ')

describe('basis', () => {
  it('normale verdeling', () => {
    expect(kwantiel(0.975)).toBeCloseTo(1.96, 2)
    expect(phi(1.96)).toBeCloseTo(0.975, 3)
    expect(phi(0)).toBeCloseTo(0.5, 6)
    expect(dichtheid(0)).toBeCloseTo(0.3989, 3)
  })
  it('rng is deterministisch', () => {
    const a = maakRng(7)
    const b = maakRng(7)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })
  it('getallen in Belgische notatie', () => expect(nl(0.4, 2)).toBe('0,40'))
})

describe('diagnostiek (H12)', () => {
  it('rechtbank: alle maten zoals in H12 › De maten', () => {
    const m = maten(RECHTBANK)
    expect(m.prevalentie).toBeCloseTo(0.3, 6)
    expect(m.sens).toBeCloseTo(2 / 3, 6)
    expect(m.spec).toBeCloseTo(4 / 7, 6)
    expect(m.ppv).toBeCloseTo(0.4, 6) // TP / (TP + FP) = 2/5, niet TP / (TP + FN) (bronfout in het transcript, Z3)
    expect(m.npv).toBeCloseTo(0.8, 6)
    expect(m.lrPlus).toBeCloseTo(1.56, 2)
    expect(m.lrMin).toBeCloseTo(0.58, 2)
  })
  it('rechtbank: nakans na positieve test = PPV (40 %), na negatieve = 1 − NPV (20 %)', () => {
    const m = maten(RECHTBANK)
    expect(nakans(0.3, m.lrPlus)).toBeCloseTo(0.4, 6)
    expect(nakans(0.3, m.lrMin)).toBeCloseTo(0.2, 6)
  })
  it('screening: prevalentie 1 %, sens = spec = 95 % → PPV ≈ 16 % (H12 › Vals-positieve resultaten)', () => {
    expect(predictief(0.95, 0.95, 0.01).ppv).toBeCloseTo(95 / 590, 6)
    const t = tabelHeel(0.95, 0.95, 0.01, 10000)
    expect(t).toEqual({ TP: 95, FN: 5, TN: 9405, FP: 495 })
  })
  it('tabel en maten zijn consistent; PPV stijgt met de prevalentie', () => {
    const t = tabel(0.8, 0.9, 0.2, 1000)
    const m = maten(t)
    expect(m.sens).toBeCloseTo(0.8, 9)
    expect(m.spec).toBeCloseTo(0.9, 9)
    expect(m.prevalentie).toBeCloseTo(0.2, 9)
    const c = curve(0.9, 0.9)
    for (let i = 1; i < c.length; i++) {
      expect(c[i].ppv).toBeGreaterThan(c[i - 1].ppv)
      expect(c[i].npv).toBeLessThan(c[i - 1].npv)
    }
  })
  it('Fagan: de rechte lijn geeft dezelfde nakans als de odds-berekening', () => {
    for (const v of [0.01, 0.05, 0.3, 0.5, 0.9]) for (const lr of [0.05, 0.58, 1, 1.56, 10, 50]) expect(faganAflezen(v, lr, 37)).toBeCloseTo(nakans(v, lr), 9)
  })
})

describe('intuïtie (H5–H6)', () => {
  it('BI-breedte: 1,96 bij 95 %, halveert bij 4n', () => {
    expect(zVoor(0.95)).toBeCloseTo(1.96, 2)
    expect(zVoor(0.9)).toBeCloseTo(1.645, 2)
    expect(zVoor(0.99)).toBeCloseTo(2.576, 2)
    expect(biBreedte(100, 10, 0.95).half * 2).toBeCloseTo(biBreedte(25, 10, 0.95).half, 9)
  })
  it('captopril: 9,27 ± 1,96 · 8,61/√15 ≈ [4,91; 13,63] (H5)', () => {
    const b = biBreedte(15, 8.61, 0.95)
    expect(9.27 - b.half).toBeCloseTo(4.91, 1)
    expect(9.27 + b.half).toBeCloseTo(13.63, 1)
  })
  it('herhaalde steekproeven: ongeveer 5 op 100 missen μ, deterministisch', () => {
    expect(herhaaldeBIs(1)).toEqual(herhaaldeBIs(1))
    let mis = 0
    for (let s = 1; s <= 50; s++) mis += herhaaldeBIs(s).filter((x) => x.mist).length
    expect(mis / 5000).toBeGreaterThan(0.04)
    expect(mis / 5000).toBeLessThan(0.06)
  })
  it('fouten: zonder effect is de power = α; power stijgt met n', () => {
    expect(fouten(0, 1, 20, 0.05).power).toBeCloseTo(0.05, 3)
    expect(fouten(0.5, 1, 40, 0.05).power).toBeGreaterThan(fouten(0.5, 1, 10, 0.05).power)
  })
  it('meervoudig toetsen: de tabel en de correctie van H6', () => {
    const tabelH6: [number, number][] = [[1, 0.05], [2, 0.1], [3, 0.14], [5, 0.23], [10, 0.4], [20, 0.64], [50, 0.92], [100, 0.99]]
    for (const [k, p] of tabelH6) expect(Math.round(minstensEen(k) * 100) / 100).toBe(p)
    expect(alfaSter(2)).toBeCloseTo(0.0253, 4)
    expect(alfaSter(4)).toBeCloseTo(0.0127, 4)
    expect(alfaSter(1000)).toBeLessThan(0.0001)
  })
})

describe('homeopathie (H4)', () => {
  it('Fisher eenzijdig: 11 van de 20 → 37 %, 15 van de 20 → ongeveer 2 op 1000 (H4 › Hoe lees je het resultaat?)', () => {
    expect(Math.floor(fisherEenzijdig(11, 9, 9, 11) * 100)).toBe(37)
    const p15 = fisherEenzijdig(15, 5, 5, 15)
    expect(p15).toBeGreaterThan(0.001)
    expect(p15).toBeLessThan(0.003)
  })
  it('een goed ontwerp heeft geen ingebouwde vertekening en geen problemen', () => {
    expect(vertekening(GOED)).toBe(0)
    expect(problemen(GOED)).toEqual([])
    expect(problemen(SLECHT).length).toBeGreaterThanOrEqual(3)
  })
  it('elk ontbrekend ingrediënt maakt de vertekening niet kleiner', () => {
    const varianten: Ontwerp[] = [
      { ...GOED, randomisatie: false },
      { ...GOED, blindering: 'enkel', uitkomst: 'subjectief' },
      { ...GOED, blindering: 'geen' },
    ]
    for (const o of varianten) expect(vertekening(o)!).toBeGreaterThan(0)
    expect(kansen({ ...GOED, controle: false }).controle).toBeNull()
  })
  it('uitvoeren is deterministisch; met herhaling twee resultaten', () => {
    expect(voerUit(GOED, 3)).toEqual(voerUit(GOED, 3))
    expect(voerUit(GOED, 3)).toHaveLength(2)
    expect(voerUit({ ...GOED, herhaling: false }, 3)).toHaveLength(1)
  })
  it('bij een goed ontwerp is ongeveer 5 % of minder significant (geen effect)', () => {
    let sig = 0
    for (let i = 0; i < 400; i++) sig += voerUit({ ...GOED, herhaling: false }, i).filter((r) => r.p! < 0.05).length
    expect(sig / 400).toBeLessThan(0.08)
  })
  it('elk citaat staat letterlijk in zijn sectie', () => {
    const alle = [SLECHT, { ...SLECHT, controle: true }, { ...GOED, blindering: 'enkel' as const, uitkomst: 'subjectief' as const }].flatMap(problemen)
    expect(alle.length).toBeGreaterThan(0)
    for (const p of alle) expect(tekstVan(p.sectie), p.citaat).toContain(p.citaat)
  })
})

describe('PICO en PIRT', () => {
  it('stukjes: 4 juiste, unieke teksten, afleiders zijn nergens juist', () => {
    for (const p of PICO)
      for (let s = 0; s < 20; s++) {
        const st = stukjes(p, maakRng(s))
        expect(st.filter((x) => x.letter)).toHaveLength(4)
        expect(new Set(st.map((x) => x.tekst.trim().toLowerCase())).size).toBe(st.length)
        for (const x of st.filter((y) => !y.letter)) expect(x.waarom).toBeTruthy()
      }
  })
  it('nakijken: juiste toewijzing = alles goed, leeg = alles fout', () => {
    for (const p of PICO) {
      const st = stukjes(p, maakRng(1))
      const goed = Object.fromEntries(st.filter((x) => x.letter).map((x) => [x.letter, x.id]))
      expect(nakijken(p, st, goed).every((r) => r.goed)).toBe(true)
      expect(nakijken(p, st, {}).some((r) => r.goed)).toBe(false)
    }
  })
  it('er zijn PICO- en PIRT-casussen', () => {
    expect(PICO.some((p) => p.soort === 'pico')).toBe(true)
    expect(PICO.some((p) => p.soort === 'pirt')).toBe(true)
  })
})

describe('bron uit de samenvatting', () => {
  it('vijf stappen van EBD, drie vlakken + de PICO-vraag, zes treden, tabellen', () => {
    expect(ebdStappen()).toHaveLength(5)
    expect(ebdStappen()[1]).toContain('PICO')
    const b = beoordelen()
    expect(b.vlakken.map((v) => v.kop)).toEqual(['Validiteit', 'Belang van de resultaten', 'Toepasbaarheid'])
    expect(b.nietErbij).toBe('De PICO-vraag van het onderzoek')
    expect(piramide()).toHaveLength(6)
    expect(piramide()[0]).toMatch(/^Systematische/)
    expect(piramide()[5]).toMatch(/^Expertopinie/)
    expect(designTabel()).toHaveLength(5)
    expect(pirtTabel().map((r) => plat(r[0]))).toEqual(['Letter', 'P', 'I', 'R', 'T'])
  })
})

describe('bias-scenario’s (H12)', () => {
  it('unieke id’s, bestaande secties, opties uniek met de juiste erbij', () => {
    expect(new Set(BIAS_SCENARIOS.map((s) => s.id)).size).toBe(BIAS_SCENARIOS.length)
    for (const b of Object.values(BIAS)) expect(SECTIES.has(b.sectie)).toBe(true)
    for (const s of BIAS_SCENARIOS) {
      expect(SECTIES.has(s.sectie)).toBe(true)
      for (let r = 0; r < 20; r++) {
        const o = optiesVoor(s, maakRng(r))
        expect(o).toContain(s.juist)
        expect(new Set(o).size).toBe(o.length)
        expect(o.length).toBeGreaterThanOrEqual(3)
      }
    }
  })
  it('elke bias-naam komt in H3 of H12 voor', () => {
    const h = [...SECTIES.values()].filter((s) => /^tbs(3|12)-/.test(s.id)).map((s) => `${s.titel} ${tekstVan(s.id)}`).join(' ').toLowerCase()
    for (const w of ['spectrumbias', 'partial reference standard bias', 'differential reference standard bias', 'suboptimale referentietest', 'incorporation bias', 'observer bias', 'lead-time bias', 'length-time bias', 'overdiagnose']) expect(h).toContain(w)
  })
})

describe('misvattingen', () => {
  it('elk thema bestaat uit bestaande pools', () => {
    const ids = new Set(POOLS.map((p) => p.id))
    for (const t of THEMAS) for (const p of t.pools) expect(ids.has(p), p).toBe(true)
  })
  it('juist/fout-reeks: geen twee bijna-spiegels na elkaar', () => {
    const alle = stellingenVan(POOLS.filter((p) => THEMAS.flatMap((t) => t.pools).includes(p.id)))
    for (let s = 0; s < 30; s++) {
      const r = juistFoutReeks(alle, maakRng(s), 30)
      for (let i = 1; i < r.length; i++) expect(isSpiegel(r[i].tekst, r[i - 1].tekst)).toBe(false)
    }
  })
  it('welke is fout: 1 fout + 3 juist zonder spiegels', () => {
    for (const p of POOLS.filter((x) => THEMAS.flatMap((t) => t.pools).includes(x.id)))
      for (let s = 0; s < 10; s++) {
        const w = welkeFout(p, maakRng(s))
        expect(w).not.toBeNull()
        expect(w!.juist).toHaveLength(3)
      }
  })
  it('invloedrijke observaties in een kruistabel krijgen het label onzeker', () => {
    expect(isOnzeker('Invloedrijke observaties in een 2 × 2-tabel moet je altijd verwijderen.')).toBe(true)
    expect(isOnzeker('Een invloedrijk punt is typisch een outlier aan de rand van de X-ruimte.')).toBe(false)
  })
})
