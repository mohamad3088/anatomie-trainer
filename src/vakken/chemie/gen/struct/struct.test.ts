import { describe, expect, it } from 'vitest'
import { DIAGRAMMEN, DIAGRAM, gebiedBij, verbindingslijn, fracties, afkoelpad, lijnT } from '../../data/struct/fasen'
import { WATER, CO2, fasenLangs, overgangen } from '../../data/struct/zuiver'
import { MOLECULEN } from '../../data/struct/moleculen'
import { gehybridiseerd, hybridisatie, telPi, telSigma } from '../../data/struct/moltypes'

describe('fasediagrammen: gebieden', () => {
  for (const d of DIAGRAMMEN) {
    it(`${d.naam}: elk punt ligt in precies één gebied`, () => {
      const fouten: string[] = []
      for (let i = 0; i < 4000; i++) {
        const x = 0.37 + ((i * 7.31) % 99.2)
        const T = d.TMin + 0.7 + (((i * 13.7) % 997) / 997) * (d.TMax - d.TMin - 1.4)
        const n = d.gebieden.filter((g) => gebiedBij({ ...d, gebieden: [g] }, x, T)).length
        if (n !== 1) fouten.push(`${x.toFixed(2)},${T.toFixed(1)}: ${n}`)
      }
      expect(fouten.slice(0, 5)).toEqual([])
    })
  }
})

describe('fasediagrammen: monitoraat- en cursusvoorbeelden', () => {
  for (const d of DIAGRAMMEN) {
    for (const v of d.voorbeelden) {
      it(`${d.naam}: ${v.naam}`, () => {
        expect(gebiedBij(d, v.x, v.T)?.id).toBe(v.gebied)
        const vl = verbindingslijn(d, v.x, v.T)!
        for (const [fase, C] of Object.entries(v.C)) {
          const gevonden = vl.links.fase === fase ? vl.links.C : vl.rechts.C
          expect(Math.abs(gevonden - C)).toBeLessThanOrEqual(1.01)
        }
        if (v.W) {
          const f = fracties(d, v.x, v.T)
          for (const [fase, w] of Object.entries(v.W)) expect(Math.abs(f[fase] - w)).toBeLessThanOrEqual(0.035)
        }
      })
    }
  }
  it('Cu–Ni 70 % Ni bij 1380 °C → C_L = 60, C_α = 75, W_L = 1/3', () => {
    const v = verbindingslijn(DIAGRAM['cu-ni'], 70, 1380)!
    expect(v.links).toEqual({ fase: 'L', C: 60 })
    expect(v.rechts).toEqual({ fase: 'α', C: 75 })
    expect(fracties(DIAGRAM['cu-ni'], 70, 1380).L).toBeCloseTo(1 / 3, 3)
  })
  it('Cu–Ni 35 % Ni traag koelen (dia 30): stollen begint bij 1265 °C, eindigt bij 1220 °C', () => {
    const [lq, so] = DIAGRAM['cu-ni'].lijnen
    expect(lijnT(lq, 35)).toBe(1265)
    expect(lijnT(so, 35)).toBe(1220)
    expect(afkoelpad(DIAGRAM['cu-ni'], 35).map((s) => s.gebied.id)).toEqual(['L', 'aL', 'a'])
  })
  it('Ag–Hg: bij 37 °C geen vloeibaar kwik vanaf 30 massa-% Ag', () => {
    const d = DIAGRAM['ag-hg']
    expect(gebiedBij(d, 69.5, 37)?.id).toBe('g')
    expect(gebiedBij(d, 71, 37)?.id).toBe('gL')
    expect(gebiedBij(d, 65, 200)?.id).toBe('bL')
  })
  it('Pb–Sn 50 %: afkoelpad L → α + L → α + β', () => {
    expect(afkoelpad(DIAGRAM['pb-sn'], 50).map((s) => s.gebied.id)).toEqual(['L', 'aL', 'ab'])
  })
})

describe('zuivere stoffen', () => {
  it('water: vaste punten', () => {
    expect(WATER.fase(25, 760)).toBe('vloeistof')
    expect(WATER.fase(-10, 760)).toBe('vast')
    expect(WATER.fase(110, 760)).toBe('gas')
    expect(WATER.fase(75, 246)).toBe('gas')
    expect(WATER.fase(65, 246)).toBe('vloeistof')
    expect(Math.abs(WATER.pDamp(25) - 20)).toBeLessThan(3)
  })
  it('water: monitoraat oef 1 (−1 °C, druk van 218 atm naar laag) = vloeibaar → vast → gas', () => {
    expect(fasenLangs({ stof: 'water', soort: 'isotherm', T0: -1, T1: -1, p0: 218 * 760, p1: 1 })).toEqual(['vloeistof', 'vast', 'gas'])
  })
  it('CO₂: 1 atm opwarmen = sublimatie; samendrukken bij −40 °C = condensatie, dan kristallisatie', () => {
    expect(overgangen(fasenLangs({ stof: 'co2', soort: 'isobaar', T0: -100, T1: 20, p0: 1, p1: 1 }))).toEqual(['sublimatie'])
    expect(fasenLangs({ stof: 'co2', soort: 'isotherm', T0: -40, T1: -40, p0: 1, p1: 2000 })).toEqual(['gas', 'vloeistof', 'vast'])
    expect(CO2.fase(-78.5, 1)).toBe('vast')
  })
})

describe('moleculen: afgeleide waarden kloppen met de bron', () => {
  for (const m of MOLECULEN) {
    it(m.naam, () => {
      if (!m.hImpliciet) {
        if (m.sigma !== undefined) expect(telSigma(m)).toBe(m.sigma)
        if (m.pi !== undefined) expect(telPi(m)).toBe(m.pi)
      }
      for (const a of gehybridiseerd(m)) if (a.hyb) expect(hybridisatie(m, a)).toBe(a.hyb)
    })
  }
})

// ---------------- generatoren ----------------
import { mulberry32 } from '../../../../lib/questions'
import samenvatting from '../../inhoud/samenvatting.json'
import type { Moeilijkheid, Opgave } from '../../types'
import { GEN_STRUCTUUR } from './index'

function sectieIds(x: unknown, uit = new Set<string>()): Set<string> {
  if (Array.isArray(x)) x.forEach((y) => sectieIds(y, uit))
  else if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>
    if (typeof o.id === 'string' && /^ch/.test(o.id)) uit.add(o.id)
    Object.values(o).forEach((y) => sectieIds(y, uit))
  }
  return uit
}
const SECTIES = sectieIds(samenvatting)

/** Misvatting-id's uit bronnen/chemie/vragen/MISVATTINGEN*.json (CH1–CH5). */
const MISVATTINGEN = new Set(
  `3d-voor-4s anion-kleiner chi-is-energie debroglie-groter-zwaarder dipjes-vergeten edelgas-hoge-ea edelgas-lage-ie golflengte-frequentie-recht hoge-ie-makkelijk-kation hund-eerst-paren intensiteit-is-fotonenergie interferentie-deeltje knoopvlakken-gelijk-n kwantumgetallen-verwisseld n-bepaalt-vorm negatieve-energie-instabiel ontaarding-overal para-dia-verwisseld pauli-geschonden psi-is-kans puntje-is-elektron straal-chi-verward straal-stijgt-met-z trend-omgekeerd zeff-is-z
  bindingstype-verwisseld chloride-tandpasta fluoride-vervangt-verkeerd-ion groter-ion-hogere-u halogeen-zelfde-effect hoge-u-beter-oplosbaar ionisch-kristal-geleidt lading-factor-twee madelung-massa meer-lading-groter-kation metaalbinding-twee-atomen rooster-dichter-dan-paar
  aghg-eutecticum amalgaam-smelten assen-atoom-massa c-in-elk-metaal defecten-zwakker fasen-vs-microstructuur gamma-verwisseld globale-samenstelling-is-fractie hefboom-verwisseld intermetallisch-molecule karaat-hoger-beter-kroon korrel-snel-groot legering-tussenin min-ag-verwisseld minimum-zilver staal-geheugen sterk-en-vervormbaar tweefasengebied-een-fase uitgloeien-is-afschrikken uitgloeien-sterker
  absorptie-fluorescentie-verward alleen-c-atomen be2plus-bestaat-niet bindingsorde-nul-bestaat bleaching-verwijdert conjugatie-lambda-omgekeerd fluorescentie-kortere-golflengte gebonden-atomen-bepalen-hybridisatie glowstick-fosforescentie h-hybridiseert h2o-lineair hybride-vormt-pi hybridisatie-vanzelf kleur-is-geabsorbeerd lewis-o2-diamagnetisch meervoudige-binding-meerdere-domeinen pi-sterker-dan-sigma pi-vrij-draaien propadieen-vlak resonantie-evenwicht ring-nodig-voor-kleur soepel-molecule-fluoresceert sp-is-p sp3-keten-vlak tekening-is-vlak vrije-paren-vergeten zwart-is-kleur
  dampspanning-hoeveelheid dampspanning-oppervlak ethanol-h-brug groter-altijd-hoger-kookpunt h-brug-vanaf-ch harder-koken-heter inert-gas-partieel koken-breekt-covalent polaire-binding-polair-molecule secundair-bij-ionen snelkookpan-kookt surfactant-verhoogt-sigma temperatuur-celsius vertakking-hoger-kookpunt water-druk-stollen`.split(/\s+/),
)

export function opgaveFouten(o: Opgave, hoofdstuk: string): string[] {
  const f: string[] = []
  const teksten = o.opties.map((x) => x.tekst)
  if (o.opties.length < 4 || o.opties.length > 5) f.push(`${o.opties.length} opties`)
  if (new Set(teksten).size !== teksten.length) f.push(`dubbele optie: ${teksten.join(' | ')}`)
  const nJuist = o.opties.filter((x) => x.juist).length
  if (o.meerdereJuist ? nJuist < 1 : nJuist !== 1) f.push(`${nJuist} juist: ${o.stam}`)
  for (const x of o.opties) {
    if (!x.juist && !x.waarom) f.push(`foute optie zonder waarom: ${x.tekst}`)
    if (x.misvatting && !MISVATTINGEN.has(x.misvatting)) f.push(`onbekende misvatting ${x.misvatting}`)
  }
  if (o.redeneringen.length < 3 || o.redeneringen.length > 4) f.push(`${o.redeneringen.length} redeneringen`)
  if (o.redeneringen.filter((r) => r.juist).length !== 1) f.push('niet precies één juiste redenering')
  if (o.redeneringen.some((r) => !r.juist && !r.waarom)) f.push('foute redenering zonder waarom')
  if (o.stappen.length < 2) f.push('te weinig stappen')
  if (!o.rubriek.length || !o.modelantwoord || !o.bron || !o.variant) f.push('rubriek/modelantwoord/bron/variant ontbreekt')
  if (!SECTIES.has(o.sectie)) f.push(`sectie bestaat niet: ${o.sectie}`)
  if (o.hoofdstuk !== hoofdstuk) f.push(`hoofdstuk ${o.hoofdstuk} ≠ ${hoofdstuk}`)
  const alles = JSON.stringify(o)
  if (/NaN|undefined|Infinity|\[object/.test(alles)) f.push(`onzin in tekst: ${alles.slice(0, 300)}`)
  return f
}

describe('structuurgeneratoren: 500 seeds', () => {
  it('id\'s uniek en in het schema', () => {
    const ids = GEN_STRUCTUUR.map((g) => g.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^ch:gen:[a-z0-9-]+$/)
    for (const g of GEN_STRUCTUUR) expect(SECTIES.has(g.sectie), g.sectie).toBe(true)
  })
  for (const g of GEN_STRUCTUUR) {
    it(g.id, () => {
      const fouten = new Set<string>()
      for (let seed = 1; seed <= 500; seed++) {
        try {
          const o = g.maak(mulberry32(seed), ((seed % 3) + 1) as Moeilijkheid)
          for (const f of opgaveFouten(o, g.hoofdstuk)) fouten.add(`seed ${seed}: ${f}`)
        } catch (e) {
          fouten.add(`seed ${seed}: ${(e as Error).message}`)
        }
      }
      expect([...fouten].slice(0, 8)).toEqual([])
    }, 120000)
  }
})

describe('unieke varianten per hoofdstuk (2000 trekkingen)', () => {
  const tel: Record<string, number> = {}
  for (const h of ['CH1', 'CH2', 'CH3', 'CH4', 'CH5']) {
    const gens = GEN_STRUCTUUR.filter((g) => g.hoofdstuk === h)
    if (!gens.length) continue
    it(h, () => {
      const set = new Set<string>()
      for (let i = 0; i < 2000; i++) {
        const g = gens[i % gens.length]
        const o = g.maak(mulberry32(7919 * i + 13), ((i % 3) + 1) as Moeilijkheid)
        set.add(o.stam + '§' + o.opties.map((x) => x.tekst).sort().join('|'))
      }
      tel[h] = set.size
      console.log(`${h}: ${set.size} unieke varianten uit ${gens.length} generatoren`)
      expect(set.size).toBeGreaterThanOrEqual(200)
    }, 300000)
  }
})

// ---------------- herberekening tegen de cursus ----------------
import { moVan } from './moleculen'
import { MOLECULEN as MOLS } from '../../data/struct/moleculen'
import { telHyb as tH } from '../../data/struct/moltypes'

describe('MO-diagrammen volgens de cursus', () => {
  const tabel: [string, number, number, number][] = [
    // element, lading, bindingsorde, ongepaard
    ['H', 1, 0.5, 1], ['H', 0, 1, 0], ['He', 1, 0.5, 1], ['He', 0, 0, 0], ['Li', 0, 1, 0], ['Be', 0, 0, 0], ['Be', 1, 0.5, 1],
    ['B', 0, 1, 2], ['C', 0, 2, 0], ['N', 0, 3, 0], ['O', 0, 2, 2], ['F', 0, 1, 0], ['Ne', 0, 0, 0], ['O', 1, 2.5, 1], ['O', -1, 1.5, 1],
  ]
  for (const [el, q, bo, ong] of tabel)
    it(`${el}₂ lading ${q}: BO ${bo}, ${ong} ongepaard`, () => {
      const x = moVan(el, q)
      expect(x.bo).toBe(bo)
      expect(x.ongepaard).toBe(ong)
    })
  it('F₂ 8/6, O₂ 8/4, N₂ 8/2 (tabel dia 48–50)', () => {
    expect([moVan('F', 0).bindend, moVan('F', 0).anti]).toEqual([8, 6])
    expect([moVan('O', 0).bindend, moVan('O', 0).anti]).toEqual([8, 4])
    expect([moVan('N', 0).bindend, moVan('N', 0).anti]).toEqual([8, 2])
  })
})

describe('hybridisatie volgens de cursus', () => {
  it('aspartaam heeft 12 sp²-atomen (misvatting alleen-c-atomen)', () => {
    expect(tH(MOLS.find((m) => m.id === 'aspartaam')!, 'sp2')).toBe(12)
  })
})
