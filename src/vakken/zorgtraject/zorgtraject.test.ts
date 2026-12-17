// Heelkundig zorgtraject: samenvatting (hoofdstukken, figuren, kaders, formules), schema van de vragenbank en registratie van het vak.
import fs from 'node:fs'
import path from 'node:path'
import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { VAKKEN } from '../register'
import { vakVan } from '../../lib/vakken'
import { ALLE_DELEN, HOOFDSTUKKEN, SECTIES, fragmenten, sectieBijKop } from './inhoud'
import { HoofdvraagSchema, MkvSchema, OudIndexSchema, StellingSchema } from './schema'
import { EXAMEN_PUNTEN } from './types'
import videos from './inhoud/videos.json'

const blokken = ALLE_DELEN.flatMap((d) => d.secties.flatMap((s) => s.blokken))

describe('zorgtraject: samenvatting', () => {
  it('H0–H14 en de drie Z-delen', () => {
    expect(HOOFDSTUKKEN.map((h) => h.id)).toEqual(Array.from({ length: 15 }, (_, i) => `ZT${i}`))
    expect(ALLE_DELEN.length).toBe(18)
    expect(new Set(ALLE_DELEN.flatMap((d) => d.secties.map((s) => s.id))).size).toBe(SECTIES.size)
  })
  it('18 figuren, allemaal aanwezig in public/figs-zorg', () => {
    const figuren = blokken.filter((b) => b.t === 'figuur')
    expect(figuren.length).toBe(18)
    for (const f of figuren) if (f.t === 'figuur') expect(fs.existsSync(path.resolve('public/figs-zorg', f.bestand)), f.bestand).toBe(true)
  })
  it('161 kaders (Let op en ezelsbruggetjes) zoals in de bron', () => {
    const kaders = blokken.filter((b) => b.t === 'callout')
    expect(kaders.length).toBe(161)
  })
  it('formules renderen met KaTeX', () => {
    const formules = blokken.filter((b) => b.t === 'formule')
    expect(formules.length).toBeGreaterThanOrEqual(14)
    for (const f of formules) if (f.t === 'formule') expect(() => katex.renderToString(f.tekst, { throwOnError: true, displayMode: true }), f.tekst).not.toThrow()
  })
  it('geen ruwe markdown als tekst ($, ![, !!, ```)', () => {
    for (const t of blokken.flatMap(fragmenten)) expect(t).not.toMatch(/\$|!\[|!!|```/)
  })
  it('koppen worden gevonden, ook met een herkomstmarkering erachter', () => {
    expect(sectieBijKop(13, 'Kalium')).not.toBeNull()
    expect(sectieBijKop(14, 'Casus 3: 80-jarige man – thoracoscopische wigexcisie *(dia, niet besproken in de les)*')).not.toBeNull()
    expect(sectieBijKop(13, 'Bestaat niet')).toBeNull()
  })
  it("video's horen bij bestaande secties", () => {
    for (const id of Object.keys(videos)) expect(SECTIES.has(id), id).toBe(true)
  })
})

describe('zorgtraject: schema van de vragenbank (voorbeelden uit FORMAAT.md)', () => {
  const basis = { onderdeel: 'ANE', hoofdstuk: 2, kop: 'Spierrelaxantia', bron: 'H2 › Spierrelaxantia' }
  it('meerkeuze', () => {
    expect(MkvSchema.safeParse({ ...basis, id: 'zt-ane-h2-001', vraag: 'v', opties: ['a', 'b', 'c', 'd'], juist: 1, waarom: ['1', '2', '3', '4'] }).success).toBe(true)
    expect(MkvSchema.safeParse({ ...basis, id: 'zt-ane-h2-002', vraag: 'v', opties: ['a', 'a', 'c', 'd'], juist: 1, waarom: ['1', '2', '3', '4'] }).success).toBe(false)
    expect(MkvSchema.safeParse({ ...basis, id: 'zt-ane-h2-003', vraag: 'v', opties: ['a', 'b', 'c', 'd'], juist: 4, waarom: ['1', '2', '3', '4'] }).success).toBe(false)
  })
  it('stelling: fout vraagt een verbetering en 3 afleiders', () => {
    expect(StellingSchema.safeParse({ ...basis, id: 'zt-st-h2-001', tekst: 't', juist: false, verbetering: 'v', afleiders: ['a', 'b', 'c'], uitleg: '' }).success).toBe(true)
    expect(StellingSchema.safeParse({ ...basis, id: 'zt-st-h2-002', tekst: 't', juist: false, uitleg: '' }).success).toBe(false)
  })
  it('hoofdvraag: gewichten samen 10', () => {
    const hv = { id: 'zt-hv-x', onderdeel: 'IZ', hoofdstuk: 11, vraag: 'Bespreek', skelet: ['A', 'B'], bron: 'H11 › x' }
    const bs = (g: number[]) => g.map((gewicht, i) => ({ id: `b${i}`, kop: i ? 'B' : 'A', tekst: `p${i}`, gewicht }))
    expect(HoofdvraagSchema.safeParse({ ...hv, bouwstenen: bs([4, 3.5, 2.5]), modelantwoord: 'm' }).success).toBe(true)
    expect(HoofdvraagSchema.safeParse({ ...hv, bouwstenen: bs([4, 3, 2.5]), modelantwoord: 'm' }).success).toBe(false)
  })
  it('oud-index', () => {
    expect(OudIndexSchema.safeParse([{ z2: 14, jaren: ['2017'], onderdeel: 'ANE', type: 'stelling', ids: ['zt-oud-14'] }]).success).toBe(true)
    expect(OudIndexSchema.safeParse([{ z2: 131, onderdeel: 'ANE', type: 'stelling', ids: ['x'] }]).success).toBe(false)
  })
})

describe('zorgtraject: vak', () => {
  it('register: route /zorg, vaste vier pagina’s eerst op gsm', () => {
    const v = VAKKEN.find((x) => x.id === 'zorgtraject')!
    expect(v.basis).toBe('/zorg')
    expect(v.sessie).toBe('/zorg/sessie')
    const routes = v.paginas.map((p) => p.to)
    for (const r of ['/zorg', '/zorg/lezen', '/zorg/oefenen', '/zorg/casussen', '/zorg/hoofdvragen', '/zorg/trainers', '/zorg/flashcards', '/zorg/examen', '/zorg/rapport']) expect(routes).toContain(r)
  })
  it('kaart-id’s met zt: horen bij dit vak', () => {
    expect(vakVan('zt:gen:bloedgas')).toBe('zorgtraject')
    expect(vakVan('ep:gen:x')).toBe('epidemiologie')
  })
  it('examenvorm: HK 30, ANE 30, IZ 30, SEM 10', () => {
    expect(Object.fromEntries(EXAMEN_PUNTEN.map((p) => [p.onderdeel, p.punten]))).toEqual({ HK: 30, ANE: 30, IZ: 30, SEM: 10 })
  })
})

describe('zorgtraject: vragenbank (data/bank.json)', async () => {
  const { BANK, BOUWSTENEN, CASUSVRAGEN, HOOFDVRAGEN, ITEMS, VRAGEN_PER_SECTIE } = await import('./bank')
  const { BankSchema } = await import('./schema')
  const { FSRS_IDS, specVan } = await import('./kaarten')
  it('voldoet aan het schema', () => {
    expect(BankSchema.safeParse(BANK).success).toBe(true)
  })
  it('elke Z2-vraag 1–130 staat in de oud-index en verwijst naar bestaande vragen', () => {
    const z2 = new Set(BANK.oudIndex.map((r) => r.z2))
    for (let i = 1; i <= 130; i++) expect(z2.has(i), `Z2 ${i}`).toBe(true)
    const ids = new Set<string>([...ITEMS.map((x) => x.id), ...HOOFDVRAGEN.map((h) => h.id), ...BANK.casussen.map((c) => c.id), ...CASUSVRAGEN.map((v) => v.id), ...BOUWSTENEN.map((b) => b.id), ...BANK.medicatie.map((m) => m.id), ...BANK.herkennen.map((h) => h.id)])
    for (const r of BANK.oudIndex) for (const id of r.ids) expect(ids.has(id), `Z2 ${r.z2}: ${id}`).toBe(true)
  })
  it('elk hoofdstuk H1–H14 heeft vragen', () => {
    for (let h = 1; h <= 14; h++) expect(ITEMS.filter((x) => x.hoofdstuk === h).length, `H${h}`).toBeGreaterThan(0)
  })
  it('id’s zijn uniek en elke kaart is terug te vinden', () => {
    const alle = [...ITEMS.map((x) => x.id), ...CASUSVRAGEN.map((v) => v.id), ...BOUWSTENEN.map((b) => b.id), ...HOOFDVRAGEN.map((h) => h.id)]
    expect(new Set(alle).size).toBe(alle.length)
    for (const id of FSRS_IDS) expect(specVan(id), id).not.toBeNull()
    for (const v of CASUSVRAGEN) expect(specVan(`zt:cs:${v.id}`), v.id).not.toBeNull()
  })
  it('vragen en hoofdvragen verwijzen naar een kop die in de samenvatting bestaat', () => {
    const mis = ITEMS.filter((x) => !sectieBijKop(x.hoofdstuk, x.kop)).map((x) => x.id)
    expect(mis).toEqual([])
    for (const s of VRAGEN_PER_SECTIE.keys()) expect(SECTIES.has(s)).toBe(true)
  })
  it('figuren van de herkenvragen bestaan', () => {
    for (const set of BANK.herkennen) for (const it2 of set.items) if (it2.figuur) expect(fs.existsSync(path.resolve('public/figs-zorg', it2.figuur)), it2.figuur).toBe(true)
  })
  it('meerkeuze: precies één juist antwoord binnen de opties', () => {
    for (const x of ITEMS) if (x.vorm === 'mkv') expect(x.juist >= 0 && x.juist < x.opties.length, x.id).toBe(true)
  })
  it('foute stellingen hebben een verbetering', () => {
    for (const x of ITEMS) if (x.vorm === 'stelling' && !x.juist) expect(x.verbetering, x.id).toBeTruthy()
  })
})

describe('zorgtraject: verdwenen kaarten (na een nieuwe import)', async () => {
  const { planZorg } = await import('./plan')
  const { specVan, kaartTekst } = await import('./kaarten')
  it('een FSRS-kaart van een geschrapte bouwsteen of vraag breekt de planning niet', () => {
    const oud = { id: 'zt:bs:bestaat-niet-meer', due: new Date(0), eersteKeer: 0 } as never
    const p = planZorg({ kaarten: new Map([['zt:bs:bestaat-niet-meer', oud]]), now: new Date(), nieuwPerDag: 5, maxPerSessie: 20, vandaagNieuw: 0, onderdelen: null, metTwijfel: true, trainers: [] })
    expect(p.volgorde).not.toContain('zt:bs:bestaat-niet-meer')
    expect(specVan('zt:bs:bestaat-niet-meer')).toBeNull()
    expect(kaartTekst('zt:v:bestaat-niet-meer')).toBe('zt:v:bestaat-niet-meer')
  })
})

describe('zorgtraject: medicatie-drill', async () => {
  const { BANKTRAINERS, zonderWerknota } = await import('./gen/bank')
  const { mulberry32 } = await import('../../lib/questions')
  it('vraagt beleid, dagen en reden, zonder werkverwijzingen (Z2, H1) in de opties', () => {
    expect(zonderWerknota('7 dagen vooraf (H14 casus 3, Z2 129). H1 noemt geen aantal dagen.')).toBe('7 dagen vooraf')
    const g = BANKTRAINERS.find((x) => x.id === 'zt:gen:medicatie')!
    for (let seed = 1; seed <= 200; seed++) {
      const o = g.maak(mulberry32(seed))
      expect(o.stappen.some((s) => s.vraag === 'Waarom?')).toBe(true)
      for (const s of o.stappen) for (const k of s.opties) expect(/\bZ2\b/.test(k.tekst), k.tekst).toBe(false)
    }
  })
})
