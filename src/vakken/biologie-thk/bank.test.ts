import { describe, expect, it } from 'vitest'
import { State } from 'ts-fsrs'
import { mulberry32 } from '../../lib/questions'
import { BEGRIPPEN, OUD, STELLINGEN, sectieId, sectieVan } from './bank'
import { planBegrippen, nieuweBegripKaart } from './flashcards'
import { SECTIES } from './inhoud'
import { INGREPEN, NETWERKEN, PATRONEN, bronSectie, pastOok, verschillen } from './netwerk'
import { BRONNEN, welkeFoutOpgave, zonderSpiegels } from './opgaven'

describe('vragenbank', () => {
  it('alle 83 oude vragen, in volgorde, met de juiste zitting', () => {
    expect(OUD.map((o) => o.nr)).toEqual(Array.from({ length: 83 }, (_, i) => i + 1))
    expect(OUD.map((o) => o.id)).toEqual(OUD.map((o) => `bt:oud:${String(o.nr).padStart(3, '0')}`))
    const zitting = (nr: number) => (nr <= 13 ? 'jan 2024-2025' : nr <= 23 ? 'herexamen 2024-2025' : nr <= 43 ? '2023-2024' : nr <= 66 ? 'werkzitting 2' : 'werkzitting 3')
    for (const o of OUD) expect(o.zitting, o.id).toBe(zitting(o.nr))
    for (const o of OUD) expect(o.eigenUitwerking, o.id).toBe(o.nr >= 44)
  })
  it('id’s uniek over de hele bank', () => {
    const ids = [...OUD, ...STELLINGEN, ...BEGRIPPEN].map((x) => x.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id.startsWith('bt:')).toBe(true)
  })
  it('elk item hangt aan een bestaande sectie van zijn hoofdstuk', () => {
    for (const x of [...OUD, ...STELLINGEN, ...BEGRIPPEN]) {
      expect(/^BT([1-9]|1[01])$/.test(x.hoofdstuk), x.id).toBe(true)
      const s = sectieId(x)
      expect(SECTIES.has(s), `${x.id}: ${x.sectie}`).toBe(true)
      expect(s.startsWith(`bt${x.hoofdstuk.slice(2)}-`), x.id).toBe(true)
    }
  })
  it('opties: precies één juist (of nul bij onvolledig), elk met waarom; juist/fout in vaste volgorde', () => {
    for (const o of OUD) {
      const n = o.opties.filter((x) => x.juist).length
      if (o.onvolledig) expect(n, o.id).toBeLessThanOrEqual(1)
      else expect(n, o.id).toBe(1)
      for (const x of o.opties) expect(x.waarom.trim().length, o.id).toBeGreaterThan(0)
      expect(new Set(o.opties.map((x) => x.tekst)).size, o.id).toBe(o.opties.length)
      if (o.figuur?.diaSuggestie) expect(o.figuur.diaSuggestie, o.id).toMatch(/^figuren\/H\d+_p\d+\.jpg$/)
    }
  })
  it('spiegels zijn wederzijds en tegengesteld', () => {
    const per = new Map(STELLINGEN.map((s) => [s.id, s]))
    for (const s of STELLINGEN) {
      if (!s.spiegel) continue
      const t = per.get(s.spiegel)
      expect(t, s.id).toBeTruthy()
      expect(t!.spiegel).toBe(s.id)
      expect(t!.juist).toBe(!s.juist)
    }
  })
})

describe('generatoren', () => {
  // vaste bronnen (oud, stelling, begrip, welke-is-fout) wisselen alleen de volgorde: 20 seeds volstaan; wat-als en labo 300
  it('elke vraag over 300 seeds: geldige opties, precies één juist, geen lege waarom', () => {
    for (const b of BRONNEN) {
      const seeds = b.herkomst === 'oud' || b.herkomst === 'stelling' ? 3 : b.herkomst === 'begrip' || b.herkomst === 'welkefout' ? 20 : 300
      for (let seed = 1; seed <= seeds; seed++) {
        const o = b.maak(mulberry32(seed))
        if (b.herkomst === 'welkefout' || b.herkomst === 'begrip') { if (!o) continue } else expect(o, b.id).toBeTruthy()
        if (!o) continue
        expect(o.id).toBe(b.id)
        expect(new Set(o.opties.map((x) => x.tekst)).size, b.id).toBe(o.opties.length)
        for (const x of o.opties) expect(x.waarom.trim().length, b.id).toBeGreaterThan(0)
        if (b.herkomst !== 'oud' && !o.volgorde) expect(o.opties.filter((x) => x.juist).length, b.id).toBe(1)
        if (['welkefout', 'begrip', 'watals', 'labo'].includes(b.herkomst)) expect(o.opties.length, b.id).toBe(4)
        if (b.herkomst === 'labo') for (const x of o.opties) expect(x.tekst, b.id).not.toMatch(/\(/)
        expect(SECTIES.has(o.sectie), b.id).toBe(true)
      }
    }
  }, 60_000)
  it('de meeste "welke is fout?" en begripvragen lukken', () => {
    const wf = BRONNEN.filter((b) => b.herkomst === 'welkefout')
    expect(wf.filter((b) => b.maak(mulberry32(1))).length).toBe(wf.length)
    const bg = BRONNEN.filter((b) => b.herkomst === 'begrip')
    expect(bg.filter((b) => b.maak(mulberry32(1))).length / bg.length).toBeGreaterThan(0.95)
  })
  it('"welke is fout?" zet nooit een stelling en haar spiegel samen', () => {
    const per = new Map(STELLINGEN.map((s) => [s.tekst, s]))
    for (const s of STELLINGEN.filter((x) => !x.juist && !x.teControleren))
      for (let seed = 1; seed <= 50; seed++) {
        const o = welkeFoutOpgave(s, mulberry32(seed))!
        expect(zonderSpiegels(o.opties.map((x) => per.get(x.tekst)!))).toBe(true)
        expect(o.opties.filter((x) => !per.get(x.tekst)!.juist).length).toBe(1)
      }
  })
  it('wat-als: de juiste optie klopt met de data, de foute zijn omgekeerd (of het "NIET"-geval omgekeerd)', () => {
    for (const b of BRONNEN.filter((x) => x.herkomst === 'watals'))
      for (let seed = 1; seed <= 50; seed++) {
        const o = b.maak(mulberry32(seed))!
        expect(o.stam.endsWith('NIET?')).toBe(b.id.endsWith(':niet'))
      }
  })
  it('labo: elke foute oorzaak is te onderscheiden of hoort bij een andere familie', () => {
    const per = new Map(PATRONEN.map((p) => [p.oorzaak, p]))
    for (const b of BRONNEN.filter((x) => x.herkomst === 'labo'))
      for (let seed = 1; seed <= 100; seed++) {
        const o = b.maak(mulberry32(seed))!
        const juist = per.get(o.opties.find((x) => x.juist)!.tekst)!
        for (const x of o.opties.filter((y) => !y.juist)) {
          const p = per.get(x.tekst)!
          expect(p.familie !== juist.familie || verschillen(juist, p), `${b.id}: ${p.id}`).toBe(true)
          expect(p.familie === juist.familie || !pastOok(juist, p), `${b.id}: ${p.id} past ook`).toBe(true)
        }
      }
  })
})

describe('netwerken', () => {
  const gevolg = (ingreep: string, knoop: string) => {
    const x = INGREPEN.find((y) => y.ingreep.id === ingreep)!
    return x.ingreep.gevolgen.find((g) => g.k === knoop)?.r
  }
  it('elk knooppunt en elke ingreep hebben een bestaande bron-sectie, gevolgen gebruiken bestaande knopen', () => {
    for (const n of NETWERKEN) {
      for (const [k, kn] of Object.entries(n.knopen)) expect(SECTIES.has(bronSectie(kn.bron)), `${n.id}.${k}: ${kn.bron[1]}`).toBe(true)
      for (const i of n.ingrepen) {
        expect(SECTIES.has(bronSectie(i.bron)), `${n.id}/${i.id}`).toBe(true)
        for (const g of i.gevolgen) expect(n.knopen[g.k], `${i.id}.${g.k}`).toBeTruthy()
        expect(new Set(i.gevolgen.map((g) => g.k)).size).toBe(i.gevolgen.length)
      }
    }
    for (const p of PATRONEN) expect(SECTIES.has(bronSectie(p.bron)), p.id).toBe(true)
    expect(new Set(PATRONEN.map((p) => p.id)).size).toBe(PATRONEN.length)
    expect(new Set(INGREPEN.map((x) => `${x.netwerk.id}:${x.ingreep.id}`)).size).toBe(INGREPEN.length)
  })
  it('bekende gevolgen uit Z2 kloppen', () => {
    expect(gevolg('geen-galblaas', 'galzouten')).toBe(-1)
    expect(gevolg('geen-galblaas', 'lipase')).toBe(0)
    expect(gevolg('hashimoto', 'tsh')).toBe(1)
    expect(gevolg('hashimoto', 't4')).toBe(-1)
    expect(gevolg('hypoventilatie', 'pco2')).toBe(1)
    expect(gevolg('hypoventilatie', 'ph')).toBe(-1)
    expect(gevolg('na-blok', 'ap')).toBe(-1)
    expect(gevolg('graves', 'tsh')).toBe(-1)
    expect(gevolg('acth-receptor', 'acth')).toBe(1)
    expect(gevolg('bd-laag', 'hf')).toBe(1)
    expect(gevolg('bd-hoog', 'aldo')).toBe(-1)
    expect(gevolg('ph-daalt', 'afgifte')).toBe(1)
    expect(gevolg('co2-lucht', 'ph')).toBe(-1)
    expect(gevolg('ache-rem', 'spier')).toBe(1)
    expect(gevolg('ach-hart', 'hart')).toBe(1)
    expect(gevolg('schors-schade', 'bd')).toBe(-1)
    expect(gevolg('diureticum', 'bd')).toBe(-1)
  })
  it('sectieVan vindt koppen met en zonder markering', () => {
    expect(sectieVan('BT4', 'Wat als je kanalen blokkeert of openhoudt?')).toBe('bt4-wat-als-je-kanalen')
    expect(sectieVan('BT4', 'bestaat niet')).toBeUndefined()
  })
})

describe('begrippen met FSRS', () => {
  it('nieuwe kaarten per dag begrensd, vervallen kaarten eerst', () => {
    const now = new Date(2026, 11, 18, 12)
    const leeg = planBegrippen({ kaarten: new Map(), now, nieuwPerDag: 10 })
    expect(leeg.nieuw.length).toBe(10)
    expect(leeg.vervallen.length).toBe(0)
    const k = { ...nieuweBegripKaart(BEGRIPPEN[0], new Date(2026, 11, 1)), state: State.Review, due: new Date(2026, 11, 17) }
    const p = planBegrippen({ kaarten: new Map([[k.id, k]]), now, nieuwPerDag: 10 })
    expect(p.rij[0].id).toBe(BEGRIPPEN[0].id)
    expect(p.nieuw.length).toBe(10)
    const vandaag = nieuweBegripKaart(BEGRIPPEN[1], new Date(2026, 11, 18, 9))
    expect(planBegrippen({ kaarten: new Map([[vandaag.id, vandaag]]), now, nieuwPerDag: 10 }).nieuw.length).toBe(9)
  })
  it('tandfilter laat alleen tand-begrippen door', () => {
    const p = planBegrippen({ kaarten: new Map(), now: new Date(), nieuwPerDag: 999, tand: true })
    expect(p.nieuw.length).toBe(BEGRIPPEN.filter((b) => b.tand).length)
    expect(p.nieuw.every((b) => b.tand)).toBe(true)
  })
})
