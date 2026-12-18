import { describe, expect, it } from 'vitest'
import { mulberry32 } from '../../lib/questions'
import { ACTIEVE_CONCEPTEN, ITEMS } from './alle'
import { CONCEPT, CONCEPTEN } from './concepten'
import { MAX_PER_CONCEPT, bouwExamen, kiesItems, verdeling } from './examen'
import { dagPlanning, planPmz } from './plan'

describe('concepten', () => {
  it('136 unieke slugs, elk item 1–2 bekende tags', () => {
    expect(CONCEPTEN.length).toBe(136)
    expect(new Set(CONCEPTEN.map((c) => c.slug)).size).toBe(136)
    for (const it of ITEMS) {
      expect(it.concepten.length, it.sleutel).toBeGreaterThanOrEqual(1)
      expect(it.concepten.length, it.sleutel).toBeLessThanOrEqual(2)
      for (const c of it.concepten) expect(CONCEPT.has(c), `${it.sleutel}: ${c}`).toBe(true)
    }
  })
})

describe('proefexamen', () => {
  it('20 vragen, ≤ 2 per concept, 4 opties, niets te controleren', () => {
    for (let s = 1; s <= 30; s++) {
      const ex = bouwExamen(20, mulberry32(s))
      expect(ex.length).toBe(20)
      const tel = new Map<string, number>()
      for (const { item, vraag } of ex) {
        expect(item.examen && !item.teControleren).toBe(true)
        expect(vraag.opties!.length).toBe(4)
        expect(vraag.opties!.filter((o) => vraag.juisteIds!.includes(o.id)).length).toBe(1)
        for (const c of item.concepten) tel.set(c, (tel.get(c) ?? 0) + 1)
      }
      for (const n of tel.values()) expect(n).toBeLessThanOrEqual(MAX_PER_CONCEPT)
    }
  })
  it('verdeling telt op en H10 krijgt het meest', () => {
    const v = verdeling(20, [2, 5, 7, 10])
    expect(Object.values(v).reduce((s, x) => s + x, 0)).toBe(20)
    expect(Math.max(...Object.values(v))).toBe(v[10])
  })
  it('gekozen aantal werkt', () => {
    expect(kiesItems(10, mulberry32(3)).length).toBe(10)
  })
})

describe('sessie en planning', () => {
  it('nieuwe concepten: tot 3 vragen van verschillende vorm, afwisselend', () => {
    const p = planPmz({ kaarten: new Map(), gezien: new Map(), now: new Date(2027, 0, 1), nieuwPerDag: 10, maxPerSessie: 100, hoofdstukken: null, rng: mulberry32(1) })
    expect(p.nieuw.length).toBe(Math.min(10, ACTIEVE_CONCEPTEN.length))
    for (const c of p.nieuw) {
      const l = p.volgorde.filter((x) => x.concept === c)
      expect(l.length).toBeGreaterThanOrEqual(1)
      expect(l.length).toBeLessThanOrEqual(3)
    }
    const na = p.volgorde.slice(1).filter((x, i) => x.concept === p.volgorde[i].concept).length
    expect(na).toBe(0)
  })
  it('alle nieuwe concepten zijn uiterlijk 14 dagen voor het examen gepland', () => {
    const { dagen, deadline } = dagPlanning(ACTIEVE_CONCEPTEN, new Date(2026, 11, 18), '2027-01-22')
    const gepland = dagen.flatMap((d) => d.nieuw)
    expect(new Set(gepland).size).toBe(ACTIEVE_CONCEPTEN.length)
    for (const d of dagen) if (d.nieuw.length) expect(d.datum.getTime()).toBeLessThanOrEqual(deadline.getTime())
  })
})

describe('verbeteringen na controle', () => {
  it('misvatting "welke uitspraak is juist": juiste optie in < 40 % de langste', async () => {
    const { BANK, maakBankVraag } = await import('./bank')
    let n = 0, langst = 0
    for (const s of BANK.filter((x) => x.vorm === 'misvatting')) {
      const v = maakBankVraag(s.id, { sleutel: 'juist' })
      const l = v.opties!.map((o) => o.tekst.length)
      const j = l[v.opties!.findIndex((o) => v.juisteIds!.includes(o.id))]
      n++
      if (l.filter((x) => x >= j).length === 1) langst++
    }
    expect(langst / n).toBeLessThan(0.4)
  })
  it('weetjes, te controleren en Maria/5000 ppm niet in sessie of proefexamen; geen merknamen', async () => {
    const { BANK, maakBankVraag } = await import('./bank')
    for (const id of ['pm:ex:ex105', 'pm:ex:ex105.mc2']) expect(ITEMS.find((x) => x.id === id)?.examen ?? false).toBe(false)
    for (const id of ['pm:oef:voorschrift-vier.mc1', 'pm:oef:vier-fluoride']) expect(ITEMS.find((x) => x.id === id)?.examen ?? false, id).toBe(false)
    for (const s of BANK.filter((x) => x.vorm === 'begrip')) expect(maakBankVraag(s.id).antwoordTekst ?? '').not.toMatch(/merknaam/i)
  })
})
