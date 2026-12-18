import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { DATA, K } from './bank'
import {
  EXAMEN_BLOKKEN, MAX_PER_CONCEPT, PLAATSEN, examenBlokVan, examenWaardig, gewicht, jarenPerGroep, plaatsenVoor, quotaPerBlok, score, stelSamen, type ExamenBlokId,
} from './examen'

const JAREN = jarenPerGroep(DATA.oud)
const POOL = K.vragen.filter(examenWaardig)
const echt = (seed: number) => stelSamen({ pool: K.vragen, quota: quotaPerBlok(40), rng: mulberry32(seed), gewicht: (s) => gewicht(s, JAREN) })

describe('proefexamen biostatistiek tandheelkunde: samenstelling', () => {
  it('de plaatsen tellen per blok op tot 18/9/7/6 en gebruiken bestaande concepten', () => {
    const tags = new Set(DATA.concepten.map((c) => c.tag))
    for (const b of EXAMEN_BLOKKEN) {
      expect(PLAATSEN[b.id].reduce((t, p) => t + p.n, 0), b.id).toBe(b.vragen)
      for (const p of PLAATSEN[b.id]) for (const c of p.concepten) expect(tags.has(c), `${b.id}: ${c}`).toBe(true)
      expect(plaatsenVoor(b.id, 5).reduce((t, p) => t + p.n, 0)).toBe(5)
    }
    expect([...quotaPerBlok(40).values()]).toEqual([18, 9, 7, 6])
    expect([...quotaPerBlok(20).values()].reduce((a, b) => a + b, 0)).toBe(20)
  })

  it('echt examen: 40 vragen = 18 theorie / 9 werkzitting / 7 Verbakel / 6 tandheelkundig, over 30 seeds', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const s = echt(seed)
      expect(s.vragen.length, `seed ${seed}`).toBe(40)
      expect(s.tekort).toEqual([])
      const tel: Record<ExamenBlokId, number> = { theorie: 0, werkzitting: 0, verbakel: 0, tandheelkundig: 0 }
      for (const v of s.vragen) tel[examenBlokVan(v.blok)]++
      expect(tel).toEqual({ theorie: 18, werkzitting: 9, verbakel: 7, tandheelkundig: 6 })
      expect(new Set(s.vragen.map((v) => v.id)).size).toBe(40)
    }
  })

  it('nooit onzekere, te controleren, buitenScope, oude vragen zonder opties of conceptkaarten', () => {
    for (let seed = 1; seed <= 30; seed++)
      for (const v of echt(seed).vragen) {
        expect(v.onzeker || v.teControleren || v.buitenScope || v.herkomst === 'concept', v.id).toBe(false)
        if (v.herkomst === 'ex') {
          const o = DATA.oud.find((x) => `tbs:ex:${x.id}` === v.id)!
          expect(o.antwoordOnzeker || !o.opties.length || o.buitenScope).toBeFalsy()
        }
      }
    // ook als de pool ze wel bevat
    const slecht = K.vragen.filter((s) => s.onzeker || s.teControleren || s.buitenScope)
    expect(slecht.length).toBeGreaterThan(0)
    const s = stelSamen({ pool: slecht, quota: quotaPerBlok(40), rng: mulberry32(3), aanvullen: true })
    expect(s.vragen).toEqual([])
  })

  it('hoogstens 2 vragen per concept', () => {
    for (let seed = 1; seed <= 30; seed++) {
      const tel = new Map<string, number>()
      for (const v of echt(seed).vragen) for (const c of v.concepten) tel.set(c, (tel.get(c) ?? 0) + 1)
      for (const [c, n] of tel) expect(n, `${c} (seed ${seed})`).toBeLessThanOrEqual(MAX_PER_CONCEPT)
    }
  })

  it('elke gekozen kaart geeft een opgave met 4 opties en precies 1 juist', () => {
    const rng = mulberry32(9)
    for (const v of echt(9).vragen) {
      const o = K.ruw(v.id, { rng })!
      expect(o.opties.length, v.id).toBe(4)
      expect(o.opties.filter((x) => x.juist).length, v.id).toBe(1)
    }
  })

  it('klassiekers wegen zwaarder: vaker gekozen dan hun aandeel in de pool', () => {
    const aandeel = POOL.filter((s) => s.klassieker).length / POOL.length
    let k = 0
    let n = 0
    for (let seed = 1; seed <= 40; seed++) for (const v of echt(seed).vragen) { n++; if (v.klassieker) k++ }
    expect(k / n).toBeGreaterThan(aandeel)
    const kl = POOL.find((s) => s.klassiekerGroep && (JAREN.get(s.klassiekerGroep) ?? 0) >= 3)!
    expect(gewicht(kl, JAREN)).toBeGreaterThanOrEqual(4)
    expect(gewicht(POOL.find((s) => !s.klassiekerGroep)!, JAREN)).toBe(1)
    expect(gewicht(kl, JAREN, () => 3)).toBe(gewicht(kl, JAREN) / 4)
  })

  it('per blok: alleen dat blok, met een gekozen aantal', () => {
    const s = stelSamen({ pool: K.vragen, quota: new Map([['verbakel', 12]]), rng: mulberry32(5) })
    expect(s.vragen.length).toBe(12)
    expect(s.vragen.every((v) => v.blok === 'verbakel')).toBe(true)
  })

  it('kleine pool met aanvullen: uit andere blokken, zonder dubbels', () => {
    const pool = K.vragen.filter((s) => s.klassieker)
    const s = stelSamen({ pool, quota: quotaPerBlok(20), rng: mulberry32(2), aanvullen: true })
    expect(s.vragen.length).toBeLessThanOrEqual(20)
    expect(s.vragen.every((v) => v.klassieker)).toBe(true)
    expect(new Set(s.vragen.map((v) => v.id)).size).toBe(s.vragen.length)
  })
})

describe('proefexamen: score', () => {
  it('+1 juist, −1/3 fout, blanco 0, op 20', () => {
    const a = [...Array(30).fill({ juist: true, blanco: false }), ...Array(6).fill({ juist: false, blanco: false }), ...Array(4).fill({ juist: false, blanco: true })]
    const s = score(a)
    expect(s).toMatchObject({ juist: 30, fout: 6, blanco: 4, punten: 28, max: 40, op20: 14 })
  })
  it('alles blanco = 0; alles fout gaat niet onder 0 op 20', () => {
    expect(score(Array(40).fill({ juist: false, blanco: true })).op20).toBe(0)
    const f = score(Array(40).fill({ juist: false, blanco: false }))
    expect(f.punten).toBeCloseTo(-13.33, 2)
    expect(f.op20).toBe(0)
  })
  it('drie fouten heffen één juist op', () => {
    const s = score([{ juist: true, blanco: false }, ...Array(3).fill({ juist: false, blanco: false })])
    expect(s.punten).toBe(0)
  })
})
