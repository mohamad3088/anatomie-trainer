import { describe, expect, it } from 'vitest'
import type { LogRec } from '../../lib/db'
import { mulberry32 } from '../../lib/questions'
import { vakVan } from '../../lib/vakken'
import { BOUWSTENEN, FLASHCARDS, OPEN, VRAGEN, bouwsteenKaart, flashKaart, isOudC, openKaart } from './bank'
import { besluit, diagram, kansUitLogOdds, logOdds } from './diagram'
import { GENERATOREN } from './gen'
import { sectieBijKop } from './inhoud'
import { CONCEPTEN, CONCEPT_IDS, specVan } from './kaarten'
import { planMpv } from './plan'
import { verwarringen } from './rapport'
import { scoreOpgave } from './score'

describe('diagnostisch diagram', () => {
  it('log odds en terug', () => {
    for (const p of [0.01, 0.1, 0.5, 0.9]) expect(kansUitLogOdds(logOdds(p))).toBeCloseTo(p, 10)
    expect(logOdds(0.5)).toBe(0)
  })
  it('een sterke aantoner (LR 20) zet 1½ stap, een afwezig goed argument 1 stap terug', () => {
    const d = diagram(kansUitLogOdds(-2), [{ naam: 'a', kracht: 20, aanwezig: true }, { naam: 'b', kracht: 8, aanwezig: false }])
    expect(logOdds(d.stap)).toBeCloseTo(-2 + 1.5 - 1, 10)
    expect(logOdds(d.exact)).toBeCloseTo(-2 + Math.log10(20) - Math.log10(8), 10)
  })
  it('besluit tegenover de drempels', () => {
    expect(besluit(0.5, 0.3, 0.05)).toBe('handelen')
    expect(besluit(0.01, 0.3, 0.05)).toBe('uitsluiten')
    expect(besluit(0.1, 0.3, 0.05)).toBe('verder testen')
  })
})

describe('vragenbank en kaarten', () => {
  it('elke vraag heeft een bestaande kop, een spec en een geldig juist antwoord', () => {
    for (const v of VRAGEN) {
      expect(sectieBijKop(v.hoofdstuk, v.kop), `${v.kaart}: ${v.kop}`).toBeTruthy()
      expect(specVan(v.kaart)).toBeTruthy()
      expect(vakVan(v.kaart)).toBe('mpv')
      const a = v.vorm === 'een' ? { vorm: 'een' as const, keuze: v.juist[0] } : v.vorm === 'kies' ? { vorm: 'kies' as const, keuzes: v.juist } : v.vorm === 'rangschik' ? { vorm: 'rangschik' as const, volgorde: v.volgorde! } : { vorm: 'sorteer' as const, bakken: v.bakVan! }
      expect(scoreOpgave(v, a), v.kaart).toBe(1)
    }
  })
  it('open vragen, bouwstenen, flashcards en concepten hebben een spec', () => {
    for (const o of OPEN) expect(specVan(openKaart(o.id))).toBeTruthy()
    for (const b of BOUWSTENEN) expect(specVan(bouwsteenKaart(b.id))?.fsrs).toBe(true)
    for (const f of FLASHCARDS) expect(specVan(flashKaart(f.id))?.fsrs).toBe(true)
    for (const c of CONCEPT_IDS) expect(specVan(c)?.fsrs).toBe(true)
    for (const g of GENERATOREN) expect(specVan(g.id)?.fsrs).toBe(false)
  })
  it('geen concept zonder vragen, en geen vraag van deel C in een concept', () => {
    const c = new Set(VRAGEN.filter(isOudC).map((v) => v.kaart))
    for (const x of CONCEPTEN.values()) {
      expect(x.ids.length).toBeGreaterThan(0)
      expect(x.ids.some((id) => c.has(id))).toBe(false)
    }
  })
})

describe('sessie', () => {
  it('zonder voortgang: hooguit nieuwPerDag nieuwe concepten, unieke vragen, maximum gerespecteerd', () => {
    const p = planMpv({ kaarten: new Map(), gezien: () => 0, now: new Date(2026, 11, 18), nieuwPerDag: 8, maxPerSessie: 40, hoofdstukken: null, metTwijfel: false, rng: mulberry32(3) })
    if (!CONCEPTEN.size) return
    expect(p.nieuw.length).toBeLessThanOrEqual(8)
    expect(p.volgorde.length).toBeLessThanOrEqual(40)
    expect(new Set(p.volgorde.map((x) => x.id)).size).toBe(p.volgorde.length)
    expect(p.volgorde.length).toBeGreaterThan(0)
  })
})

describe('rapport', () => {
  it('telt verwarringen uit de lab:-labels', () => {
    const log = (g: string) => ({ kaartId: 'mp:v:x', ts: 0, rating: 1, punten: 0, ms: 0, hoofdstuk: 'MP6', soort: 'ethiek', type: 'mpv', prof: 'MPV', bron: 'oefenen', gegeven: g }) as LogRec
    const v = verwarringen([log('lab:Deontologie@Principe-ethiek'), log('lab:Deontologie@Principe-ethiek|lab:A@B')])
    expect(v[0]).toEqual({ gekozen: 'Deontologie', juist: 'Principe-ethiek', aantal: 2 })
    expect(v).toHaveLength(2)
  })
})
