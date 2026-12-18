import { describe, expect, it } from 'vitest'
import { VAKKEN, gevolgdeVakken, groepLabel, groepeer, jaarLabel, jaarVan, keuzeGemaakt, opleidingVan, toonOpleiding, zetKeuze, type VakInfo } from './register'

const vak = (id: string, extra: Partial<VakInfo>): VakInfo => ({ id: id as VakInfo['id'], naam: id, kort: id, icon: 'Sigma', basis: `/${id}`, uitleg: '', sessie: '', paginas: [], ...extra })

describe('opleidingen (geneeskunde / tandheelkunde)', () => {
  it('elk bestaand geneeskundevak blijft geneeskunde met hetzelfde groepslabel', () => {
    const genees = ['anatomie', 'anatomie2', 'histologie', 'biochemie', 'celbiologie', 'psychologie', 'nefro', 'adem', 'biostatistiek', 'oncologie', 'epidemiologie', 'zorgtraject', 'spijs', 'mpv']
    for (const id of genees) {
      const v = VAKKEN.find((x) => x.id === id)
      if (!v) continue // kan ontbreken als een andere chat het vak hernoemt; de rest moet kloppen
      expect(opleidingVan(v), id).toBe('geneeskunde')
      expect(jaarLabel(v), id).toBe(v.jaar ?? '1e bachelor')
    }
    for (const id of ['thk-biostatistiek', 'ontleedkunde-thk', 'chemie']) {
      const v = VAKKEN.find((x) => x.id === id)!
      expect(opleidingVan(v), id).toBe('tandheelkunde')
      expect(jaarLabel(v), id).toBe('Tandheelkunde · 1e bachelor')
    }
  })
  it('herkent de twee compat-jaarteksten van andere chats', () => {
    for (const jaar of ['1e bachelor THK', 'Tandheelkunde – 1e bachelor']) {
      expect(opleidingVan({ jaar }), jaar).toBe('tandheelkunde')
      expect(jaarVan({ jaar }), jaar).toBe('1e bachelor')
    }
    expect(opleidingVan({ jaar: '2e bachelor' })).toBe('geneeskunde')
    expect(opleidingVan({})).toBe('geneeskunde')
    expect(opleidingVan({ opleiding: 'tandheelkunde', jaar: '1e bachelor' })).toBe('tandheelkunde')
    expect(jaarVan({})).toBe('1e bachelor')
  })
  it('groepslabels: geneeskunde ongewijzigd, tandheelkunde met de opleiding erbij', () => {
    expect(groepLabel('geneeskunde', '2e bachelor')).toBe('2e bachelor')
    expect(groepLabel('tandheelkunde', '1e bachelor')).toBe('Tandheelkunde · 1e bachelor')
  })
  it('groepeert per opleiding en jaar, ook met compat-jaarteksten', () => {
    const lijst = [vak('a', {}), vak('b', { jaar: '2e bachelor' }), vak('t1', { opleiding: 'tandheelkunde', jaar: '1e bachelor' }), vak('t2', { jaar: '1e bachelor THK' }), vak('t3', { jaar: 'Tandheelkunde – 1e bachelor' })]
    const g = groepeer(lijst)
    expect(g.map((x) => [x.label, x.vakken.map((v) => v.id)])).toEqual([
      ['1e bachelor', ['a']], ['2e bachelor', ['b']], ['Tandheelkunde · 1e bachelor', ['t1', 't2', 't3']],
    ])
    expect(groepeer(lijst, 'tandheelkunde')).toHaveLength(1)
  })
  it('gevolgde vakken per opleiding; oude keuze geldt alleen voor geneeskunde', () => {
    const lijst = [vak('a', {}), vak('b', {}), vak('t1', { opleiding: 'tandheelkunde' }), vak('t2', { jaar: '1e bachelor THK' })]
    const oud = { gevolgd: ['a'] }
    expect(keuzeGemaakt(oud, 'geneeskunde')).toBe(true)
    expect(keuzeGemaakt(oud, 'tandheelkunde')).toBe(false)
    expect(gevolgdeVakken(lijst, 'geneeskunde', oud).map((v) => v.id)).toEqual(['a'])
    expect(gevolgdeVakken(lijst, 'tandheelkunde', oud).map((v) => v.id)).toEqual(['t1', 't2'])
    expect(gevolgdeVakken(lijst, 'geneeskunde', { gevolgd: null }).map((v) => v.id)).toEqual(['a', 'b'])
    const na = zetKeuze(oud, 'tandheelkunde', ['t2'], lijst)
    expect(na).toEqual({ gevolgd: ['a', 't2'], gekozenVoor: ['geneeskunde', 'tandheelkunde'] })
    expect(gevolgdeVakken(lijst, 'geneeskunde', na).map((v) => v.id)).toEqual(['a'])
    // wie nog niets koos en alleen tandheelkunde kiest, ziet bij geneeskunde nog alles
    const nieuw = zetKeuze({ gevolgd: null }, 'tandheelkunde', ['t1'], lijst)
    expect(gevolgdeVakken(lijst, 'geneeskunde', nieuw).map((v) => v.id)).toEqual(['a', 'b'])
    expect(gevolgdeVakken(lijst, 'tandheelkunde', nieuw).map((v) => v.id)).toEqual(['t1'])
  })
  it('valt terug op een opleiding met vakken', () => {
    expect(toonOpleiding('tandheelkunde', [vak('a', {})])).toBe('geneeskunde')
    expect(toonOpleiding(undefined)).toBe('geneeskunde')
  })
})
