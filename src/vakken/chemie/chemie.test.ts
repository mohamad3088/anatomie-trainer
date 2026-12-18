import { beforeEach, describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { FUNDAMENTEN, eindcijfer } from './fundamenten'
import { alleGezien, gezienVan, keerGezien, kiesOngezien, maakOngezien, onthoud, wisGezien } from './gezien'
import { SECTIES } from './inhoud'
import { KAARTEN, herkomstVan, volgendeOpgave } from './kaarten'
import { maakRapport } from './rapport'
import { gegevenVan, goedGegokt, kiesVorm, kwaliteit, leesGegeven, mogelijkeVormen, rating, scoreAntwoord, scoreKies, scoreRubriek, scoreVolgorde, volgordeJuist } from './score'
import type { Opgave } from './types'

describe('slaagregel Wetenschappelijke fundamenten', () => {
  it('heeft drie onderdelen van elk een derde; alleen chemie is gebouwd', () => {
    expect(FUNDAMENTEN.onderdelen.map((o) => o.id)).toEqual(['chemie', 'biologie', 'biofysica'])
    expect(FUNDAMENTEN.onderdelen.reduce((s, o) => s + o.gewicht, 0)).toBeCloseTo(1)
    expect(FUNDAMENTEN.onderdelen.filter((o) => o.vak).map((o) => o.id)).toEqual(['chemie'])
  })
  it('eindcijfer = gemiddelde als elk onderdeel minstens 8 is', () => {
    expect(eindcijfer({ chemie: 12, biologie: 14, biofysica: 10 })).toMatchObject({ eindcijfer: 12, begrensd: false, tekort: [], geslaagd: true })
    expect(eindcijfer({ chemie: 8, biologie: 8, biofysica: 8 }).eindcijfer).toBe(8)
  })
  it('een onderdeel onder 8: hoogstens 9/20', () => {
    const u = eindcijfer({ chemie: 7.5, biologie: 18, biofysica: 17 })
    expect(u.gemiddelde).toBeCloseTo(14.2, 1)
    expect(u).toMatchObject({ eindcijfer: 9, begrensd: true, tekort: ['chemie'], geslaagd: false })
  })
  it('een tekort met een gemiddelde onder 9 blijft dat gemiddelde', () => {
    expect(eindcijfer({ chemie: 4, biologie: 9, biofysica: 11 })).toMatchObject({ eindcijfer: 8, begrensd: false, tekort: ['chemie'] })
  })
  it('precies 8 is geen tekort', () => {
    expect(eindcijfer({ chemie: 8, biologie: 16, biofysica: 18 })).toMatchObject({ eindcijfer: 14, tekort: [] })
  })
  it('weigert ongeldige cijfers', () => {
    expect(() => eindcijfer({ chemie: 21, biologie: 10, biofysica: 10 })).toThrow()
    expect(() => eindcijfer({ chemie: Number.NaN, biologie: 10, biofysica: 10 })).toThrow()
  })
})

const opg = (extra: Partial<Opgave> = {}): Opgave => ({
  variant: 'v', hoofdstuk: 'CH7', sectie: 'ch7-7-7-zouten', vaardigheid: 'zuurbase', moeilijkheid: 1, stam: 's',
  opties: [{ tekst: 'a', juist: true }, { tekst: 'b', juist: false }, { tekst: 'c', juist: false }, { tekst: 'd', juist: false }],
  stappen: ['1', '2', '3', '4'],
  redeneringen: [{ tekst: 'r1', juist: true }, { tekst: 'r2', juist: false }, { tekst: 'r3', juist: false }],
  rubriek: [{ tekst: 'p1' }, { tekst: 'p2', gewicht: 3 }],
  modelantwoord: 'm', bron: 'b', ...extra,
})

describe('score: antwoord en verantwoording apart', () => {
  it('antwoord: één juist', () => {
    expect(scoreAntwoord(opg(), [0])).toBe(1)
    expect(scoreAntwoord(opg(), [1])).toBe(0)
    expect(scoreAntwoord(opg(), [])).toBe(0)
  })
  it('antwoord: meerdere juist is alles of niets', () => {
    const o = opg({ meerdereJuist: true, opties: [{ tekst: 'a', juist: true }, { tekst: 'b', juist: true }, { tekst: 'c', juist: false }, { tekst: 'd', juist: false }] })
    expect(scoreAntwoord(o, [1, 0])).toBe(1)
    expect(scoreAntwoord(o, [0])).toBe(0)
    expect(scoreAntwoord(o, [0, 1, 2])).toBe(0)
  })
  it('kies de juiste redenering', () => {
    expect(scoreKies(opg(), 0)).toBe(1)
    expect(scoreKies(opg(), 2)).toBe(0)
    expect(scoreKies(opg(), null)).toBe(0)
  })
  it('rubriek telt gewichten', () => {
    expect(scoreRubriek(opg().rubriek, [true, false])).toBeCloseTo(0.25)
    expect(scoreRubriek(opg().rubriek, [false, true])).toBeCloseTo(0.75)
    expect(scoreRubriek(opg().rubriek, [true, true])).toBe(1)
  })
  it('FSRS-kwaliteit = minimum van antwoord en verantwoording', () => {
    expect(kwaliteit({ antwoord: 1, verantwoording: 0.25 })).toBe(0.25)
    expect(kwaliteit({ antwoord: 0, verantwoording: 1 })).toBe(0)
    expect(rating({ antwoord: 1, verantwoording: 1 })).toBe(3)
    expect(rating({ antwoord: 1, verantwoording: 0.5 })).toBe(2)
    expect(rating({ antwoord: 0, verantwoording: 1 })).toBe(1)
    expect(rating({ antwoord: 1, verantwoording: 0.3 })).toBe(1)
  })
  it('goed gegokt, fout geredeneerd', () => {
    expect(goedGegokt({ antwoord: 1, verantwoording: 0 })).toBe(true)
    expect(goedGegokt({ antwoord: 1, verantwoording: 0.4 })).toBe(true)
    expect(goedGegokt({ antwoord: 1, verantwoording: 0.5 })).toBe(false)
    expect(goedGegokt({ antwoord: 0, verantwoording: 0 })).toBe(false)
  })
  it('log-tekst heen en terug', () => {
    const u = { antwoord: 1, verantwoording: 0.75, vorm: 'typ' as const }
    expect(leesGegeven(gegevenVan(u))).toEqual(u)
    expect(leesGegeven('iets anders')).toBeNull()
  })
})

describe('volgorde van de redeneerstappen', () => {
  const juist = ['a', 'b', 'c', 'd']
  it('helemaal juist', () => {
    expect(scoreVolgorde(juist, ['a', 'b', 'c', 'd'])).toBe(1)
    expect(volgordeJuist(juist, ['a', 'b', 'c', 'd'])).toBe(true)
  })
  it('één verschoven stap kost niet alles', () => {
    expect(scoreVolgorde(juist, ['b', 'c', 'd', 'a'])).toBeCloseTo(2 / 3)
    expect(scoreVolgorde(juist, ['a', 'c', 'b', 'd'])).toBe(0)
    expect(volgordeJuist(juist, ['a', 'c', 'b', 'd'])).toBe(false)
  })
  it('omgekeerd is 0, ontbrekende of dubbele stappen ook', () => {
    expect(scoreVolgorde(juist, ['d', 'c', 'b', 'a'])).toBe(0)
    expect(scoreVolgorde(juist, ['a', 'b', 'c'])).toBe(0)
    expect(scoreVolgorde(juist, ['a', 'a', 'c', 'd'])).toBe(0)
    expect(scoreVolgorde(juist, ['a', 'b', 'c', 'x'])).toBe(0)
  })
})

describe('verantwoordingsvorm wisselt af', () => {
  it('alle drie de vormen als de opgave ze aankan', () => {
    expect(mogelijkeVormen(opg())).toEqual(['kies', 'volgorde', 'typ'])
    expect(mogelijkeVormen(opg({ stappen: ['1', '2'], redeneringen: [] }))).toEqual(['typ'])
  })
  it('opeenvolgende keren geven een andere vorm', () => {
    const v = [0, 1, 2, 3].map((n) => kiesVorm(opg(), 'ch:hand:x', n))
    expect(new Set(v.slice(0, 3)).size).toBe(3)
    expect(v[3]).toBe(v[0])
  })
})

describe('gezien: ongeziene varianten eerst', () => {
  beforeEach(() => wisGezien())
  it('kiest eerst wat nog niet gezien is', () => {
    onthoud('k', 'a')
    onthoud('k', 'b')
    const rng = mulberry32(1)
    for (let i = 0; i < 20; i++) expect(kiesOngezien('k', ['a', 'b', 'c'], rng)).toBe('c')
  })
  it('alles gezien: een van het langst geleden geziene derde', () => {
    for (const x of ['a', 'b', 'c', 'd', 'e', 'f']) onthoud('k', x)
    const rng = mulberry32(2)
    for (let i = 0; i < 20; i++) expect(['a', 'b']).toContain(kiesOngezien('k', ['a', 'b', 'c', 'd', 'e', 'f'], rng))
  })
  it('onthoudt nieuwste vooraan, zonder dubbels, en telt', () => {
    onthoud('k', 'a')
    onthoud('k', 'b')
    onthoud('k', 'a')
    expect(gezienVan('k')).toEqual(['a', 'b'])
    expect(keerGezien('k')).toBe(2)
    expect(alleGezien().size).toBe(1)
  })
  it('maakOngezien probeert opnieuw tot er een ongeziene variant is', () => {
    onthoud('g', '1')
    onthoud('g', '2')
    let n = 0
    const o = maakOngezien('g', () => ({ variant: String(++n) }))
    expect(o.variant).toBe('3')
  })
  it('volgendeOpgave onthoudt de variant', () => {
    const k = KAARTEN.find((x) => x.herkomst === 'hand')!
    const o = volgendeOpgave(k, mulberry32(3))
    expect(gezienVan(k.id)).toEqual([o.variant])
  })
})

describe('kaarten', () => {
  it('kaart-id-schema ch:gen|hand|ex|stel', () => {
    expect(herkomstVan('ch:gen:pH')).toBe('gen')
    expect(herkomstVan('ch:hand:x')).toBe('hand')
    expect(herkomstVan('ch:ex:2025-1')).toBe('ex')
    expect(herkomstVan('ch:stel:katalysator')).toBe('stel')
    expect(herkomstVan('ch:iets:x')).toBeNull()
    expect(herkomstVan('ch:gen:')).toBeNull()
    expect(new Set(KAARTEN.map((k) => k.id)).size).toBe(KAARTEN.length)
    for (const k of KAARTEN) expect(herkomstVan(k.id)).toBe(k.herkomst)
  })
  it('elke vaste kaart (hand, oud examen) en elke stellingvariant is in orde', () => {
    const rng = mulberry32(1)
    for (const k of KAARTEN.filter((x) => x.herkomst !== 'gen')) {
      for (const sleutel of (k.varianten ?? []).slice(0, 40)) {
        const o = k.maakVariant!(sleutel, rng)
        const juist = o.opties.filter((x) => x.juist).length
        expect(o.meerdereJuist ? juist >= 2 : juist === 1, k.id).toBe(true)
        expect(new Set(o.opties.map((x) => x.tekst)).size, k.id).toBe(o.opties.length)
        expect(o.opties.length).toBeGreaterThanOrEqual(2)
        for (const x of o.opties) if (!x.juist) expect(x.waarom, `${k.id}: ${x.tekst}`).toBeTruthy()
        expect(mogelijkeVormen(o), k.id).toContain('kies')
        expect(SECTIES.has(o.sectie), o.sectie).toBe(true)
        expect(o.bron).toBeTruthy()
        expect(o.variant).toBe(sleutel)
      }
    }
  })
  it('de 3 voorbeeldvragen van fase 1 zijn weg', () => {
    expect(KAARTEN.some((k) => k.demo)).toBe(false)
  })
})

describe('rapport', () => {
  it('telt antwoord, verantwoording en gegokt apart', () => {
    const r = maakRapport([
      { kaartId: 'ch:hand:a', hoofdstuk: 'CH7', gegeven: gegevenVan({ antwoord: 1, verantwoording: 0, vorm: 'kies' }) },
      { kaartId: 'ch:hand:b', hoofdstuk: 'CH7', gegeven: gegevenVan({ antwoord: 0, verantwoording: 1, vorm: 'typ' }) },
      { kaartId: 'cb:gen:x', hoofdstuk: 'CB1', gegeven: undefined },
    ])
    expect(r).toMatchObject({ aantal: 2, antwoord: 0.5, verantwoording: 0.5, gegokt: 1 })
    expect(r.perVorm.kies).toMatchObject({ aantal: 1, gegokt: 1 })
    expect(Object.keys(r.perHoofdstuk)).toEqual(['CH7'])
  })
})

describe('rapport: vaardigheden, misvattingen en de bank', () => {
  it('per vaardigheid en top misvattingen', async () => {
    const { maakRapport } = await import('./rapport')
    const r = maakRapport([
      { kaartId: 'ch:gen:a', hoofdstuk: 'CH6', soort: 'lechatelier', gegeven: gegevenVan({ antwoord: 0, verantwoording: 0, vorm: 'kies', mis: ['katalysator', 'druk-k'] }) },
      { kaartId: 'ch:gen:b', hoofdstuk: 'CH6', soort: 'lechatelier', gegeven: gegevenVan({ antwoord: 0, verantwoording: 1, vorm: 'typ', mis: ['katalysator'] }) },
      { kaartId: 'ch:hand:c', hoofdstuk: 'CH1', soort: 'trends', gegeven: gegevenVan({ antwoord: 1, verantwoording: 1, vorm: 'volgorde' }) },
    ])
    expect(r.perVaardigheid.lechatelier.aantal).toBe(2)
    expect(r.perVaardigheid.trends.antwoord).toBe(1)
    expect(r.misvattingen).toEqual([{ id: 'katalysator', aantal: 2 }, { id: 'druk-k', aantal: 1 }])
  })
  it('bank gezien', async () => {
    const { bankGezien } = await import('./rapport')
    const b = bankGezien([{ id: 'h1', herkomst: 'hand', varianten: ['x'] }, { id: 'h2', herkomst: 'hand', varianten: ['y'] }, { id: 'g', herkomst: 'gen' }], new Map([['h1', ['x']], ['g', ['a', 'b']]]))
    expect(b.hand).toEqual({ gezien: 1, totaal: 2 })
    expect(b.gen).toEqual({ gezien: 2, totaal: null })
  })
  it('gegeven met misvattingen terug te lezen', () => {
    const u = { antwoord: 0, verantwoording: 0.5, vorm: 'kies' as const, mis: ['a-b', 'c'] }
    expect(leesGegeven(gegevenVan(u))).toEqual(u)
  })
})
