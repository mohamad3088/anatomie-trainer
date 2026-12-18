import { describe, expect, it } from 'vitest'
import ruw from './inhoud/samenvatting.json'
import { isMondzorgKaart, vakVan } from '../../lib/vakken'
import { jaarVan, opleidingVan, vakInfo, vakVanRoute } from '../register'
import { aftelling, examenMoment } from './aftelling'
import { ALLE_DELEN, GROTE_LIJN, HOOFDSTUKKEN, LEERSTOF, NIET_VERWERKT, OEFENVRAGEN, SECTIES, hoofdstukVanSectie, kort, type Blok } from './inhoud'
import { PMZ_SPECS } from './kaarten'
import { ontleed } from './ui/Tekst'

const BLOKSOORTEN = ['p', 'kop4', 'ul', 'ol', 'tabel', 'figuur', 'formule', 'callout']
const MARKERS = ['les', 'dia', 'cursus', 'aanvulling', 'oud-examen', 'letop', 'ezelsbruggetje']

describe('samenvatting.json', () => {
  it('heeft PM0–PM13 en de drie Z-delen', () => {
    expect(HOOFDSTUKKEN.map((h) => h.id)).toEqual(Array.from({ length: 14 }, (_, i) => `PM${i}`))
    expect([GROTE_LIJN.id, OEFENVRAGEN.id, NIET_VERWERKT.id]).toEqual(['PMZ1', 'PMZ2', 'PMZ3'])
    expect(LEERSTOF).toHaveLength(13)
    expect(Object.keys(ruw).sort()).toEqual(['grotelijn', 'hoofdstukken', 'nietverwerkt', 'oefenvragen'])
  })

  it('elk hoofdstuk heeft een titel (zonder "Hoofdstuk N:") en minstens één sectie', () => {
    for (const h of ALLE_DELEN) {
      expect(h.titel.trim().length, h.id).toBeGreaterThan(3)
      expect(h.titel).not.toMatch(/^Hoofdstuk \d/)
      expect(h.secties.length, h.id).toBeGreaterThan(0)
    }
    expect(HOOFDSTUKKEN[7].titel).toBe('Fluoride')
  })

  it('sectie-id\'s zijn uniek over het hele vak en hebben de vorm pm<H>-<slug>', () => {
    const ids = ALLE_DELEN.flatMap((h) => h.secties.map((s) => s.id))
    expect(new Set(ids).size).toBe(ids.length)
    expect(SECTIES.size).toBe(ids.length)
    for (const h of HOOFDSTUKKEN) for (const s of h.secties) expect(s.id).toMatch(new RegExp(`^pm${h.id.slice(2)}-[a-z0-9]+(-[a-z0-9]+)*$`))
    for (const [d, pre] of [[GROTE_LIJN, 'pmz1'], [OEFENVRAGEN, 'pmz2'], [NIET_VERWERKT, 'pmz3']] as const)
      for (const s of d.secties) expect(s.id.startsWith(`${pre}-`)).toBe(true)
  })

  it('elke sectie heeft een titel en geldige blokken', () => {
    for (const h of ALLE_DELEN)
      for (const s of h.secties) {
        expect(s.titel.trim(), s.id).not.toBe('')
        expect(s.titel, s.id).not.toMatch(/\*/)
        expect(s.blokken.length, s.id).toBeGreaterThan(0)
        for (const b of s.blokken as Blok[]) {
          expect(BLOKSOORTEN, s.id).toContain(b.t)
          if ('m' in b && b.m) for (const m of b.m) expect(MARKERS).toContain(m)
          if (b.t === 'ul' || b.t === 'ol') expect(b.items.length).toBeGreaterThan(0)
          if (b.t === 'tabel') expect(b.rijen.length).toBeGreaterThan(1)
          if (b.t === 'figuur') expect(b.bestand).toMatch(/\.(jpg|png)$/)
          if (b.t === 'p' || b.t === 'callout') expect(b.tekst).not.toMatch(/^\s*(#|!\[|```|\*!!)/)
        }
      }
  })

  it('markers, callouts, tabellen, figuren en formules komen door', () => {
    const blokken = ALLE_DELEN.flatMap((h) => h.secties.flatMap((s) => s.blokken))
    const m = new Set(blokken.flatMap((b) => ('m' in b && b.m) || []))
    for (const x of ['les', 'dia', 'cursus', 'aanvulling', 'oud-examen', 'letop']) expect(m.has(x as never), x).toBe(true)
    expect(blokken.filter((b) => b.t === 'figuur')).toHaveLength(33)
    expect(blokken.some((b) => b.t === 'tabel')).toBe(true)
    expect(blokken.some((b) => b.t === 'formule' && b.tex)).toBe(true)
    // de Let op's van de hoofdstukken zijn genummerd (PM<n>-LO<k>), die van Z1–Z3 niet
    const letop = HOOFDSTUKKEN.flatMap((h) => h.secties.flatMap((s) => s.blokken)).filter((b) => b.t === 'callout' && b.soort === 'letop')
    expect(letop.length).toBeGreaterThan(40)
    expect(letop.every((b) => b.t === 'callout' && /^PM\d+-LO\d+$/.test(b.lo ?? ''))).toBe(true)
  })

  it('H7 heeft deel 1 en deel 2; de secties erna dragen hun deel', () => {
    const h7 = HOOFDSTUKKEN[7]
    const delen = [...new Set(h7.secties.map((s) => s.deel).filter(Boolean))]
    expect(delen).toHaveLength(2)
    expect(delen[0]).toMatch(/^Deel 1/)
    expect(delen[1]).toMatch(/^Deel 2/)
    expect(h7.secties.find((s) => s.id === 'pm7-acute-toxiciteit')?.deel).toMatch(/^Deel 2/)
  })

  it('hoofdstukVanSectie en kort', () => {
    expect(hoofdstukVanSectie('pm10-drie-rijstroken')).toBe(10)
    expect(kort('PM10')).toBe('H10')
    expect(kort('PM0')).toBe('')
    expect(kort('PMZ1')).toBe('')
  })
})

describe('registratie', () => {
  it('vak mondzorg: /pmz, tandheelkunde 1e bachelor, kaart-prefix pm:', () => {
    const v = vakInfo('mondzorg')
    expect(v.basis).toBe('/pmz')
    expect(v.sessie).toBe('/pmz/sessie')
    expect(v.kort).toBe('PMZ')
    expect(opleidingVan(v)).toBe('tandheelkunde')
    expect(jaarVan(v)).toBe('1e bachelor')
    expect(vakVanRoute('/pmz/lezen/pm7-acute-toxiciteit')).toBe('mondzorg')
    expect(vakVan('pm:zp:kleur')).toBe('mondzorg')
    expect(isMondzorgKaart('pm:zp:kleur')).toBe(true)
    // andere vakken blijven bij hun vak
    expect(vakVan('on:v:1')).toBe('oncologie')
    expect(vakVan('fig:x')).toBe('anatomie')
  })

  it('de vragenbank is (nog) leeg maar geldig', () => {
    expect(Array.isArray(PMZ_SPECS)).toBe(true)
    for (const s of PMZ_SPECS) {
      expect(s.id.startsWith('pm:')).toBe(true)
      expect(SECTIES.has(s.sectie)).toBe(true)
      expect(s.bron.trim()).not.toBe('')
    }
  })
})

describe('aftelling en tekst', () => {
  it('examen op 22 januari 2027 om 8u30', () => {
    const e = examenMoment('2027-01-22')
    expect([e.getFullYear(), e.getMonth(), e.getDate(), e.getHours(), e.getMinutes()]).toEqual([2027, 0, 22, 8, 30])
    expect(aftelling(e, new Date(2027, 0, 21, 7, 0))).toEqual({ dagen: 1, uren: 1, minuten: 30, voorbij: false })
    expect(aftelling(e, new Date(2027, 0, 23)).voorbij).toBe(true)
  })

  it('$…$ is één formulestuk, sterretjes erbuiten zijn opmaak', () => {
    const s = ontleed('**vet** en $a*b$ en *cursief*')
    expect(s.find((x) => x.tex)?.tekst).toBe('$a*b$')
    expect(s.find((x) => x.tekst === 'vet')?.vet).toBe(true)
    expect(s.find((x) => x.tekst === 'cursief')?.cursief).toBe(true)
  })
})
