import { describe, expect, it } from 'vitest'
import katex from 'katex'
import { State } from 'ts-fsrs'
import type { LogRec } from '../../lib/db'
import { beoordeel, mulberry32, type Vraag } from '../../lib/questions'
import { nieuweKaart } from '../../lib/srs'
import { isBiostatExamen, maakVraagVoor, vakVan } from '../../lib/vakken'
import { boomKaartId, gemisteAssen } from './boom'
import { bankKaartId, bankVraag, splitsTabellen } from './bouw'
import { CONCEPTEN, CONCEPT_TAGS } from './concepten'
import { AANTAL, bouwExamen, score } from './examen'
import { AFH, BESLIS_GENERATOREN, OPZET, SCENARIOS, TECHNIEK, UITKOMST, scenarioOpgave } from './gen/beslis'
import { ALLE_DELEN, LEERSTOF, SECTIES, fragmenten, sectieBijKop } from './inhoud'
import { BANK, BRON_BIJ_KAART, CASUSSEN, CONCEPT_SPECS, GENERATOREN, GROEPEN, POOL, SPEC_BY_ID, VRAAG_SPECS, checkVragen, conceptKaartId, maakBiostatVraag } from './kaarten'
import { isSpiegel, misOpgave, misTekst } from './misvattingen'
import { PER_CONCEPT, planBiostat } from './plan'
import { REKEN_GENERATOREN, getal } from './reken'
import { BankSchema, CasussenSchema, MisvattingenSchema } from './schema'
import { asFouten, conceptenVanLog, misvattingenRapport, perConcept } from './statistiek'

const controleer = (v: Vraag, naam: string) => {
  expect(v.opties, naam).toHaveLength(4)
  expect(new Set(v.opties!.map((o) => o.tekst)).size, naam).toBe(4)
  expect(v.juisteIds, naam).toHaveLength(1)
  expect(v.prompt.trim().length, naam).toBeGreaterThan(5)
  expect(v.bron.trim().length, naam).toBeGreaterThan(3)
  expect(SECTIES.has(v.lees!.sectie), naam).toBe(true)
  expect(JSON.stringify(v), naam).not.toMatch(/NaN|Infinity|undefined/)
}

describe('inhoud', () => {
  it('heeft de 13 hoofdstukken en geen opmaakresten', () => {
    expect(LEERSTOF).toHaveLength(13)
    for (const d of ALLE_DELEN)
      for (const s of d.secties)
        for (const b of s.blokken) for (const f of fragmenten(b)) expect(f, s.id).not.toMatch(/\$|!\[|!!|```/)
  })
  it('elk concept en elke generator wijst naar een bestaande kop', () => {
    for (const c of CONCEPT_TAGS) expect(sectieBijKop(CONCEPTEN[c].hoofdstuk, CONCEPTEN[c].sectie), c).not.toBeNull()
    for (const g of GENERATOREN) expect(sectieBijKop(g.hoofdstuk, g.sectie), g.id).not.toBeNull()
  })
})

describe('formules', () => {
  it('elke formule in de samenvatting en de generatoren is geldige KaTeX', () => {
    const f = new Set<string>()
    for (const d of ALLE_DELEN)
      for (const s of d.secties) for (const b of s.blokken) if (b.t === 'formule') f.add(b.tekst)
    for (const g of GENERATOREN)
      for (let seed = 1; seed <= 20; seed++) {
        const o = g.maak(mulberry32(seed))
        for (const x of [o.formule, o.visual?.formule]) if (x) f.add(x)
      }
    expect(f.size).toBeGreaterThan(10)
    for (const x of f) expect(() => katex.renderToString(x, { throwOnError: true, strict: false }), x).not.toThrow()
  })
})

describe('examenbank', () => {
  it('voldoet aan het schema en heeft unieke ids', () => {
    expect(BankSchema.safeParse({ vragen: BANK }).success).toBe(true)
    expect(MisvattingenSchema.safeParse({ groepen: GROEPEN }).success).toBe(true)
    expect(CasussenSchema.safeParse({ casussen: CASUSSEN }).success).toBe(true)
    expect(BANK.length).toBeGreaterThan(150)
    const ids = VRAAG_SPECS.map((s) => s.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('elke kaart heeft een bron, 1 of 2 concepten en het id-voorvoegsel van het vak', () => {
    for (const s of [...VRAAG_SPECS, ...CONCEPT_SPECS]) {
      expect(vakVan(s.id), s.id).toBe('biostatistiek')
      expect(s.concepten.length, s.id).toBeGreaterThanOrEqual(1)
      expect(s.concepten.length, s.id).toBeLessThanOrEqual(2)
      expect(s.fsrs, s.id).toBe(s.herkomst === 'concept')
    }
  })
  it('elke kaart levert een geldige vraag (ook via de gedeelde ingang)', () => {
    for (const s of [...VRAAG_SPECS, ...CONCEPT_SPECS])
      for (const seed of [1, 2]) controleer(maakVraagVoor(s, null as never, { rng: mulberry32(seed) })!, s.id)
  })
  it('schudden houdt het juiste antwoord en de uitleg per foute optie bij elkaar', () => {
    for (const v of BANK)
      for (const seed of [3, 4, 5]) {
        const q = bankVraag(v, mulberry32(seed))
        expect(q.antwoordTekst, v.id).toBe(v.opties[v.antwoord])
        for (const o of q.opties!) {
          const i = v.opties.indexOf(o.tekst)
          if (i !== v.antwoord && v.waaromFout[i]) expect(q.hints![o.id], v.id).toBe(v.waaromFout[i])
        }
      }
  })
  it('tabellen in een stam worden echte tabellen', () => {
    const x = splitsTabellen('Uitvoer:\n\n| | ja | nee |\n|---|---|---|\n| A | 1 | 2 |\n\nWat klopt?')
    expect(x.tekst).toBe('Uitvoer:\nWat klopt?')
    expect(x.tabellen).toEqual([{ titel: '', kop: ['', 'ja', 'nee'], rijen: [['A', '1', '2']] }])
    for (const v of BANK) {
      const s = splitsTabellen(v.stam)
      expect(s.tekst, v.id).not.toMatch(/^\s*\|.*\|\s*$/m)
      for (const t of s.tabellen) for (const r of t.rijen) expect(r.length, v.id).toBe(t.kop.length)
    }
  })
  it('onzekere vragen zijn zichtbaar gemarkeerd en zitten niet in de pool', () => {
    const onzeker = VRAAG_SPECS.filter((s) => s.onzeker)
    expect(onzeker.length).toBeGreaterThan(0)
    for (const s of onzeker) expect(maakBiostatVraag(s)!.typeLabel).toBe('reconstructie onzeker: studenten waren het oneens')
    for (const l of POOL.values()) expect(l.some((s) => s.onzeker)).toBe(false)
  })
})

describe('beslisboom', () => {
  it('elk scenario is consistent met de keuzeboom', () => {
    for (const [naam, maak] of Object.entries(SCENARIOS))
      for (let seed = 1; seed <= 100; seed++) {
        const s = maak(mulberry32(seed))
        const t = TECHNIEK[s.juist]
        // uitzondering uit de oefenvragen: gepaarde data, maar H0 gaat over onafhankelijkheid: dan toch chi-kwadraat
        if (naam !== 'binair-gepaard-onafhankelijk') expect(t.afh, naam).toContain(s.afh)
        if (s.juist !== 'gee' && s.juist !== 'chi2') expect(t.uitkomst, naam).toBe(s.uitkomst)
        expect(s.lokken, naam).not.toContain(s.juist)
        expect(s.lokken.filter((x) => !s.ook.includes(x)).length, naam).toBeGreaterThanOrEqual(3)
        expect(sectieBijKop(s.les[0], s.les[1]), naam).not.toBeNull()
      }
  })
  it('biedt nooit een ook-verdedigbare techniek als afleider en vraagt de drie assen', () => {
    for (const [naam, maak] of Object.entries(SCENARIOS))
      for (let seed = 1; seed <= 100; seed++) {
        const rng = mulberry32(seed)
        const s = maak(rng)
        const o = scenarioOpgave(s, rng)
        expect(o.opties).toHaveLength(4)
        for (const k of s.ook) expect(o.opties.map((x) => x.tekst), naam).not.toContain(TECHNIEK[k].naam)
        expect(o.assen!.map((a) => a.as)).toEqual(['uitkomst', 'opzet', 'afhankelijkheid', 'techniek'])
        for (const a of o.assen!) expect(a.opties, naam).toContain(a.juist)
        expect(o.assen![0].juist).toBe(UITKOMST[s.uitkomst])
        expect(o.assen![1].juist).toBe(OPZET[s.opzet])
        expect(o.assen![2].juist).toBe(AFH[s.afh])
      }
  })
  it('kent de klassieke valstrikken', () => {
    const juist = (naam: string) => TECHNIEK[SCENARIOS[naam](mulberry32(7)).juist].naam
    expect(juist('binair-gepaard-gelijk')).toBe('McNemar-toets')
    expect(juist('binair-gepaard-onafhankelijk')).toBe('χ²-toets')
    expect(juist('continu-crossover')).toBe('Gepaarde t-toets')
    expect(juist('binair-twee')).toBe('χ²-toets')
    expect(juist('continu-twee')).toBe('Ongepaarde t-toets')
    expect(juist('verband-continu')).toBe('Enkelvoudige lineaire regressie')
    expect(juist('tijd-covariaten')).toBe('Cox-regressie')
  })
  it('wijst de gemiste as aan', () => {
    const assen = scenarioOpgave(SCENARIOS['continu-voor-na'](mulberry32(1)), mulberry32(1)).assen!
    const antwoord = (fout: string[]) => assen.map((a) => `${a.label}: ${fout.includes(a.as) ? 'iets anders' : a.juist}`).join(' · ')
    expect(gemisteAssen(assen, antwoord([]))).toEqual([])
    expect(gemisteAssen(assen, antwoord(['afhankelijkheid', 'techniek']))).toEqual(['afhankelijkheid', 'techniek'])
  })
  it('generatoren zijn geldig over 500 seeds', () => {
    for (const g of BESLIS_GENERATOREN)
      for (let seed = 1; seed <= 500; seed++) {
        const o = g.maak(mulberry32(seed))
        expect(new Set(o.opties.map((x) => x.tekst)).size, g.id).toBe(4)
        expect(o.opties.filter((x) => x.juist), g.id).toHaveLength(1)
      }
  })
})

describe('rekenen', () => {
  it('generatoren zijn geldig over 500 seeds', () => {
    for (const g of REKEN_GENERATOREN)
      for (let seed = 1; seed <= 500; seed++) {
        const o = g.maak(mulberry32(seed))
        expect(o.opties, `${g.id} seed ${seed}`).toHaveLength(4)
        expect(new Set(o.opties.map((x) => x.tekst)).size, `${g.id} seed ${seed}`).toBe(4)
        expect(o.opties.filter((x) => x.juist), g.id).toHaveLength(1)
        expect(JSON.stringify(o), g.id).not.toMatch(/NaN|Infinity|undefined/)
      }
  })
  const van = (id: string) => REKEN_GENERATOREN.find((g) => g.id === `bs:gen:${id}`)!
  const num = (s: string) => Number(s.replace('−', '-').replace(',', '.'))
  const elke = (id: string, test: (vraag: string, juist: string, o: ReturnType<(typeof REKEN_GENERATOREN)[number]['maak']>) => void) => {
    for (let seed = 1; seed <= 200; seed++) {
      const o = van(id).maak(mulberry32(seed))
      test(o.vraag, o.opties.find((x) => x.juist)!.tekst, o)
    }
  }
  it('rekent het betrouwbaarheidsinterval na uit de vraag', () => {
    elke('rk-bi', (vraag, juist) => {
      const [, n] = /n = (\d+)/.exec(vraag)!
      const [, gem] = /bloeddruk (\d+) mmHg/.exec(vraag)!
      const [, sd] = /standaarddeviatie ([\d,]+)/.exec(vraag)!
      const h = (1.96 * num(sd)) / Math.sqrt(Number(n))
      expect(juist).toBe(`[${getal(Number(gem) - h, 2)} ; ${getal(Number(gem) + h, 2)}]`)
    })
  })
  it('rekent df, verwacht aantal en χ²-bijdrage na', () => {
    elke('rk-df', (vraag, juist) => {
      const [, r, k] = /(\d+) rijen en (\d+) kolommen/.exec(vraag)!
      expect(num(juist)).toBe((Number(r) - 1) * (Number(k) - 1))
    })
    elke('rk-verwacht', (_v, juist, o) => {
      const [a, b] = o.visual!.tabellen![0].rijen.map((r) => r.slice(1).map(Number))
      expect(num(juist)).toBe((a[2] * (a[0] + b[0])) / (a[2] + b[2]))
    })
    elke('rk-chi', (vraag, juist) => {
      const [, w, e] = /aantal (\d+) en verwacht aantal (\d+)/.exec(vraag)!
      expect(num(juist)).toBeCloseTo((Number(w) - Number(e)) ** 2 / Number(e), 3)
    })
  })
  it('rekent de odds ratio en de Kaplan-Meier-stap na', () => {
    elke('rk-or', (_v, juist, o) => {
      const [[a, b], [c, d]] = o.visual!.tabellen![0].rijen.map((r) => r.slice(1).map(Number))
      expect(num(juist)).toBeCloseTo((a * d) / (b * c), 3)
    })
    elke('rk-km', (vraag, juist, o) => {
      const t = o.visual!.tabellen![0]
      let risico = Number(/van (\d+) patiënten/.exec(t.titel)![1])
      let s = 1
      for (const [, wat, aantal] of t.rijen) {
        if (wat === 'gebeurtenis') s *= 1 - Number(aantal) / risico
        risico -= Number(aantal)
      }
      expect(vraag).toMatch(/S\(\d+\)/)
      expect(num(juist)).toBeCloseTo(s, 2)
    })
  })
  it('rekent ICC, α* en blokgrootte na', () => {
    elke('rk-icc', (vraag, juist) => {
      const [, t, r] = /intercept (\d+) en de residuele variantie (\d+)/.exec(vraag)!
      expect(num(juist)).toBeCloseTo(Number(t) / (Number(t) + Number(r)), 2)
    })
    elke('rk-alfa', (vraag, juist) => {
      const [, k] = /voert (\d+) /.exec(vraag)!
      expect(Number(/(\d+) %/.exec(juist)![1])).toBe(Math.round(100 * (1 - 0.95 ** Number(k))))
    })
    elke('rk-blok', (vraag, juist) => {
      const [, b, n] = /blokken van (\d+)\. De inclusie stopt na (\d+)/.exec(vraag)!
      expect(Number(juist)).toBe(Number(b) / 2)
      expect(Number(n) % Number(b)).toBe(Number(b) / 2)
    })
  })
})

describe('uitspraken', () => {
  it('elke groep geeft een vraag met 4 opties; de foute uitspraak is terug te vinden', () => {
    expect(GROEPEN.length).toBeGreaterThan(20)
    for (const g of GROEPEN)
      for (let seed = 1; seed <= 20; seed++) {
        const o = misOpgave(g, GROEPEN, mulberry32(seed))
        expect(new Set(o.opties.map((x) => x.tekst)).size, g.id).toBe(4)
        expect(o.opties.filter((x) => x.juist), g.id).toHaveLength(1)
        const niet = o.vraag.includes('NIET')
        const juist = o.opties.find((x) => x.juist)!
        expect((niet ? g.fout : g.juist).some((s) => s.tekst === juist.tekst), g.id).toBe(true)
        for (const x of o.opties) if (x.mis) expect(misTekst(x.mis, GROEPEN), x.mis).not.toBeNull()
      }
  })
})

describe('spiegelparen', () => {
  it('herkent de klassieke vormen', () => {
    expect(isSpiegel('Een ICC dicht bij 1 betekent sterk gelijkende metingen binnen een cluster.', 'Een ICC dicht bij 1 betekent grote verschillen binnen eenzelfde cluster.')).toBe(true)
    expect(isSpiegel('Geen effect komt overeen met een odds ratio van 1.', 'Geen effect komt overeen met een odds ratio van 0.')).toBe(true)
    expect(isSpiegel('In de gezondheidsenquête zijn regio en provincie stratificatoren.', 'In de gezondheidsenquête zorgen regio en provincie voor de clustering.')).toBe(true)
    expect(isSpiegel('Een hogere gewenste power vraagt meer proefpersonen.', 'McNemar vergelijkt de proporties in twee onafhankelijke groepen.')).toBe(false)
  })
  it('staan nooit samen in een vraag (alle groepen, 300 seeds)', () => {
    const fout = new Set(GROEPEN.flatMap((g) => g.fout.map((s) => s.tekst)))
    const delen = (t: string) => new Set(t.toLowerCase().match(/[\p{L}\p{N}]+/gu))
    for (const g of GROEPEN)
      for (let seed = 1; seed <= 300; seed++) {
        const o = misOpgave(g, GROEPEN, mulberry32(seed))
        expect(o.opties, g.id).toHaveLength(4)
        for (const a of o.opties)
          for (const b of o.opties) {
            if (fout.has(a.tekst) || !fout.has(b.tekst)) continue
            expect(isSpiegel(a.tekst, b.tekst), `${g.id} seed ${seed}: ${a.tekst} / ${b.tekst}`).toBe(false)
            // los van de detector: nooit 60 % of meer van de woorden van de kortste gemeen
            const x = delen(a.tekst)
            const y = delen(b.tekst)
            expect([...x].filter((w) => y.has(w)).length / Math.min(x.size, y.size), `${g.id}: ${a.tekst} / ${b.tekst}`).toBeLessThan(0.6)
          }
      }
  })
})

describe('planning per concept', () => {
  const plan = (kaarten = new Map(), nieuwPerDag = 8, maxPerSessie = 60) =>
    planBiostat({ kaarten, gezien: new Map(), now: new Date('2026-12-15T10:00:00'), nieuwPerDag, maxPerSessie, hoofdstukken: null, rng: mulberry32(1) })

  it('start met nieuwe concepten, tot 3 vragen elk, zonder dubbele of onzekere vragen', () => {
    const p = plan()
    expect(p.nieuw).toHaveLength(8)
    expect(p.due).toHaveLength(0)
    expect(p.volgorde).toHaveLength(8 * PER_CONCEPT)
    expect(new Set(p.volgorde.map((x) => x.spec.id)).size).toBe(p.volgorde.length)
    expect(p.volgorde.some((x) => x.spec.onzeker)).toBe(false)
    for (const x of p.volgorde) expect(x.spec.concepten).toContain(x.concept)
    // de eerste ronde bevat elk concept een keer
    expect(new Set(p.volgorde.slice(0, 8).map((x) => x.concept)).size).toBe(8)
  })
  it('respecteert het maximum en neemt vervallen concepten eerst mee', () => {
    expect(plan(new Map(), 50, 30).volgorde).toHaveLength(30)
    const spec = SPEC_BY_ID.get(conceptKaartId('mcnemar'))!
    const rec = { ...nieuweKaart(spec, new Date('2026-12-01')), state: State.Review, due: new Date('2026-12-10') }
    const p = plan(new Map([[spec.id, rec]]), 0)
    expect(p.due).toEqual(['mcnemar'])
    expect(p.volgorde.map((x) => x.concept)).toEqual(['mcnemar', 'mcnemar', 'mcnemar'])
  })
})

describe('proefexamen', () => {
  it('telt 27 theorie en 13 werkzitting, zonder onzekere vragen', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const e = bouwExamen({ vak: 'biostatistiek', duurMin: 90, deel: 'alles' }, mulberry32(seed))
      expect(e).toHaveLength(AANTAL.theorie + AANTAL.werkzitting)
      expect(e.filter((x) => x.deel === 'theorie')).toHaveLength(AANTAL.theorie)
      for (const x of e) expect(SPEC_BY_ID.get(x.kaartId)!.onzeker).toBe(false)
      for (const x of e.filter((y) => y.deel === 'werkzitting')) expect(SPEC_BY_ID.get(x.kaartId)!.deel).toBe('werkzitting')
      // vaste vragen komen niet dubbel voor
      const vast = e.filter((x) => BRON_BIJ_KAART.get(x.kaartId)!.k === 'bank').map((x) => x.kaartId)
      expect(new Set(vast).size).toBe(vast.length)
      expect(e.filter((x) => BRON_BIJ_KAART.get(x.kaartId)!.k === 'gen').length).toBeGreaterThanOrEqual(9)
    }
  })
  it('past de giscorrectie toe', () => {
    const rij = (j: number, f: number, b: number) => [...Array(j).fill({ juist: true, blanco: false }), ...Array(f).fill({ juist: false, blanco: false }), ...Array(b).fill({ juist: false, blanco: true })]
    expect(score(rij(30, 6, 4))).toMatchObject({ punten: 28, max: 40, op20: 14 })
    expect(score(rij(0, 40, 0)).op20).toBe(0)
    expect(score(rij(10, 30, 0)).punten).toBe(0)
  })
  it('wordt herkend als examen van dit vak', () => {
    expect(isBiostatExamen({ config: { vak: 'biostatistiek' } })).toBe(true)
    expect(isBiostatExamen({ config: { vak: 'adem' } })).toBe(false)
  })
})

describe('check na het lezen', () => {
  it('geeft 3 verschillende, zekere vragen bij elke sectie van de leerstof', () => {
    for (const h of LEERSTOF)
      for (const s of h.secties) {
        const v = checkVragen(s.id, h.id, mulberry32(1))
        expect(v, s.id).toHaveLength(3)
        expect(new Set(v.map((x) => x.id)).size).toBe(3)
        expect(v.some((x) => x.onzeker)).toBe(false)
      }
  })
})

describe('rapport', () => {
  const log = (kaartId: string, rating: number, gegeven?: string): LogRec => ({ kaartId, rating, gegeven, ts: 1, punten: 0, ms: 0, hoofdstuk: 'BS1', soort: '', type: 'biostat', prof: '', bron: 'oefenen' })
  it('telt per concept, zonder onzekere vragen', () => {
    const zeker = BANK.find((v) => !v.onzeker)!
    const onzeker = BANK.find((v) => v.onzeker)!
    expect(conceptenVanLog(log(bankKaartId(zeker.id), 1))).toEqual(zeker.concept)
    expect(conceptenVanLog(log(bankKaartId(onzeker.id), 1))).toEqual([])
    expect(conceptenVanLog(log(boomKaartId('telling'), 1))).toEqual(['techniekkeuze'])
    expect(perConcept([log(bankKaartId(zeker.id), 1), log(bankKaartId(zeker.id), 3)]).get(zeker.concept[0])).toEqual({ juist: 1, n: 2 })
  })
  it('telt misvattingen en gemiste assen', () => {
    const g = GROEPEN[0]
    const m = misvattingenRapport([log('bs:mis:x', 1, `mis:${g.id}#0`), log('bs:mis:x', 1, `mis:${g.id}#0`)])
    expect(m[0]).toMatchObject({ fout: g.fout[0].tekst, n: 2 })
    expect(asFouten([log(boomKaartId('telling'), 1, 'as:uitkomst|opzet'), log(boomKaartId('telling'), 3)])).toEqual({ pogingen: 2, gemist: { uitkomst: 1, opzet: 1 } })
  })
  it('de matrixvorm van de keuzeboom wordt per as nagekeken', () => {
    const v = { vorm: 'matrix', matrix: [{ label: 'a', opties: ['1', '2'], juist: '1' }, { label: 'b', opties: ['1', '2'], juist: '2' }] } as unknown as Vraag
    expect(beoordeel(v, { soort: 'matrix', keuzes: ['1', '1'] }).oordeel).not.toBe('juist')
  })
})
