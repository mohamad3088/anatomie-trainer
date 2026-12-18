// Samenhang tussen de inhoudsbestanden en de kaarten: kenmerkentabel ↔ tandrecords, proefexamen ↔ Z2 deel A, kaart-id's en planning.
import { describe, expect, it } from 'vitest'
import { INHOUD, TAND } from './inhoud'
import { MORF_KAARTEN, isReeksVorm, maakOpgave } from './kaarten'
import { controleer } from './opgave'
import { planMorf } from './plan'
import { mulberry32 } from '../../lib/questions'

describe('kenmerkentabel ↔ tandrecords', () => {
  it('aantal wortels en cuspides in de tabel komen overeen met de tandfiche', () => {
    for (const c of INHOUD.kenmerken.cellen) {
      const t = TAND.get(c.tand)!
      expect(t, c.tand).toBeTruthy()
      if (c.kolom === 'aantalWortels') expect(Number(c.waarde), c.tand).toBe(t.wortels)
      if (c.kolom === 'aantalCuspides') expect(Number(c.waarde), c.tand).toBe(t.cuspides)
    }
  })
  it('een kolom met groepen bevat alleen tanden uit die groepen', () => {
    for (const k of INHOUD.kenmerken.kolommen) {
      if (!k.groepen) continue
      for (const c of INHOUD.kenmerken.cellen.filter((x) => x.kolom === k.id)) expect(k.groepen, `${k.id}/${c.tand}`).toContain(TAND.get(c.tand)!.groep)
    }
  })
})

describe('proefexamen theorie ↔ Z2 deel A', () => {
  // Juiste antwoorden zoals in Z2_oefenvragen.md deel A
  const Z2: Record<string, string> = {
    'pe-02': 'Definitieve eerste bovenmolaar',
    'pe-06': '34',
    'pe-08': 'Heeft een prominente mesiale marginale kam.',
    'pe-11': 'LOST',
    'pe-13': 'ML',
    'pe-16': '20',
    'pe-19': '1ste OPM',
    'pe-21': 'MP',
    'pe-23': 'Eerste onderpremolaar',
    'pe-25': '2de BPM',
    'pe-50': 'Melkfronttanden zijn groter dan hun definitieve opvolgers.',
    'pe-51': 'Tweede bovenmelkmolaar',
  }
  for (const [id, juist] of Object.entries(Z2)) {
    it(`${id} heeft hetzelfde juiste antwoord`, () => {
      const v = INHOUD.vragen.find((x) => x.id === id)!
      expect(v, id).toBeTruthy()
      expect(v.opties.find((o) => o.juist)?.tekst).toBe(juist)
      // ook na schudden in de kaartvorm
      const spec = MORF_KAARTEN.find((k) => k.id === `mo:v:${id}`)!
      const o = maakOpgave(spec, mulberry32(7))!
      expect(o.opties.find((x) => x.juist)?.tekst).toBe(juist)
    })
  }
})

describe('kaarten', () => {
  it("kaart-id's zijn uniek en hebben het mo:-voorvoegsel", () => {
    const ids = MORF_KAARTEN.map((k) => k.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^mo:(v|herk|stel|door|gen|fdi|teken|open|ex):/)
  })
  it('elke reekskaart levert een geldige vraag over 20 seeds', () => {
    for (const k of MORF_KAARTEN.filter(isReeksVorm)) {
      for (let s = 1; s <= 20; s++) {
        const o = maakOpgave(k, mulberry32(s))
        expect(o, `${k.id} seed ${s}`).toBeTruthy()
        expect(controleer(o!), `${k.id} seed ${s}`).toEqual([])
      }
    }
  })
  it('de dagplanning neemt geen te-controleren kaarten als nieuw op', () => {
    const p = planMorf({ specs: MORF_KAARTEN.filter(isReeksVorm), kaarten: new Map(), now: new Date(2026, 11, 18), nieuwPerDag: 500, maxPerSessie: 500, rng: mulberry32(1) })
    expect(p.nieuw.length).toBeGreaterThan(0)
    const tc = new Set(MORF_KAARTEN.filter((k) => k.teControleren).map((k) => k.id))
    for (const id of p.nieuw) expect(tc.has(id), id).toBe(false)
  })
})

describe('herkennen als meerkeuze', () => {
  it('neemt maskers en spiegeling van het beeld mee', async () => {
    const { herkenMc, maakHerkenning } = await import('./gen/herkennen')
    for (const b of INHOUD.beelden.filter((x) => x.maskers?.length)) {
      const h = maakHerkenning(b, TAND, mulberry32(3), true)!
      const o = herkenMc(h)
      expect(o.maskers).toEqual(b.maskers)
      expect(o.gespiegeld).toBe(h.gespiegeld)
    }
  })
})
