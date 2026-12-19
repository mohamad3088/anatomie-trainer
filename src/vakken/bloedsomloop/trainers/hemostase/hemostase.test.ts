// Tests van de trainer 'hemostase': contract over 300 seeds, waarheidstabellen tegen de samenvatting (elk feit
// met sectie), compatibiliteit uit antigeenlogica = tabel, en onafhankelijke herberekening van de antwoorden.
import { describe, expect, it } from 'vitest'
import { SECTIES } from '../../inhoud'
import { mulberry32 } from '../basis'
import { testAlleGeneratoren, testGenerator } from '../testhulp'
import type { Generator, MCAntwoord, Opgave } from '../types'
import { BLOEDGROEPEN, erysAboVan, erysOk, lijstTekst, plasmaAboVan, TABEL_SAMENVATTING, VOLGORDE_TEKST, type ABO } from './data/bloed'
import { KNOOP, KNOPEN, PIJLEN, TEST_MEET } from './data/cascade'
import { MIDDEL, MIDDELEN, SITUATIES } from './data/middelen'
import { FACTOR_TEKORTEN, STOORNIS, STOORNISSEN, testVoorKnoop, testVoorStoornis } from './data/stoornissen'
import { GENERATOREN, generatorenVoor, inZin, INSTELLINGEN } from './generatoren'

/** Platte tekst van een sectie (zonder markdown-sterretjes). */
function tekst(id: string): string {
  const s = SECTIES.get(id)
  if (!s) throw new Error(`sectie ${id} bestaat niet`)
  return JSON.stringify(s.blokken).replace(/\*/g, '').replace(/\\"/g, '"')
}
/** Rijen van de eerste tabel in een sectie (zonder sterretjes). */
function tabel(id: string): string[][] {
  const b = SECTIES.get(id)!.blokken.find((x) => x.t === 'tabel')
  if (!b || b.t !== 'tabel') throw new Error(`geen tabel in ${id}`)
  return b.rijen.map((r) => r.map((c) => c.replace(/\*/g, '').trim()))
}
const G = (naam: string) => GENERATOREN.find((g) => g.naam === naam) as Generator
const juisteTekst = (o: Opgave) => (o as unknown as MCAntwoord).opties[(o as unknown as MCAntwoord).juist].tekst

describe('contract', () => {
  testAlleGeneratoren(GENERATOREN)
  it('16 generatoren met unieke namen die met hemo- beginnen', () => {
    expect(GENERATOREN).toHaveLength(16)
    expect(new Set(GENERATOREN.map((g) => g.naam)).size).toBe(16)
    for (const g of GENERATOREN) expect(g.naam.startsWith('hemo-')).toBe(true)
  })
  it('instellingen verwijzen naar bestaande generatoren; de gevraagde waarden bestaan', () => {
    for (const [k, namen] of Object.entries(INSTELLINGEN)) for (const n of namen) expect(GENERATOREN.some((g) => g.naam === n), `${k} → ${n}`).toBe(true)
    for (const k of ['cascade', 'middel', 'test', 'bloedgroep', 'bloedcellen', 'fibrinolyse']) expect(INSTELLINGEN[k]).toBeDefined()
    expect(generatorenVoor('bloedgroep').map((g) => g.naam)).toEqual(['hemo-bloedgroep-ontvangen', 'hemo-bloedgroep-compatibel'])
    expect(generatorenVoor('hematopoëse').map((g) => g.naam)).toEqual(['hemo-hematopoese'])
    expect(generatorenVoor('situatie')).toHaveLength(1)
    expect(generatorenVoor('hemo-volgorde')).toHaveLength(1)
    expect(generatorenVoor('onzin')).toBe(GENERATOREN)
    expect(generatorenVoor(null)).toBe(GENERATOREN)
  })
})

describe('waarheidstabel tegen de samenvatting', () => {
  it('cascade: knopen en pijlen kloppen, elke sectie bestaat', () => {
    expect(new Set(KNOPEN.map((k) => k.label.toLowerCase())).size).toBe(KNOPEN.length)
    for (const k of KNOPEN) expect(SECTIES.has(k.sectie), k.id).toBe(true)
    for (const p of PIJLEN) expect(KNOOP[p.van] && KNOOP[p.naar], `${p.van}→${p.naar}`).toBeTruthy()
    // PT en aPTT volgens de tabel van de labotesten
    const meten = tekst('bl16-de-stolling-meten')
    expect(meten).toContain('factor VII, X, V, II, fibrinogeen')
    expect(meten).toContain('XII, XI, IX, VIII')
    expect(TEST_MEET.PT).toEqual(['tf', 'x', 'va', 'ii', 'fibrine'])
  })

  // [middel, sectie, fragmenten die in die sectie moeten staan]
  const BEWIJS: [string, string, string[]][] = [
    ['aspirine', 'bl16-antiaggregantia-antiplaatjesmiddelen', ['remt cyclo-oxygenase (COX)', 'geen tromboxaan A₂', 'irreversibel']],
    ['clopidogrel', 'bl16-antiaggregantia-antiplaatjesmiddelen', ['clopidogrel', 'P2Y12', '6 u']],
    ['ticagrelor', 'bl16-antiaggregantia-antiplaatjesmiddelen', ['ticagrelor', 'reversibel', '2 u']],
    ['gp2b3a-remmer', 'bl16-antiaggregantia-antiplaatjesmiddelen', ['fibrinogeenreceptor', 'intraveneus', 'minuten']],
    ['ufh', 'bl16-heparines', ['antitrombine', 'aPTT', 'protamine', 'IV', 'niet renaal']],
    ['lmwh', 'bl16-heparines', ['subcutaan', 'vooral Xa', 'protamine maar gedeeltelijk']],
    ['fondaparinux', 'bl16-heparines', ['alleen Xa', 'geen HIT', 'geen']],
    ['vka', 'bl16-vitamine-k-antagonisten-vka-coumarines', ['VKOR', 'II, VII, IX en X', 'PT/INR', 'dagen']],
    ['xa-remmer', 'bl16-doac-s-directe-orale-anticoagulantia', ['factor Xa', 'geen monitoring', 'niet bij mechanische kunstkleppen']],
    ['dabigatran', 'bl16-doac-s-directe-orale-anticoagulantia', ['trombine (dabigatran)']],
    ['rtpa', 'bl16-trombolytica', ['rt-PA', 'fibrinespecifiek', '3–4 minuten']],
  ]
  for (const [id, sectie, fr] of BEWIJS) {
    it(`middel ${id}: ${sectie}`, () => {
      expect(MIDDEL[id].sectie).toBe(sectie)
      const t = tekst(sectie)
      for (const f of fr) expect(t, f).toContain(f)
    })
  }

  it('overzichtstabel van de anticoagulantia (onafhankelijk overgetypt)', () => {
    const t = tekst('bl16-overzicht-van-de-anticoagulantia')
    const rij = (k: string) => tabel('bl16-overzicht-van-de-anticoagulantia').find((r) => r[0] === k)!.slice(1)
    expect(rij('Monitoring')).toEqual(['aPTT', 'niet nodig', 'PT (INR)', 'niet nodig'])
    expect(rij('Toediening')).toEqual(['IV', 'SC', 'oraal', 'oraal'])
    for (const f of ['idarucizumab', 'andexanet']) expect(t).toContain(f)
    const verwacht: Record<string, [string, string, string]> = {
      ufh: ['aPTT', 'IV', 'minuten'], lmwh: ['geen', 'SC', 'uren'], vka: ['PT/INR', 'oraal', 'dagen'], 'xa-remmer': ['geen', 'oraal', 'uren'], dabigatran: ['geen', 'oraal', 'uren'],
    }
    for (const [id, [mon, toe, sn]] of Object.entries(verwacht)) {
      expect([MIDDEL[id].monitoring, MIDDEL[id].toediening, MIDDEL[id].snelheid], id).toEqual([mon, toe, sn])
    }
    expect(MIDDEL.ufh.antidotum).toBe('protamine')
    expect(MIDDEL.dabigatran.antidotum).toBe('idarucizumab')
    expect(MIDDEL.fondaparinux.antidotum).toBe('geen')
  })

  it('aangrijpingspunten in de cascade', () => {
    const k = Object.fromEntries(MIDDELEN.map((m) => [m.id, m.knoop]))
    expect(k).toMatchObject({ aspirine: 'cox', clopidogrel: 'p2y12', ticagrelor: 'p2y12', 'gp2b3a-remmer': 'gp2b3a', ufh: 'at', lmwh: 'at', fondaparinux: 'at', vka: 'vitk', 'xa-remmer': 'x', dabigatran: 'ii', rtpa: 'tpa' })
    for (const m of MIDDELEN) { expect(m.treft).toContain(m.knoop); for (const t of m.treft) expect(KNOOP[t], `${m.id}: ${t}`).toBeDefined() }
  })

  it('situaties: klassiekers uit Z2 en elke sectie bestaat', () => {
    const s = Object.fromEntries(SITUATIES.map((x) => [x.id, x.juist]))
    expect(s).toMatchObject({ hartlong: 'ufh', oraal: 'xa-remmer', oplossen: 'rtpa', plaatjesremmer: 'aspirine', klep: 'vka' })
    for (const x of SITUATIES) {
      expect(SECTIES.has(x.sectie)).toBe(true)
      expect(Object.keys(x.afleiders)).not.toContain(x.juist)
      for (const a of Object.keys(x.afleiders)) expect(MIDDEL[a], a).toBeDefined()
    }
    // geen tweede juist antwoord tussen de afleiders
    expect(Object.keys(SITUATIES.find((x) => x.id === 'oraal')!.afleiders)).not.toContain('dabigatran')
    expect(Object.keys(SITUATIES.find((x) => x.id === 'overbruggen')!.afleiders)).not.toContain('ufh')
    expect(Object.keys(SITUATIES.find((x) => x.id === 'hartlong')!.afleiders)).not.toContain('lmwh')
  })

  it('stoornissen: neiging, test en sectie', () => {
    for (const s of STOORNISSEN) expect(SECTIES.has(s.sectie), s.id).toBe(true)
    expect(STOORNIS['hemofilie-a']).toMatchObject({ knoop: 'viii', neiging: 'bloeding' })
    expect(STOORNIS['hemofilie-b']).toMatchObject({ knoop: 'ix', neiging: 'bloeding' })
    for (const id of ['factor-v-leiden', 'proteine-c', 'proteine-s', 'antitrombine', 'trombocytose']) expect(STOORNIS[id].neiging, id).toBe('trombose')
    expect(testVoorStoornis(STOORNIS['hemofilie-a'])).toBe('aPTT')
    expect(testVoorStoornis(STOORNIS.cirrose)).toBe('PT/INR')
    expect(tekst('bl16-amplificatie')).toContain('hemofilie A = tekort aan factor VIII')
    expect(tekst('bl16-de-natuurlijke-antistolling')).toContain('hemofilie A')
    expect(tekst('bl16-de-stolling-meten')).toContain('levercirrose')
    // test afgeleid uit de pathway, onafhankelijk opnieuw
    const intr = ['xii', 'xi', 'ix', 'viii'], extr = ['tf'], gem = ['x', 'va', 'ii', 'fibrine']
    for (const f of FACTOR_TEKORTEN) {
      const v = intr.includes(f.knoop) ? 'aPTT' : extr.includes(f.knoop) ? 'PT/INR' : gem.includes(f.knoop) ? 'beide' : '?'
      expect(testVoorKnoop(f.knoop), f.naam).toBe(v)
    }
  })
})

describe('bloedgroepen: antigeenlogica = tabel van de samenvatting', () => {
  it('ABO zoals de tabel', () => {
    for (const abo of VOLGORDE_TEKST) expect([...erysAboVan(abo)].sort()).toEqual([...TABEL_SAMENVATTING[abo]].sort())
    // de tabel zelf uit samenvatting.json gelezen
    for (const [ontv, van] of tabel('bl15-bloedgroepen').slice(1)) {
      if (!VOLGORDE_TEKST.includes(ontv as ABO)) continue
      const groepen = van.replace(/\(.*\)/, '').replace('alleen', '').split(/,| en /).map((x) => x.trim()).filter(Boolean)
      expect([...erysAboVan(ontv as ABO)].sort(), ontv).toEqual(groepen.sort())
    }
  })
  it('rhesus en de voorbeelden uit oude examens', () => {
    const g = (s: string) => BLOEDGROEPEN.find((x) => `${x.abo}${x.rh ? '+' : '-'}` === s)!
    const van = (o: string) => BLOEDGROEPEN.filter((d) => erysOk(d, g(o))).map((d) => `${d.abo}${d.rh ? '+' : '-'}`).sort()
    expect(van('O+')).toEqual(['O+', 'O-'])
    expect(van('AB-')).toEqual(['A-', 'AB-', 'B-', 'O-'])
    expect(van('AB+')).toHaveLength(8)
    expect(van('A+')).toEqual(['A+', 'A-', 'O+', 'O-'])
    // onafhankelijk: brute kracht over alle 64 paren
    for (const d of BLOEDGROEPEN) for (const o of BLOEDGROEPEN) {
      const ag = new Set([...(d.abo.includes('A') ? ['A'] : []), ...(d.abo.includes('B') ? ['B'] : []), ...(d.rh ? ['D'] : [])])
      const eigen = new Set([...(o.abo.includes('A') ? ['A'] : []), ...(o.abo.includes('B') ? ['B'] : []), ...(o.rh ? ['D'] : [])])
      expect(erysOk(d, o)).toBe([...ag].every((x) => eigen.has(x)))
    }
  })
  it('plasma is het spiegelbeeld (afgeleid)', () => {
    expect(plasmaAboVan('O')).toEqual(['A', 'B', 'AB', 'O'])
    expect(plasmaAboVan('AB')).toEqual(['AB'])
    expect(plasmaAboVan('A')).toEqual(['A', 'AB'])
  })
  it('opgaven: juiste optie = onafhankelijke herberekening', () => {
    const lijst = testGenerator(G('hemo-bloedgroep-ontvangen'), 300)
    for (const o of lijst) {
      const m = /bloedgroep (O|A|B|AB)( rhesus (positief|negatief))? (rode bloedcellen|plasma)/.exec(o.vraag)!
      const abo = m[1] as ABO
      const rh = m[3]
      const sets: Record<ABO, string[]> = { O: ['O'], A: ['A', 'O'], B: ['B', 'O'], AB: ['A', 'B', 'AB', 'O'] }
      const plasmaSets: Record<ABO, string[]> = { O: ['A', 'B', 'AB', 'O'], A: ['A', 'AB'], B: ['B', 'AB'], AB: ['AB'] }
      const set = (m[4] === 'plasma' ? plasmaSets : sets)[abo] as ABO[]
      const verwacht = lijstTekst(set) + (rh ? (rh === 'positief' ? ', rhesus positief en negatief' : ', alleen rhesus negatief') : '')
      expect(juisteTekst(o), o.vraag).toBe(verwacht)
    }
    for (const o of testGenerator(G('hemo-bloedgroep-compatibel'), 300)) {
      const m = /iemand met (O|A|B|AB) rhesus (positief|negatief) rode bloedcellen geven aan iemand met (O|A|B|AB) rhesus (positief|negatief)/.exec(o.vraag)
      if (!m) continue
      const aboOk = m[1] === 'O' || m[3] === 'AB' || m[1] === m[3]
      const rhOk = m[2] === 'negatief' || m[4] === 'positief'
      const v = aboOk && rhOk ? 'ja' : !aboOk && !rhOk ? 'nee, door ABO én rhesus' : !aboOk ? 'nee, door het ABO-systeem' : 'nee, door het rhesussysteem'
      expect(juisteTekst(o), o.vraag).toBe(v)
    }
  })
})

describe('herberekening van de andere generatoren', () => {
  it('cascade-middel: aangeklikte knoop = knoop van het genoemde middel', () => {
    for (const o of testGenerator(G('hemo-cascade-middel'), 300)) {
      const md = MIDDELEN.find((m) => o.vraag.includes(`Waar grijpt ${inZin(m.naam)} in?`))!
      expect(o.vorm === 'aanklik' && o.juist).toBe(md.knoop)
    }
  })
  it('cascade-tekort: knoop van de stoornis', () => {
    for (const o of testGenerator(G('hemo-cascade-tekort'), 300)) {
      expect(o.vorm).toBe('aanklik')
      const s = STOORNISSEN.find((x) => o.uitleg.startsWith(`${x.naam}:`))!
      expect(o.vorm === 'aanklik' && o.juist).toBe(s.knoop)
    }
  })
  it('test: hemofilie → aPTT, VII → PT, X → beide, opvolgen UFH → aPTT en VKA → PT/INR', () => {
    for (const o of testGenerator(G('hemo-test'), 300)) {
      const j = juisteTekst(o)
      if (/hemofilie [ABC]/.test(o.vraag)) expect(j).toBe('aPTT')
      if (o.vraag.includes('tekort aan factor VII?')) expect(j).toBe('PT/INR')
      if (o.vraag.includes('tekort aan factor X?') || o.vraag.includes('fibrinogeen?')) expect(j).toBe('beide')
      if (o.vraag.includes('volg je ongefractioneerde')) expect(j).toBe('aPTT')
      if (o.vraag.includes('volg je vitamine K-antagonist')) expect(j).toBe('PT/INR')
      if (/volg je (laagmoleculair|directe|dabigatran|fondaparinux)/.test(o.vraag)) expect(j).toBe('geen monitoring nodig')
    }
  })
  it('neiging: hemofilie A is nooit trombose', () => {
    for (const o of testGenerator(G('hemo-neiging'), 300)) {
      if (o.vraag.startsWith('Hemofilie A')) expect(juisteTekst(o)).toBe('bloedingsneiging')
      if (o.vraag.includes('zeker niet')) expect(juisteTekst(o)).toBe('Hemofilie A')
      const s = STOORNISSEN.find((x) => o.vraag.startsWith(`${x.naam} (`))
      if (s) expect(juisteTekst(o)).toBe(s.neiging === 'trombose' ? 'tromboseneiging' : 'bloedingsneiging')
    }
  })
  it('situatie: juist middel uit de tabel', () => {
    for (const o of testGenerator(G('hemo-situatie'), 300)) {
      const s = SITUATIES.find((x) => x.tekst === o.vraag)
      expect(juisteTekst(o)).toBe(s ? MIDDEL[s.juist].naam : 'vitamine K')
    }
  })
  it('plasma tegenover serum: stollingsfactoren alleen in plasma, albumine in beide', () => {
    for (const o of testGenerator(G('hemo-plasma-serum'), 300)) {
      if (o.vraag === 'Waar vind je fibrinogeen?') expect(juisteTekst(o)).toBe('alleen in plasma')
      if (o.vraag === 'Waar vind je albumine?') expect(juisteTekst(o)).toBe('in plasma en in serum')
      if (o.vraag.includes('aan te vullen')) expect(juisteTekst(o)).toBe('plasma')
      expect(juisteTekst(o)).not.toBe('alleen in serum')
    }
  })
  it('bloedvolume = 8 % van het gewicht; voorbeeld 110 kg ≈ 8,8 l (Z2: ≈ 8 l)', () => {
    const o = G('hemo-bloedvolume').maak(mulberry32(1), 1)
    expect(o.vorm).toBe('getal')
    for (const x of testGenerator(G('hemo-bloedvolume'), 300)) {
      const kg = Number(/weegt (\d+) kg/.exec(x.vraag)![1])
      expect(x.vorm === 'getal' && x.juist).toBeCloseTo(kg * 0.08, 6)
    }
    expect(110 * 0.08).toBeCloseTo(8.8)
    expect(tekst('bl15-wat-is-bloed')).toContain('8% van het lichaamsgewicht')
  })
  it('hematocriet: volume rode bloedcellen / totaal; volumes uit Hct × V', () => {
    for (const o of testGenerator(G('hemo-hematocriet'), 300)) {
      const c = /centrifugeer je (\d+) ml bloed.*Onderaan liggen ([\d,]+) ml/.exec(o.vraag.replace(/\n/g, ' '))
      if (c && o.vorm === 'getal') expect(o.juist).toBeCloseTo((100 * Number(c[2].replace(',', '.'))) / Number(c[1]), 0)
      const h = /hematocriet is (\d+) %/.exec(o.vraag)
      if (h && o.vorm === 'getal' && o.stappen) {
        const kg = Number(/weegt (\d+) kg/.exec(o.stappen[0].vraag)![1])
        const v = kg * 0.08
        const verwacht = o.vraag.includes('plasma') ? v * (1 - Number(h[1]) / 100) : (v * Number(h[1])) / 100
        expect(o.juist).toBeCloseTo(verwacht, 1)
      }
    }
  })
  it('hematopoëse, fibrinolyse, antistolling en volgorde: contract', () => {
    for (const n of ['hemo-hematopoese', 'hemo-fibrinolyse', 'hemo-antistolling', 'hemo-volgorde', 'hemo-middel-eigenschap', 'hemo-cascade-speler']) testGenerator(G(n), 300, { minVerschillend: 5 })
  })
  it('elke opgave verwijst naar een H15- of H16-sectie', () => {
    for (const g of GENERATOREN) for (let s = 1; s <= 60; s++) for (const m of [1, 2, 3] as const) expect(g.maak(mulberry32(s), m).sectie).toMatch(/^bl1[56]-/)
  })
})

describe('controle 19/12', () => {
  it('een klasse van middelen krijgt "een" in de zin', () => {
    expect(inZin(MIDDEL['xa-remmer'].naam)).toMatch(/^een directe Xa-remmer/)
    expect(inZin(MIDDEL.vka.naam)).toMatch(/^een vitamine K-antagonist/)
    expect(inZin(MIDDEL.clopidogrel.naam)).toBe('clopidogrel')
  })

  it('een situatie noemt de groep van het juiste middel niet als er maar één middel van die groep tussen de opties staat', () => {
    const groepWoord = { antiaggregans: 'plaatjesremmer', anticoagulans: 'anticoagulans', fibrinolyticum: 'fibrinolyticum' } as const
    for (const s of SITUATIES) {
      const groep = MIDDEL[s.juist].groep
      const zelfde = Object.keys(s.afleiders).filter((id) => MIDDEL[id].groep === groep).length
      if (zelfde === 0) expect(s.tekst.toLowerCase(), s.id).not.toContain(groepWoord[groep])
    }
  })

  it('bloedvolume: de uitleg geeft bij 70 kg hetzelfde als 0,08 × gewicht (5,6 l)', () => {
    const g = GENERATOREN.find((x) => x.naam === 'hemo-bloedvolume')!
    for (let s = 1; s <= 50; s++) expect(g.maak(mulberry32(s), 1).uitleg).not.toContain('5–5,5')
  })
})
