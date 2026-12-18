// Biologie THK, fase 1: samenvatting en vergelijkingstabellen.
import { describe, expect, it } from 'vitest'
import { vakVan } from '../../lib/vakken'
import { VAKKEN, kernPaginas, vakVanRoute } from '../register'
import { ALLE_DELEN, HOOFDSTUKKEN, LEERSTOF, SECTIES, plat, sectieTekst } from './inhoud'
import { VERGELIJKINGEN, cellen } from './vergelijk'

const vlak = (t: string) => plat(t).replace(/\s+/g, ' ').trim()

describe('biologie THK: register en id\'s', () => {
  it('staat in het register bij tandheelkunde, 1e bachelor, met de vaste indeling', () => {
    const v = VAKKEN.find((x) => x.id === 'biologie-thk')!
    expect(v.jaar).toBe('1e bachelor')
    expect(v.opleiding).toBe('tandheelkunde')
    expect(kernPaginas(v).map((p) => p.label)).toEqual(['Start', 'Lezen', 'Oefenen', 'Proefexamen'])
    expect(vakVanRoute('/thk-bio/lezen')).toBe('biologie-thk')
    expect(vakVan('bt:gen:x')).toBe('biologie-thk')
  })
  it('hoofdstukken BT0–BT11, leerstof BT1–BT11, sectie-id\'s uniek en met bt-voorvoegsel', () => {
    expect(HOOFDSTUKKEN.map((h) => h.id)).toEqual(Array.from({ length: 12 }, (_, i) => `BT${i}`))
    expect(LEERSTOF).toHaveLength(11)
    const ids = ALLE_DELEN.flatMap((h) => h.secties.map((s) => s.id))
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(id).toMatch(/^bt(z?\d+)-/)
  })
})

describe('biologie THK: vergelijkingstabellen', () => {
  it('ids uniek, elke rij even breed als de kolommen, minstens 2 ingevulde cellen per tabel', () => {
    const ids = VERGELIJKINGEN.map((v) => v.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const v of VERGELIJKINGEN) {
      for (const r of v.rijen) expect(r.cellen, `${v.id} ${r.label}`).toHaveLength(v.kolommen.length)
      expect(cellen(v).length).toBeGreaterThanOrEqual(2)
    }
  })
  it('elke cel is een letterlijk citaat uit de opgegeven sectie (niets verzonnen)', () => {
    for (const v of VERGELIJKINGEN)
      for (const { cel, label } of cellen(v)) {
        expect(SECTIES.has(cel!.sectie), `${v.id}: sectie ${cel!.sectie}`).toBe(true)
        const bron = sectieTekst(cel!.sectie)
        for (const t of cel!.tekst) expect(bron.includes(vlak(t)), `${v.id} / ${label}: "${t}" niet in ${cel!.sectie}`).toBe(true)
      }
  })
  it('de onderwerpen uit de opdracht zijn er', () => {
    const titels = VERGELIJKINGEN.map((v) => v.titel).join(' | ')
    for (const w of ['B-cel vs T-cel', 'MHC klasse I vs klasse II', 'antilichamen', 'Aangeboren vs verworven', 'Sympathicus vs parasympathicus', 'Lipofiele vs hydrofiele', 'Neurohypofyse vs adenohypofyse', 'Kiembladen', 'Stamcelpotentie', 'Vertering per plaats', 'Prokaryoot vs eukaryoot', 'Graduele potentiaal vs actiepotentiaal', 'Vergelijkende biologie'])
      expect(titels).toContain(w)
  })
})
