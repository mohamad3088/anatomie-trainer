// MFP bloedsomloop fase 1: samenvatting, sectie-id's (gelijk aan de vragenbank), registratie en tekstweergave.
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { BLOED_PREFIX, vakVan } from '../../lib/vakken'
import { vakInfo } from '../register'
import { ALLE_DELEN, HOOFDSTUKKEN, LEERSTOF, NIET_VERWERKT, OEFENVRAGEN, GROTE_LIJN, SECTIES, deelVan, kinderen, leesbaar } from './inhoud'
import { getoond, isExamenMerk, ontleed } from './tekst'

const SECTIES_JSON = path.resolve(__dirname, '../../../../2e bachelor/MFP bloedsomloop/vragen/SECTIES.json')

describe('samenvatting', () => {
  it('heeft BL0–BL16 en de slotdelen BLZ1–BLZ3', () => {
    expect(HOOFDSTUKKEN.map((h) => h.id)).toEqual(Array.from({ length: 17 }, (_, i) => `BL${i}`))
    expect([GROTE_LIJN.id, OEFENVRAGEN.id, NIET_VERWERKT.id]).toEqual(['BLZ1', 'BLZ2', 'BLZ3'])
    expect(LEERSTOF).toHaveLength(16)
  })

  it('heeft unieke sectie-id’s met het voorvoegsel van hun hoofdstuk', () => {
    const ids = ALLE_DELEN.flatMap((h) => h.secties.map((s) => s.id))
    expect(new Set(ids).size).toBe(ids.length)
    for (const h of ALLE_DELEN) for (const s of h.secties) expect(s.id.startsWith(`${h.id.toLowerCase()}-`)).toBe(true)
  })

  it.skipIf(!fs.existsSync(SECTIES_JSON))('bevat elke sectie-id van de vragenbank (vragen/SECTIES.json)', () => {
    const verwacht = JSON.parse(fs.readFileSync(SECTIES_JSON, 'utf8')) as { sectie: string; niveau: number; ouder: string | null }[]
    for (const v of verwacht) {
      const s = SECTIES.get(v.sectie)
      expect(s, v.sectie).toBeDefined()
      expect(s!.niveau).toBe(v.niveau)
      expect(s!.ouder ?? null).toBe(v.ouder)
    }
  })

  it('een ###-kop zonder tekst heeft subsecties', () => {
    for (const s of SECTIES.values()) if (!s.blokken.length) expect(kinderen(s.id).length, s.id).toBeGreaterThan(0)
    expect(LEERSTOF.every((h) => leesbaar(h).length > 0)).toBe(true)
  })

  it('kent elk leerstofhoofdstuk een docent toe', () => {
    for (const h of LEERSTOF) expect(deelVan(h.id), h.id).not.toBeNull()
    expect(deelVan('BL4')?.docent).toBe('prof. Haemers')
    expect(deelVan('BL13')?.deel).toBe('Morfologie')
  })
})

describe('tekst', () => {
  it('maakt van markeringen labels en laat geen sterretjes over', () => {
    const s = ontleed('*(les)* Het **ST-segment** is *iso-elektrisch* *(fysiologie, meerkeuze, onvolledige reconstructie)*')
    expect(s.filter((x) => x.merk).map((x) => x.merk)).toEqual(['les', 'fysiologie, meerkeuze, onvolledige reconstructie'])
    expect(s.find((x) => x.tekst === 'ST-segment')?.vet).toBe(true)
    expect(getoond('**a** en *b*')).toBe('a en b')
    expect(isExamenMerk('proefexamen')).toBe(true)
    expect(isExamenMerk('les')).toBe(false)
  })
})

describe('registratie', () => {
  it('heeft id bloedsomloop, routes onder /bloed en kaart-id’s bl:', () => {
    const v = vakInfo('bloedsomloop')
    expect(v.basis).toBe('/bloed')
    expect(v.jaar).toBe('2e bachelor')
    expect(v.paginas.every((p) => p.to.startsWith('/bloed'))).toBe(true)
    expect(BLOED_PREFIX).toBe('bl:')
    expect(vakVan('bl:gen:hartas')).toBe('bloedsomloop')
  })
})
