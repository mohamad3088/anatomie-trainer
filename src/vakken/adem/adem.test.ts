import { describe, expect, it } from 'vitest'
import { isAdemExamen, maakVraagVoor, vakVan } from '../../lib/vakken'
import { beoordeel, mulberry32 } from '../../lib/questions'
import { TEKENINGEN, VRAGEN_MET_TEKENING, tekeningenVoor } from './data/modellen'
import { AANTAL, FYSIO_PUNTEN, bouwAdemExamen, score, type AdemExamenConfig, type Antwoord } from './examen'
import * as f from './fysica'
import { COMPRESSIE, CYCLUS, GENERATOREN, SPIRO, compressie, contentOpgave, do2Opgave, expiratieDuur, expirogram, gasvergelijking, gaswet, hypoxie, vo2Opgave } from './generatoren'
import { SECTIES } from './inhoud'
import { ADEM_SPECS, OPEN, OUDE_MC, OUDE_OPEN, SPEC_BY_ID, VOORBEELD, VRAGEN, kaartIdVan, maakAdemVraag, oudKaartId } from './kaarten'
import { ADEM_STANDAARD, planAdem } from './opslag'
import type { Grafiek, Opgave } from './types'
import { PANELEN } from './ui/Schema'

const juisteTekst = (o: Opgave) => ('opties' in o && o.opties ? o.opties.find((x) => x.juist)!.tekst : '')

describe('adem: rekenvoorbeelden uit de specificaties', () => {
  it('zuurstofaanbod', () => {
    expect(f.do2(f.hartdebiet(130, 25), f.content(9, 0.8, 50))).toBeCloseTo(320.8, 1)
    expect(Math.round(f.do2(5, f.content(10, 0.9, 70)))).toBe(618)
    expect(Math.round(f.do2(7, f.content(15, 0.95, 80)))).toBe(1363)
    expect(juisteTekst(do2Opgave(mulberry32(1), { hb: 9, sat: 80, po2: 50, hr: 130, sv: 25 }))).toBe('321 mL O₂/min')
    expect(juisteTekst(do2Opgave(mulberry32(1), { hb: 9, sat: 80, po2: 50, hr: 130, sv: 25, zonderHr: true }))).toMatch(/niet berekenen/)
  })
  it('gasvergelijking, ventilatie, helium, vaatweerstand', () => {
    expect(f.pAO2(40)).toBeCloseTo(99.7, 1)
    expect(juisteTekst(gasvergelijking(mulberry32(1), { paco2: 40, fio2: 0.21, pb: 760 }))).toBe('100 mmHg')
    expect(f.va(500, 150, 12)).toBe(4200)
    expect(f.paco2Bij(4.2, 40, 2.1)).toBe(80)
    expect(f.paco2Bij(4.2, 40, 8.4)).toBe(20)
    expect(f.frcHelium(2, 8, 4)).toBe(2)
    expect(f.pvr(15, 8, 5)).toBeCloseTo(1.4)
  })
  it('spirometriepatronen', () => {
    expect([f.tiffeneau(3, 3.7), f.tiffeneau(2.3, 3.4), f.tiffeneau(0.6, 2.7), f.tiffeneau(2.2, 2.4)].map((x) => Math.round(x * 100))).toEqual([81, 68, 22, 92])
    expect(f.patroon(3, 3.7, 3.8)).toBe('normaal')
    expect(f.patroon(2.3, 3.4, 3.8)).toBe('obstructief')
    expect(f.patroon(2.2, 2.4, 4)).toBe('restrictief')
  })
  it('zones van West en hypoxie', () => {
    expect([f.westZone(5, 2, 0), f.westZone(5, 10, 2), f.westZone(0, 10, 5)]).toEqual([1, 2, 3])
    expect(f.hypoxieOorzaak({ paco2: 60, aa: 5, reageertOpO2: true })).toBe('hypoventilatie')
    expect(f.hypoxieOorzaak({ paco2: 35, aa: 40, reageertOpO2: false })).toBe('shunt')
  })
})

describe('adem: generatoren', () => {
  it('hebben vaste unieke id’s en bestaande secties', () => {
    expect(new Set(GENERATOREN.map((g) => g.id)).size).toBe(GENERATOREN.length)
    for (const g of GENERATOREN) {
      expect(g.id).toMatch(/^ad:gen:/)
      expect(SECTIES.has(g.sectie), g.id).toBe(true)
    }
  })
  it('geven bij elke trekking precies één juist antwoord zonder dubbele of kapotte opties', () => {
    for (const g of GENERATOREN)
      for (let seed = 1; seed <= 300; seed++) {
        const o = g.maak(mulberry32(seed))
        const alles = JSON.stringify(o)
        expect(alles, `${g.id} ${seed}`).not.toMatch(/NaN|Infinity|undefined/)
        if (o.matrix) for (const r of o.matrix) {
          expect(r.opties, `${g.id} ${seed} ${r.label}`).toContain(r.juist)
          expect(new Set(r.opties).size).toBe(r.opties.length)
        }
        else {
          expect(o.opties.filter((x) => x.juist), `${g.id} ${seed}`).toHaveLength(1)
          expect(new Set(o.opties.map((x) => x.tekst)).size, `${g.id} ${seed}`).toBe(o.opties.length)
          expect(o.opties.length).toBeGreaterThanOrEqual(3)
        }
      }
  })
})

describe('adem: kaarten', () => {
  it('heeft vaste, unieke id’s', () => {
    expect(new Set(ADEM_SPECS.map((s) => s.id)).size).toBe(ADEM_SPECS.length)
    for (const s of ADEM_SPECS) {
      expect(s.id).toMatch(/^ad:/)
      expect(vakVan(s.id)).toBe('adem')
    }
    expect(SPEC_BY_ID.has('ad:h3-001')).toBe(true)
    expect(OUDE_MC).toHaveLength(64)
    for (const q of OUDE_MC) expect(SPEC_BY_ID.has(oudKaartId(q.id))).toBe(true)
    for (const q of OUDE_OPEN.filter((x) => !x.geenKaart)) expect(SPEC_BY_ID.has(oudKaartId(q.id))).toBe(true)
  })
  it('bouwt van elke kaart een beantwoordbare vraag', () => {
    for (const s of ADEM_SPECS) {
      const v = maakVraagVoor(s, {} as never, { rng: mulberry32(3) })!
      expect(v, s.id).toBeTruthy()
      expect(v.prompt, s.id).toBeTruthy()
      if (v.vorm === 'mc') {
        expect(v.juisteIds, s.id).toHaveLength(1)
        expect(new Set(v.opties!.map((o) => o.tekst)).size, s.id).toBe(v.opties!.length)
      } else if (v.vorm === 'bespreek') expect(v.checklist!.length, s.id).toBeGreaterThan(0)
      else if (v.vorm === 'matrix') for (const r of v.matrix!) expect(r.opties, s.id).toContain(r.juist)
      else if (v.vorm === 'volgorde') expect([...v.items!].sort(), s.id).toEqual([...v.juisteVolgorde!].sort())
      else expect(v.antwoordTekst, s.id).toBeTruthy()
      if (v.lees) expect(SECTIES.has(v.lees.sectie), s.id).toBe(true)
    }
  })
  it('weegt de puntenlijst bij het afvinken', () => {
    const open = OPEN.find((o) => new Set(o.puntenlijst.map((p) => p.gewicht)).size > 1)!
    const v = maakAdemVraag(SPEC_BY_ID.get(kaartIdVan(open.id))!)!
    const gehaald = v.checklist!.map((_, i) => i === 0)
    const totaal = open.puntenlijst.reduce((n, p) => n + p.gewicht, 0)
    expect(beoordeel(v, { soort: 'checklist', gehaald }).punten).toBeCloseTo(open.puntenlijst[0].gewicht / totaal)
  })
  it('heeft voor elke modeltekening een bestaande vraag', () => {
    const ids = new Set([...OPEN.map((o) => o.id), ...OUDE_OPEN.map((o) => o.id)])
    for (const id of VRAGEN_MET_TEKENING) expect(ids.has(id), id).toBe(true)
    for (const namen of VRAGEN_MET_TEKENING.map((id) => tekeningenVoor(id))) for (const n of namen) expect(TEKENINGEN[n].length).toBeGreaterThan(0)
  })
  it('plant zonder examendatum gewoon nieuwe kaarten', () => {
    expect(planAdem(ADEM_STANDAARD, new Map()).volgorde.length).toBeGreaterThan(0)
  })
  it('bevat de bronbank', () => {
    expect(VRAGEN.length).toBeGreaterThan(1200)
    expect(VOORBEELD).toHaveLength(61)
  })
})

describe('adem: proefexamen', () => {
  const cfg: AdemExamenConfig = { vak: 'adem', duurMin: 120, delen: 'alles' }
  it('volgt de examenvorm en herhaalt geen vraag', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const items = bouwAdemExamen(cfg, mulberry32(seed))
      for (const d of ['mc', 'fysio', 'morfo'] as const) expect(items.filter((x) => x.deel === d), `${seed} ${d}`).toHaveLength(AANTAL[d])
      expect(new Set(items.map((x) => x.kaartId)).size).toBe(items.length)
      expect(items.filter((x) => x.deel === 'fysio').map((x) => x.punten)).toEqual(FYSIO_PUNTEN)
      expect(new Set(items.filter((x) => x.deel === 'morfo').map((x) => x.hoofdstuk)).size).toBe(4)
      for (const x of items) {
        const v = maakAdemVraag(SPEC_BY_ID.get(x.kaartId)!, { rng: mulberry32(seed) })!
        expect(v.vorm).toBe(x.deel === 'mc' ? 'mc' : 'bespreek')
      }
    }
  })
  it('scoort met giscorrectie en niet onder nul', () => {
    const mc = (juist: boolean, n: number): Antwoord[] => Array.from({ length: n }, () => ({ deel: 'mc', punten: 1, juist, blanco: false }))
    expect(score(mc(true, 15)).totaal).toBe(20)
    expect(score(mc(false, 15)).mc).toBe(0)
    expect(score([...mc(true, 9), ...mc(false, 6)]).mc).toBe(7)
    const open: Antwoord[] = [{ deel: 'fysio', punten: 20, juist: false, blanco: false, aandeel: 0.5 }]
    expect(score(open).fysio).toBe(10)
    expect(isAdemExamen({ config: cfg })).toBe(true)
  })
})

describe('adem: generatorwaarden zijn fysiologisch mogelijk', () => {
  const trekkingen = (maak: (rng: () => number) => Opgave, n = 1500) => Array.from({ length: n }, (_, i) => maak(mulberry32(i + 1)))
  const getallen = (o: Opgave) => ('opties' in o && o.opties ? o.opties.map((x) => Number(x.tekst.split(' ')[0].replace('−', '-').replace(',', '.'))).filter(Number.isFinite) : [])

  it('geen negatieve partiële drukken en een leefbare PaO₂', () => {
    for (const o of [...trekkingen(gaswet), ...trekkingen(gasvergelijking)]) {
      expect(Math.min(...getallen(o)), o.vraag).toBeGreaterThan(0)
      const gemeten = /gemeten PaO₂ is (\S+) mmHg/.exec(o.vraag)?.[1]
      if (gemeten) expect(Number(gemeten), o.vraag).toBeGreaterThanOrEqual(30)
      else if (/alveolaire PO₂\?/.test(o.vraag)) expect(Number(juisteTekst(o).split(' ')[0]), o.vraag).toBeGreaterThanOrEqual(30)
    }
  })
  it('vraagt alleen naar de oorzaak van hypoxemie bij PaO₂ onder 60', () => {
    for (const o of trekkingen(hypoxie)) expect(Number(/PaO₂ (\d+) mmHg/.exec(o.vraag)![1]), o.vraag).toBeLessThan(60)
  })
  it('laat de druk in de luchtweg richting mond naar de atmosfeer gaan, in vraag en tekening', () => {
    for (const [i, c] of [COMPRESSIE.inspiratie, COMPRESSIE.expiratie, COMPRESSIE.lippen].entries()) {
      const lucht = c.lucht.map(Math.abs)
      expect([...lucht].sort((a, b) => b - a), c.naam).toEqual(lucht)
      expect(PANELEN[i].punten.map((x) => Number(x.replace('−', '-')))).toEqual([...c.lucht])
    }
    for (const o of trekkingen(compressie, 200)) {
      if (/inademing.*Dicht bij de alveool/.test(o.vraag)) expect(juisteTekst(o)).toContain('+8')
    }
  })
  it('houdt saturatie en PaO₂ samen op de curve en de extractie binnen de grenzen', () => {
    for (const o of [...trekkingen(contentOpgave), ...trekkingen(do2Opgave)]) {
      const sat = Number(/(?:saturatie|SaO₂) (\d+) %/.exec(o.vraag)![1])
      const po2 = Number(/PaO₂ (\d+) mmHg/.exec(o.vraag)![1])
      expect(Math.abs(f.hill(po2) - sat), o.vraag).toBeLessThan(8)
    }
    for (const o of trekkingen(vo2Opgave)) {
      if (!/extractie/.test(o.vraag)) continue
      expect(Number(juisteTekst(o).split(' ')[0]), o.vraag).toBeLessThanOrEqual(75)
      expect(Math.max(...getallen(o)), o.vraag).toBeLessThanOrEqual(100)
      expect('opties' in o && o.opties!.every((x) => x.tekst.endsWith('%'))).toBe(true)
    }
  })
  it('tekent een expirogram dat op de FVC uitkomt', () => {
    for (const [fev1, fvc] of SPIRO) {
      const p = expirogram('x', fev1, fvc, false, expiratieDuur(fev1, fvc)).punten
      expect(p[10][1]).toBeCloseTo(fev1, 1)
      expect(p.at(-1)![1]).toBeGreaterThanOrEqual(0.975 * fvc)
    }
    expect(f.patroon(3, 4, 4)).toBe('obstructief')
  })
})

describe('adem: modeltekeningen en oude vragen', () => {
  it('tekent in de ademcyclus de waarden van moment A tot D', () => {
    const waarde = (deel: number, t: number) => (TEKENINGEN.cyclus[deel] as Grafiek).reeksen[0].punten.find(([x]) => x === t)![1]
    CYCLUS.forEach((m, t) => {
      expect(waarde(0, t), `volume ${m.kort}`).toBeCloseTo(m.volume)
      expect(waarde(1, t), `P_A ${m.kort}`).toBeCloseTo(m.pa)
      expect(waarde(2, t), `P_IP ${m.kort}`).toBeCloseTo(m.pip)
      expect(waarde(3, t), `P_TP ${m.kort}`).toBeCloseTo(m.pa - m.pip)
    })
  })
  it('maakt geen kaart zonder afvinkbaar punt of met een ontbrekende foto', () => {
    for (const q of OUDE_OPEN) {
      expect(SPEC_BY_ID.has(oudKaartId(q.id)), q.id).toBe(!q.geenKaart)
      if (q.geenKaart) continue
      const v = maakAdemVraag(SPEC_BY_ID.get(oudKaartId(q.id))!)!
      expect(v.checklist!.map((c) => c.tekst).join(' '), q.id).not.toMatch(/geen basis|niet in de (samenvatting|huidige|dia)|buiten de huidige/i)
      expect(v.prompt, q.id).not.toMatch(/afbeelding|foto|diagram|Spirogram: wat|Pijl naar/i)
    }
  })
  it('rekent bij betwiste of omstreden vragen geen antwoord juist of fout', () => {
    const q = OUDE_MC.find((x) => x.id === 'OV-MC-022')!
    expect(q.kaart!.opties.find((o) => o.juist)!.tekst).toContain('zeer lage bloeddoorstroming')
    for (const id of ['OV-MC-023', 'OV-MC-043']) expect(OUDE_MC.find((x) => x.id === id)!.kaart, id).toBeUndefined()
    for (const s of ADEM_SPECS.filter((x) => x.kaartSoort === 'oud')) {
      const v = maakAdemVraag(s)!
      if (v.vorm === 'mc') expect(v.teControleren ?? '', s.id).not.toMatch(/\b[A-H]\b[)/]|\b[A-H] volgens/)
    }
  })
})
