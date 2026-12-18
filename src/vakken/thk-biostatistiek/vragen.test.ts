// Tandheelkunde – Biostatistiek fase 3a: schema/import, kaarten, gezien/variantkeuze, de ≥ 90 %-test en de sessieplanner.
import fs from 'node:fs'
import path from 'node:path'
import katex from 'katex'
import { State } from 'ts-fsrs'
import { describe, expect, it } from 'vitest'
import type { KaartRec } from '../../lib/db'
import { mulberry32 } from '../../lib/questions'
import { DATA, K } from './bank'
import { GENERATOREN } from './gen'
import { afdruk, kiesOpgave, maakGezien } from './gezien'
import { SECTIES, sectieBijKop } from './inhoud'
import { bouwKaarten, conceptKaartId, gegevenVan, isSpiegel, scenarioVragen, stellingCombinaties, verklapt, type Data } from './kaarten'
import { nieuwVandaag, omBeurtPerBlok, planThkBiostat, trekLijst } from './plan'
import { BankBronSchema, PicoBronSchema, optieFouten } from './schema'
import type { Opgave } from './types'

const BRON = path.resolve('bronnen/thk-biostat/vragen')
const bestaat = (f: string) => fs.existsSync(path.join(BRON, f))

/** Elke opgave: 4 verschillende opties (of 0 bij een oude vraag zonder opties), precies 1 juist, waarom bij elke foute. */
function controleer(o: Opgave) {
  if (!o.opties.length) return
  expect(o.opties.length, o.id).toBe(4)
  expect(o.opties.filter((x) => x.juist).length, o.id).toBe(1)
  expect(new Set(o.opties.map((x) => x.tekst)).size, `${o.id} ${o.variant}`).toBe(4)
  for (const x of o.opties) if (!x.juist) expect(x.waarom, `${o.id}: ${x.tekst}`).toBeTruthy()
  expect(SECTIES.has(o.sectie), o.sectie).toBe(true)
}

describe('schema en import', () => {
  it('optieFouten vangt te weinig opties, geen of twee juiste, dubbele opties en ontbrekend waarom', () => {
    const goed = [{ tekst: 'a', juist: true }, { tekst: 'b', waarom: 'x' }, { tekst: 'c', waarom: 'x' }, { tekst: 'd', waarom: 'x' }]
    expect(optieFouten(goed)).toEqual([])
    expect(optieFouten(goed.slice(0, 3)).length).toBeGreaterThan(0)
    expect(optieFouten(goed.map((o) => ({ ...o, juist: true })))).toContain('4 juiste opties in plaats van 1')
    expect(optieFouten([...goed.slice(0, 3), { tekst: 'b', waarom: 'x' }])).toContain('twee opties zijn gelijk')
    expect(optieFouten([...goed.slice(0, 3), { tekst: 'd' }]).join()).toMatch(/zonder waarom/)
  })
  it('bron moet "H<n> › kop" zijn en de kop moet bestaan (ook ####, groepskop of hoofdstuktitel)', () => {
    const v = { id: 'h1-x', hoofdstuk: 1, blok: 'vandamme', vaardigheid: 'herkennen', stam: 's', opties: [], uitleg: 'u', concepten: ['pico'] }
    expect(BankBronSchema.safeParse({ ...v, bron: 'samenvatting H1' }).success).toBe(false)
    expect(BankBronSchema.safeParse({ ...v, bron: 'H1 › Vier domeinen van problemen' }).success).toBe(true)
    expect(sectieBijKop(1, 'Vier domeinen van problemen')?.sectie).toBe('tbs1-vier-domeinen-problemen')
    expect(sectieBijKop(1, 'Bestaat niet')).toBeNull()
    expect(sectieBijKop(10, 'Hoofdstuk 10: Meer dan twee groepen: 1-weg-ANOVA')?.sectie).toMatch(/^tbs10-/)
  })
  it('PICO en PIRT hebben elk hun eigen velden', () => {
    const b = { id: 'p-1', hoofdstuk: 12, blok: 'verbakel', casus: 'c', bron: 'H12 › x', concepten: ['pirt'] }
    const f = { P: 'a', I: 'b', R: 'c', T: 'd', waarom: 'w' }
    expect(PicoBronSchema.safeParse({ ...b, soort: 'pirt', P: 'p', I: 'i', R: 'r', T: 't', fout: [f, f, f] }).success).toBe(true)
    expect(PicoBronSchema.safeParse({ ...b, soort: 'pirt', P: 'p', I: 'i', C: 'r', O: 't', fout: [f, f, f] }).success).toBe(false)
  })
  it('de geïmporteerde data verwijst naar bestaande secties en concepten; id’s zijn uniek', () => {
    const tags = new Set(DATA.concepten.map((c) => c.tag))
    const alle = [...DATA.bank, ...DATA.stellingen, ...DATA.scenarios, ...DATA.pico, ...DATA.oud]
    expect(new Set(alle.map((x) => x.id)).size).toBe(alle.length)
    for (const x of [...alle, ...DATA.concepten]) expect(SECTIES.has(x.sectie), `${'id' in x ? x.id : x.tag}: ${x.sectie}`).toBe(true)
    for (const x of alle) for (const t of x.concepten) expect(tags.has(t), `${x.id}: ${t}`).toBe(true)
  })
  it('elke bankvariant heeft 4 unieke opties, 1 juist en een waarom bij elke foute', () => {
    for (const v of DATA.bank) for (const x of [v, ...v.varianten]) expect(optieFouten(x.opties), v.id).toEqual([])
  })
  it('formules in stammen en opties renderen met KaTeX', () => {
    const teksten = DATA.bank.flatMap((v) => [v, ...v.varianten].flatMap((x) => [x.stam, ...x.opties.map((o) => o.tekst)]))
    let n = 0
    for (const t of teksten)
      for (const m of t.matchAll(/\$([^$\n]+)\$/g)) {
        n++
        expect(() => katex.renderToString(m[1], { throwOnError: true }), m[1]).not.toThrow()
      }
    expect(n).toBeGreaterThan(0)
  })
})

describe('kaarten', () => {
  it('kaart-id’s hebben de vaste voorvoegsels en zijn uniek', () => {
    const ids = K.specs.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^tbs:(v|st|sc|pico|ex|gen|concept):[a-z0-9-]+$/)
    expect(K.specs.filter((s) => s.fsrs).every((s) => s.herkomst === 'concept')).toBe(true)
    expect(K.byId.get(`tbs:v:${DATA.bank[0].id}`)).toBeTruthy()
  })
  it('elke kaart geeft over 40 seeds geldige opgaven', () => {
    for (const s of K.vragen) {
      for (let seed = 1; seed <= 40; seed++) {
        const o = K.ruw(s.id, { rng: mulberry32(seed) })
        expect(o, s.id).toBeTruthy()
        controleer(o!)
        expect(o!.id).toBe(s.id)
      }
    }
  }, 60_000)
  it('stellingen: nooit twee bijna-spiegelstellingen samen als het anders kan', () => {
    expect(isSpiegel('De p-waarde is de kans op H0.', 'De p-waarde is niet de kans op H0.')).toBe(true)
    expect(isSpiegel('Randomisatie verdeelt confounders gelijk.', 'Een funnel plot toont publicatiebias.')).toBe(false)
    let spiegels = 0
    for (const s of K.vragen.filter((x) => x.herkomst === 'st'))
      for (let seed = 1; seed <= 30; seed++) {
        const o = K.ruw(s.id, { rng: mulberry32(seed) })!
        const t = o.opties.map((x) => x.tekst)
        if (t.some((a, i) => t.some((b, j) => j > i && isSpiegel(a, b)))) spiegels++
      }
    // alleen als een pool echt geen andere combinatie toelaat (30 pogingen)
    expect(spiegels).toBeLessThan(5)
    expect(stellingCombinaties({ juist: ['a', 'b', 'c', 'd', 'e'], fout: [1, 2, 3, 4, 5].map((i) => ({ tekst: `f${i}`, waarom: 'w' })) })).toBe(100)
  })
  it('scenario’s: in de moeilijke stand geen designvraag als de tekst verklappende woorden bevat; anders het label makkelijk', () => {
    const s = DATA.scenarios.find((x) => verklapt(x).length)!
    expect(scenarioVragen(s, DATA.scenarios, true)).not.toContain('design')
    expect(scenarioVragen(s, DATA.scenarios, false)).toContain('design')
    for (let seed = 1; seed <= 60; seed++) {
      const o = K.ruw(`tbs:sc:${s.id}`, { rng: mulberry32(seed), moeilijk: true })!
      expect(o.variant.startsWith('design')).toBe(false)
      const g = K.ruw(`tbs:sc:${s.id}`, { rng: mulberry32(seed) })!
      if (g.variant.startsWith('design')) expect(g.makkelijk).toBe(true)
    }
  })
  it('scenario’s: afleiders bij het design komen uit andere designfamilies', () => {
    for (const s of DATA.scenarios.filter((x) => x.design === 'sr-ma'))
      for (let seed = 1; seed <= 30; seed++) {
        const o = K.ruw(`tbs:sc:${s.id}`, { rng: mulberry32(seed) })!
        if (o.variant.startsWith('design')) expect(o.opties.some((x) => !x.juist && /^(Systematische review|Meta-analyse)/.test(x.tekst))).toBe(false)
      }
  })
  it('logboeklabel is lab:<gekozen>@<juist>', () => {
    expect(gegevenVan({ tekst: 'x', juist: false, sleutel: 'cohort' }, { tekst: 'y', juist: true, sleutel: 'rct' })).toBe('lab:cohort@rct')
    expect(gegevenVan({ tekst: 'McNemar-toets', juist: true }, { tekst: 'McNemar-toets', juist: true })).toBe('lab:mcnemar-toets@mcnemar-toets')
  })
  it('elk concept met vragen heeft een conceptkaart; generatoren (fase 3b) worden kaarten tbs:gen:<id>', () => {
    for (const [tag, lijst] of K.pool) if (lijst.length && DATA.concepten.some((c) => c.tag === tag)) expect(K.byId.get(conceptKaartId(tag))?.fsrs).toBe(true)
    expect(Array.isArray(GENERATOREN)).toBe(true)
    const g = bouwKaarten({ ...DATA }, [{ id: 'proef', naam: 'Proef', hoofdstuk: 7, blok: 'molenberghs', vaardigheid: 'rekenen', concepten: [DATA.concepten[0].tag], sectie: DATA.concepten[0].sectie, maak: () => ({ ...K.ruw(K.vragen[0].id, { rng: mulberry32(1) })!, id: 'x' }) }])
    expect(g.byId.get('tbs:gen:proef')).toBeTruthy()
    expect(g.ruw('tbs:gen:proef', { rng: mulberry32(1) })?.id).toBe('tbs:gen:proef')
  })
})

describe('geen herhaling (gezien.ts)', () => {
  it('kiest eerst een ongeziene variant en onthoudt wat getoond is', () => {
    const gezien = maakGezien(null)
    const v = DATA.bank.find((x) => x.varianten.length >= 2)!
    const id = `tbs:v:${v.id}`
    const getoond = new Set<string>()
    for (let i = 0; i < 1 + v.varianten.length; i++) getoond.add(K.opgave(id, { rng: mulberry32(i + 1), gezien })!.variant)
    expect(getoond.size).toBe(1 + v.varianten.length)
    expect(gezien.keren(id)).toBe(1 + v.varianten.length)
  })
  it('een herhaalde stellingen- of scenariokaart krijgt een andere vraag en andere afleiders', () => {
    const gezien = maakGezien(null)
    for (const s of K.vragen.filter((x) => x.herkomst === 'st' || x.herkomst === 'sc').slice(0, 20)) {
      const a = K.opgave(s.id, { rng: mulberry32(7), gezien })!
      const b = K.opgave(s.id, { rng: mulberry32(7), gezien })!
      expect(b.variant).not.toBe(a.variant)
      expect(afdruk(b)).not.toBe(afdruk(a))
    }
  })
  it('bewaart in de opslag en leest terug', () => {
    const m = new Map<string, string>()
    const opslag = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }
    maakGezien(opslag).noteer('tbs:v:x', 'v1')
    expect(maakGezien(opslag).lijst('tbs:v:x')).toEqual(['v1'])
  })
  it('kiesOpgave neemt de langst geleden geziene variant als alles al gezien is', () => {
    const maak = (() => {
      let i = 0
      return () => ({ ...K.ruw(K.vragen[0].id, { rng: mulberry32(1) })!, variant: `v${i++ % 3}` })
    })()
    expect(kiesOpgave(maak, ['v0', 'v2', 'v1'])!.variant).toBe('v1')
  })
  it('opties worden geschud (behalve bij vaste volgorde)', () => {
    const s = K.vragen.find((x) => x.herkomst === 'v' && !DATA.bank.find((v) => `tbs:v:${v.id}` === x.id)?.vasteVolgorde)!
    const posities = new Set<number>()
    for (let seed = 1; seed <= 30; seed++) posities.add(K.opgave(s.id, { rng: mulberry32(seed), gezien: maakGezien(null) })!.opties.findIndex((x) => x.juist))
    expect(posities.size).toBeGreaterThan(1)
  })
})

describe('≥ 90 % verschillende vragen per hoofdstuk (200 trekkingen)', () => {
  for (let h = 1; h <= 13; h++) {
    const volledig = bestaat(`BANK_H${h}.json`) && bestaat(`STELLINGEN_H${h}.json`)
    const heeftData = DATA.bank.some((v) => v.hoofdstuk === h)
    // zonder bronmap (bv. op een andere computer) telt de geïmporteerde data
    const klaar = fs.existsSync(BRON) ? volledig : heeftData
    it.skipIf(!klaar)(`H${h}`, () => {
      const pool = K.vragen.filter((s) => s.nr === h && !s.onzeker)
      const gezien = maakGezien(null)
      const rng = mulberry32(1000 + h)
      const lijst = trekLijst(pool, 200, gezien.keren, rng)
      const afdrukken = lijst.map((s) => afdruk(K.opgave(s.id, { rng, gezien })!))
      const verschillend = new Set(afdrukken).size
      expect(verschillend / 200, `H${h}: ${verschillend} van 200 verschillend`).toBeGreaterThanOrEqual(0.9)
    }, 30_000)
  }
})

describe('sessieplanner', () => {
  const nu = new Date(2026, 11, 18, 10)
  const basis = { concepten: K.concepten, pool: K.pool, gezien: new Map<string, number>(), now: nu, maxPerSessie: 40, rng: mulberry32(3) }
  it('zonder voortgang: nieuwe concepten (klassiekers eerst), om beurt per blok, onzekere oude vragen niet', () => {
    const p = planThkBiostat({ ...basis, kaarten: new Map(), nieuwPerDag: 8, dagen: null })
    expect(p.nieuw.length).toBe(8)
    expect(p.due.length).toBe(0)
    expect(p.volgorde.length).toBeGreaterThan(0)
    expect(p.volgorde.every((x) => !x.spec.onzeker && x.spec.herkomst !== 'concept')).toBe(true)
    const klassiekers = K.concepten.filter((s) => s.klassieker).length
    if (klassiekers >= 8) expect(p.nieuw.every((c) => K.byId.get(conceptKaartId(c))!.klassieker)).toBe(true)
    // geen twee keer dezelfde kaart in één sessie
    expect(new Set(p.volgorde.map((x) => x.spec.id)).size).toBe(p.volgorde.length)
  })
  it('vervallen concepten komen terug; nieuwe die vandaag al gestart zijn tellen mee', () => {
    const c = K.concepten[0]
    const rec = { id: c.id, due: new Date(nu.getTime() - 1000), state: State.Review, lapses: 0, eersteKeer: nu.getTime() - 5 * 86_400_000 } as unknown as KaartRec
    const p = planThkBiostat({ ...basis, kaarten: new Map([[c.id, rec]]), nieuwPerDag: 0, dagen: null })
    expect(p.due).toEqual([c.concepten[0]])
    expect(p.volgorde.every((x) => x.concept === c.concepten[0])).toBe(true)
  })
  it('met een examendatum stijgt het aantal nieuwe zodat alles een week vooraf gestart is', () => {
    expect(nieuwVandaag(5, 100, null)).toBe(5)
    expect(nieuwVandaag(5, 100, 27)).toBe(5)
    expect(nieuwVandaag(5, 100, 17)).toBe(10)
    expect(nieuwVandaag(5, 100, 3)).toBe(100)
  })
  it('om beurt per blok', () => {
    const r = omBeurtPerBlok([{ spec: { blok: 'molenberghs' } }, { spec: { blok: 'molenberghs' } }, { spec: { blok: 'vandamme' } }, { spec: { blok: 'werkzitting' } }])
    expect(r.map((x) => x.spec.blok)).toEqual(['vandamme', 'molenberghs', 'werkzitting', 'molenberghs'])
  })
  it('trekLijst: eerst elke kaart, dan kaarten met ongeziene varianten; nooit twee keer na elkaar', () => {
    const pool = [{ id: 'a', varianten: 1 }, { id: 'b', varianten: 3 }, { id: 'c', varianten: 1 }]
    const l = trekLijst(pool, 6, () => 0, mulberry32(1)).map((x) => x.id)
    expect(new Set(l.slice(0, 3)).size).toBe(3)
    expect(l.slice(3, 5).filter((x) => x === 'b').length).toBeGreaterThanOrEqual(1)
    for (let i = 1; i < l.length; i++) expect(l[i]).not.toBe(l[i - 1])
  })
})

// de bouw is puur: met eigen (lege) data geen kaarten en geen fout
it('bouwKaarten met lege data', () => {
  const leeg: Data = { bank: [], stellingen: [], scenarios: [], pico: [], oud: [], concepten: [] }
  expect(bouwKaarten(leeg).specs.length).toBe(0)
})

// ---------------------------------------------------------------- herstel na de controle (18/12)
describe('hoofdstukfilter in Oefenen', () => {
  it('een generator hoort ook bij de hoofdstukken van zijn varianten (formule-df → H7 en H8)', () => {
    const df = K.byId.get('tbs:gen:formule-df')!
    expect(df.nrs).toContain(7)
    expect(df.nrs).toContain(8)
  })
  it('elke kaart hoort bij het hoofdstuk van haar sectie', () => {
    for (const s of K.vragen) {
      const h = /^tbs(\d+)-/.exec(s.sectie)
      if (h) expect(s.nrs, s.id).toContain(Number(h[1]))
      expect(s.nrs, s.id).toContain(s.nr)
    }
  })
  it('met een hoofdstukfilter kiest een generator een variant uit dat hoofdstuk', () => {
    const rng = mulberry32(5)
    for (let i = 0; i < 30; i++) {
      const o = K.opgave('tbs:gen:formule-df', { rng, hoofdstukken: [8], gezien: maakGezien(null) })!
      expect(o.sectie.startsWith('tbs8-'), o.sectie).toBe(true)
    }
  })
})

it('geen bankvraag bootst een onzekere oude vraag na zonder teControleren', () => {
  const onzeker = new Set(DATA.oud.filter((o) => o.antwoordOnzeker).map((o) => o.id))
  for (const v of DATA.bank) if (v.oudId && onzeker.has(v.oudId)) expect(v.teControleren, v.id).toBe(true)
})
