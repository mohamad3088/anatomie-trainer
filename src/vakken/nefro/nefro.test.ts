import { describe, expect, it } from 'vitest'
import { maakVraagVoor, vakVan } from '../../lib/vakken'
import { mulberry32 } from '../../lib/questions'
import { AANTAL, DELEN, bouwNefroExamen, score, type Antwoord, type NefroExamenConfig } from './examen'
import { LEERSTOF, SECTIES, nummer } from './inhoud'
import { NEFRO_SPECS, VRAGEN, maakNefroVraag } from './kaarten'
import { NEFRO_STANDAARD, planNefro } from './opslag'

const cfg: NefroExamenConfig = { vak: 'nefro', verdeling: '2026', duurMin: 120, hoofdstukken: LEERSTOF.map((h) => nummer(h.id)) }

describe('nier en urinewegen: kaarten', () => {
  it('heeft een kaart per vraag, met een vast en uniek id', () => {
    expect(NEFRO_SPECS.length).toBe(VRAGEN.length)
    expect(new Set(NEFRO_SPECS.map((s) => s.id)).size).toBe(NEFRO_SPECS.length)
    for (const s of NEFRO_SPECS) {
      expect(s.id).toMatch(/^nu:h\d+-\d+$/)
      expect(vakVan(s.id)).toBe('nefro')
      expect(SECTIES.has(s.sectie)).toBe(true)
    }
  })

  it('bouwt van elke kaart een vraag met precies één juist antwoord', () => {
    for (const s of NEFRO_SPECS) {
      const v = maakVraagVoor(s, {} as never, { rng: mulberry32(3) })!
      if (v.vorm === 'bespreek') expect(v.checklist!.length).toBeGreaterThan(0)
      else {
        expect(v.juisteIds).toHaveLength(1)
        expect(new Set(v.opties!.map((o) => o.tekst)).size).toBe(v.opties!.length)
      }
    }
  })

  it('houdt de volgorde van juist/fout en schudt meerkeuze zonder het antwoord te verliezen', () => {
    for (const s of NEFRO_SPECS.filter((x) => x.kaartSoort !== 'tekenen')) {
      const bron = VRAGEN.find((v) => `nu:${v.id.replace(/^nu-/, '')}` === s.id)!
      const v = maakNefroVraag(s, { rng: mulberry32(11) })!
      expect(v.antwoordTekst).toBe(bron.opties[bron.juist!])
      if (bron.type === 'juistfout') expect(v.opties!.map((o) => o.tekst)).toEqual(bron.opties)
    }
  })
})

describe('nier en urinewegen: proefexamen', () => {
  it('volgt de examenvorm en herhaalt geen vraag', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const items = bouwNefroExamen(cfg, mulberry32(seed))
      for (const d of DELEN) expect(items.filter((x) => x.deel === d)).toHaveLength(AANTAL[d])
      expect(new Set(items.map((x) => x.vraag.id)).size).toBe(items.length)
      const groot = items.filter((x) => x.deel === 'groot').map((x) => x.vraag)
      expect(new Set(groot.map((v) => v.casusId)).size).toBe(1)
      expect(groot.every((v) => v.hoofdstuk === 10 && v.type === 'mc')).toBe(true)
    }
  })

  it('past giscorrectie alleen toe op juist/fout en gaat niet onder nul', () => {
    const rij = (deel: Antwoord['deel'], n: number, juist: boolean): Antwoord[] => Array.from({ length: n }, () => ({ deel, juist, blanco: false }))
    const open: Antwoord = { deel: 'open', juist: false, blanco: false, aandeel: 1 }
    const rest = [...rij('beeld', 5, true), ...rij('groot', 5, true), ...rij('klein', 9, true)]
    expect(score([open, ...rij('juistfout', 15, true), ...rest], '2026').totaal).toBe(20)
    const fout = score([open, ...rij('juistfout', 15, false), ...rest], '2026')
    expect(fout.juistfout).toBe(0)
    expect(fout.totaal).toBe(15)
    expect(score([...rij('juistfout', 10, true), ...rij('juistfout', 5, false)], '2026').juistfout).toBeCloseTo(1.67, 2)
  })
})

describe('nier en urinewegen: planning', () => {
  it('zet nieuwe kaarten in de dagelijkse sessie', () => {
    const plan = planNefro(NEFRO_STANDAARD, new Map())
    expect(plan.volgorde.length).toBe(NEFRO_STANDAARD.nieuwPerDag)
    expect(plan.volgorde.every((s) => s.id.startsWith('nu:'))).toBe(true)
  })
})
