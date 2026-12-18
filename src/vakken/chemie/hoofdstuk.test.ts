// Per hoofdstuk: een reeks van 250 trekkingen (zoals een sessie, met de gezien-logica) geeft minstens 90 %
// verschillende vragen (stam + opties: een stellingvraag heeft een vaste stam en verschilt in de stellingen), en handgeschreven kaarten + generatoren samen leveren minstens 250 varianten.
// Generiek: elk hoofdstuk met kaarten doet mee (H1–H5 komen er vanzelf bij als hun generatoren er zijn).
// Daarnaast: schema van de geïmporteerde bank en de spiegelregel van de stellingen.
import { beforeEach, describe, expect, it } from 'vitest'
import { z } from 'zod'
import { mulberry32 } from '../../lib/questions'
import { FORMULES, HAND, MISVATTINGEN_BANK, OUD, STELLINGEN } from './bank'
import { wisGezien } from './gezien'
import { HOOFDSTUK_VAN_SECTIE, SECTIES } from './inhoud'
import { KAARTEN, aantalVarianten, trekKaarten, volgendeOpgave } from './kaarten'
import { MISVATTING } from './misvattingen'
import { STELLING_GROEPEN, isSpiegel, maakStellingOpgave, variantSleutels } from './stellingen'
import { CHEM_HOOFDSTUKKEN } from './types'

const MET_GENERATOREN = CHEM_HOOFDSTUKKEN.filter((h) => KAARTEN.filter((k) => k.hoofdstuk === h && k.herkomst === 'gen').length >= 3)

describe('per hoofdstuk', () => {
  beforeEach(() => wisGezien())
  it('er zijn hoofdstukken met generatoren (nu H6–H8)', () => {
    expect(MET_GENERATOREN).toEqual(expect.arrayContaining(['CH6', 'CH7', 'CH8']))
  })
  for (const h of MET_GENERATOREN) {
    it(`${h}: 250 trekkingen geven ≥ 90 % verschillende vragen`, () => {
      wisGezien()
      const rng = mulberry32(Number(h.slice(2)) * 101)
      const kaarten = KAARTEN.filter((k) => k.hoofdstuk === h)
      const vragen = trekKaarten(kaarten, 250, rng).map((k) => volgendeOpgave(k, rng)).map((o) => `${o.stam}|${o.opties.map((x) => x.tekst).sort().join('|')}`)
      const uniek = new Set(vragen).size
      expect(uniek / 250, `${h}: ${uniek} verschillende vragen`).toBeGreaterThanOrEqual(0.9)
    })
    it(`${h}: handgeschreven + generatoren ≥ 250 varianten`, () => {
      const rng = mulberry32(7)
      const n = KAARTEN.filter((k) => k.hoofdstuk === h && (k.herkomst === 'gen' || k.herkomst === 'hand')).reduce((s, k) => s + aantalVarianten(k, 600, rng), 0)
      expect(n, `${h}: ${n} varianten`).toBeGreaterThanOrEqual(250)
    })
  }
})

const optie = z.object({ tekst: z.string().min(1), juist: z.boolean(), waarom: z.string().optional(), misvatting: z.string().optional() })
const opgave = z.object({
  variant: z.string(), hoofdstuk: z.enum(CHEM_HOOFDSTUKKEN as [string, ...string[]]), sectie: z.string(), stam: z.string().min(5),
  opties: z.array(optie).min(2), stappen: z.array(z.string()), redeneringen: z.array(z.object({ tekst: z.string(), juist: z.boolean() })),
  bron: z.string().min(3),
})

describe('schema van de geïmporteerde bank', () => {
  it('handgeschreven en oude examenvragen', () => {
    const ids = new Set<string>()
    for (const v of [...HAND, ...OUD]) {
      expect(ids.has(v.id), v.id).toBe(false)
      ids.add(v.id)
      const r = opgave.safeParse(v.opgave)
      expect(r.success, `${v.id}: ${r.error?.message}`).toBe(true)
      expect(HOOFDSTUK_VAN_SECTIE.get(v.opgave.sectie), `${v.id}: sectie ${v.opgave.sectie}`).toBe(v.opgave.hoofdstuk)
      for (const o of v.opgave.opties) if (o.misvatting) expect(MISVATTING.has(o.misvatting), `${v.id}: ${o.misvatting}`).toBe(true)
    }
    for (const v of OUD) expect(v.zitting, v.id).toMatch(/\S/)
  })
  it('stellingen, misvattingen en formules', () => {
    const st = z.object({ id: z.string(), hoofdstuk: z.string(), sectie: z.string(), onderwerp: z.string().min(2), tekst: z.string().min(5), juist: z.boolean(), waarom: z.string().min(3), bron: z.string() })
    for (const s of STELLINGEN) {
      expect(st.safeParse(s).success, s.id).toBe(true)
      expect(SECTIES.has(s.sectie), `${s.id}: ${s.sectie}`).toBe(true)
      if (s.misvatting) expect(MISVATTING.has(s.misvatting), `${s.id}: ${s.misvatting}`).toBe(true)
    }
    expect(new Set(MISVATTINGEN_BANK.map((m) => m.id)).size).toBe(MISVATTINGEN_BANK.length)
    const fo = z.object({ id: z.string(), naam: z.string(), latex: z.string(), wanneer: z.string(), aannames: z.array(z.string()), opExamen: z.boolean(), hoofdstuk: z.string(), bron: z.string() })
    for (const f of FORMULES) expect(fo.safeParse(f).success, f.id).toBe(true)
    expect(FORMULES.filter((f) => f.opExamen).map((f) => f.id).sort()).toEqual(['CH7-f-buffer', 'CH8-f-kookpuntsverhoging'])
  })
})

describe('stellingen', () => {
  it('twee stellingen in één vraag zijn nooit elkaars spiegelbeeld', () => {
    for (const g of STELLING_GROEPEN) {
      for (const s of variantSleutels(g).filter((k) => k.startsWith('t|'))) {
        const [, a, b] = s.split('|')
        const sa = g.stellingen.find((x) => x.id === a)!
        const sb = g.stellingen.find((x) => x.id === b)!
        expect(isSpiegel(sa, sb), `${g.id}: ${a} / ${b}`).toBe(false)
      }
    }
  })
  it('elke variant heeft precies één juiste optie', () => {
    const rng = mulberry32(5)
    for (const g of STELLING_GROEPEN) for (const s of variantSleutels(g).slice(0, 30)) {
      const o = maakStellingOpgave(g, s, rng)
      expect(o.opties.filter((x) => x.juist).length, `${g.id} ${s}`).toBe(1)
    }
  })
})
