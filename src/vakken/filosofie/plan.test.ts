// De dagelijkse sessie en de planning van Filosofie (plan.ts, laad.ts).
import { describe, expect, it } from 'vitest'
import type { KaartRec } from '../../lib/db'
import { mulberry32 } from '../../lib/questions'
import { nieuweKaart, pasToe } from '../../lib/srs'
import { ESSAYS } from './bank'
import { SPEC_BY_ID, conceptKaart } from './kaarten'
import { EXAMEN_TAGS, NIEUW_VOLGORDE, SESSIE_CONCEPTEN, SESSIE_POOL } from './laad'
import { MARGE_DAGEN, SESSIE_VORMEN, conceptRating, dagPlanning, interleave, logSleutel, nieuwVolgorde, planFilo, telGezien } from './plan'

const plan = (kaarten = new Map<string, KaartRec>(), extra: Partial<Parameters<typeof planFilo>[0]> = {}) =>
  planFilo({ concepten: SESSIE_CONCEPTEN, pool: SESSIE_POOL, kaarten, gezien: new Map(), examen: EXAMEN_TAGS, essays: ESSAYS, now: new Date(2026, 11, 20, 10), nieuwPerDag: 8, maxPerSessie: 40, rng: mulberry32(1), ...extra })

describe('sessie', () => {
  it('geen FI0, alleen sessievormen, concepten met opgaven', () => {
    expect(SESSIE_CONCEPTEN.every((c) => c.hoofdstuk !== 'FI0')).toBe(true)
    for (const [, l] of SESSIE_POOL) for (const it of l) expect(SESSIE_VORMEN).toContain(it.vorm)
    expect(NIEUW_VOLGORDE.length).toBeGreaterThan(150)
    expect(new Set(NIEUW_VOLGORDE).size).toBe(NIEUW_VOLGORDE.length)
  })
  it('eerste dag: nieuwPerDag nieuwe concepten, 1–3 opgaven van verschillende vorm per concept, één essay', () => {
    const p = plan()
    expect(p.nieuw).toHaveLength(8)
    expect(p.due).toHaveLength(0)
    for (const c of p.nieuw) {
      const items = p.volgorde.filter((x) => x.concept === c)
      expect(items.length).toBeGreaterThanOrEqual(1)
      expect(items.length).toBeLessThanOrEqual(3)
      if (items.length > 1 && (SESSIE_POOL.get(c) ?? []).some((it) => it.vorm !== items[0].item.vorm)) expect(new Set(items.map((x) => x.item.vorm)).size).toBeGreaterThan(1)
    }
    expect(p.essay).not.toBeNull()
    expect(ESSAYS.find((e) => e.id === p.essay)!.teControleren).toBe(false)
    // geen opgave twee keer
    const vast = p.volgorde.filter((x) => x.item.vorm !== 'gen' && x.item.vorm !== 'trainer').map((x) => x.item.sleutel)
    expect(new Set(vast).size).toBe(vast.length)
  })
  it('voorbeeldexamenconcepten starten eerst; de hoofdstukken wisselen af', () => {
    expect(EXAMEN_TAGS.has(NIEUW_VOLGORDE[0])).toBe(true)
    const hs = NIEUW_VOLGORDE.slice(0, 11).map((t) => SESSIE_CONCEPTEN.find((c) => c.tag === t)!.hoofdstuk)
    expect(new Set(hs).size).toBeGreaterThanOrEqual(9)
    const p = plan()
    let zelfde = 0
    for (let i = 1; i < p.volgorde.length; i++) if (p.volgorde[i].item.hoofdstuk === p.volgorde[i - 1].item.hoofdstuk) zelfde++
    expect(zelfde).toBeLessThanOrEqual(2)
  })
  it('vervallen concepten komen terug, nieuwe vandaag gestarte tellen mee', () => {
    const nu = new Date(2026, 11, 20, 10)
    const kaarten = new Map<string, KaartRec>()
    for (const t of NIEUW_VOLGORDE.slice(0, 5)) {
      const s = SPEC_BY_ID.get(conceptKaart(t))!
      const r = pasToe(nieuweKaart(s, new Date(2026, 11, 1)), 3, new Date(2026, 11, 1)).rec
      kaarten.set(s.id, { ...r, due: new Date(2026, 11, 19) })
    }
    const s = SPEC_BY_ID.get(conceptKaart(NIEUW_VOLGORDE[5]))!
    kaarten.set(s.id, { ...nieuweKaart(s, nu), eersteKeer: nu.getTime(), due: new Date(2026, 11, 25), state: 2 })
    const p = plan(kaarten, { now: nu })
    expect(p.due).toHaveLength(5)
    expect(p.nieuw).toHaveLength(7)
    expect(p.nieuw).not.toContain(NIEUW_VOLGORDE[0])
  })
  it('maxPerSessie wordt gerespecteerd', () => {
    expect(plan(undefined, { nieuwPerDag: 40, maxPerSessie: 25 }).volgorde).toHaveLength(25)
  })
  it('rating volgt uit de resultaten', () => {
    expect(conceptRating(['juist', 'juist'])).toBe(3)
    expect(conceptRating(['juist', 'fout'])).toBe(2)
    expect(conceptRating(['juist', 'bijna', 'fout'])).toBe(2)
    expect(conceptRating(['fout', 'bijna'])).toBe(1)
    expect(conceptRating([])).toBe(1)
  })
  it('minst geziene eerst', () => {
    const tag = NIEUW_VOLGORDE.find((t) => (SESSIE_POOL.get(t) ?? []).filter((x) => x.vorm === 'invul').length >= 1)!
    const invul = SESSIE_POOL.get(tag)!.find((x) => x.vorm === 'invul')!
    const gezien = new Map([[invul.sleutel, 9]])
    const p = planFilo({ concepten: SESSIE_CONCEPTEN.filter((c) => c.tag === tag), pool: SESSIE_POOL, kaarten: new Map(), gezien, examen: new Set(), essays: ESSAYS, now: new Date(), nieuwPerDag: 1, maxPerSessie: 40, rng: mulberry32(3) })
    if (SESSIE_POOL.get(tag)!.length > 3) expect(p.volgorde.map((x) => x.item.sleutel)).not.toContain(invul.sleutel)
  })
  it('logSleutel en telGezien', () => {
    expect(logSleutel({ kaartId: 'fi:beg:x', soort: 'invul' })).toBe('fi:beg:x|invul')
    expect(logSleutel({ kaartId: 'fi:gen:stelling-fi3', soort: 'stelling' })).toBe('fi:gen:stelling-fi3|gen')
    expect(logSleutel({ kaartId: 'fi:stel:y', soort: 'stelling' })).toBe('fi:stel:y|stelling')
    expect(telGezien([{ kaartId: 'fi:beg:x', soort: 'invul' }, { kaartId: 'fi:beg:x', soort: 'invul' }]).get('fi:beg:x|invul')).toBe(2)
  })
  it('interleave: nooit hetzelfde concept na elkaar als het kan', () => {
    const rij = ['a', 'a', 'b', 'b', 'c'].map((c, i) => ({ concept: c, item: { hoofdstuk: `FI${i % 2 + 1}` } as never }))
    const uit = interleave(rij, mulberry32(2))
    for (let i = 1; i < uit.length; i++) expect(uit[i].concept).not.toBe(uit[i - 1].concept)
  })
  it('nieuwVolgorde is deterministisch', () => {
    const c = [{ tag: 'b', hoofdstuk: 'FI1' }, { tag: 'a', hoofdstuk: 'FI1' }, { tag: 'z', hoofdstuk: 'FI2' }, { tag: 'x', hoofdstuk: 'FI0' }]
    expect(nieuwVolgorde(c, () => 1, new Set(['b']))).toEqual(['b', 'z', 'a'])
  })
})

describe('planning', () => {
  it('alle nieuwe concepten uiterlijk 7 dagen voor het examen', () => {
    const nieuw = Array.from({ length: 100 }, (_, i) => `c${i}`)
    const { dagen, deadline, perDag, dagenTotExamen } = dagPlanning(nieuw, new Date(2026, 11, 18), '2027-01-17')
    expect(dagenTotExamen).toBe(30)
    expect(deadline.getDate()).toBe(17 - MARGE_DAGEN)
    expect(perDag).toBe(Math.ceil(100 / 24))
    expect(dagen.flatMap((d) => d.nieuw)).toHaveLength(100)
    for (const d of dagen) if (d.datum.getTime() > deadline.getTime()) expect(d.nieuw).toHaveLength(0)
  })
  it('examen binnen de marge: alles vandaag', () => {
    const { dagen, perDag } = dagPlanning(['a', 'b', 'c'], new Date(2026, 11, 18), '2026-12-21')
    expect(perDag).toBe(3)
    expect(dagen[0].nieuw).toEqual(['a', 'b', 'c'])
  })
})
