import { describe, expect, it } from 'vitest'
import { TABELLEN } from './matrix'
import { MODULE_BY_ID, MODULES, herstelt, propageer } from './netwerk'

const m = (id: string) => MODULE_BY_ID.get(id)!
const ing = (id: string, naam: string) => m(id).ingrepen.find((i) => i.naam.includes(naam))!

describe('netwerken', () => {
  it('verwijst alleen naar bestaande knopen', () => {
    for (const x of MODULES) {
      for (const [a, b] of x.kanten) expect([x.knopen[a], x.knopen[b]], x.id).not.toContain(undefined)
      for (const i of x.ingrepen) expect(x.knopen[i.knoop], `${x.id} ${i.naam}`).toBeTruthy()
    }
  })
  it('cholera: cAMP en watersecretie stijgen', () => {
    const c = ing('camp', 'cholera')
    const e = propageer(m('camp'), c.knoop, c.richting)
    expect([e.get('gs'), e.get('camp'), e.get('water')]).toEqual([1, 1, 1])
  })
  it('digitalis verhoogt Ca²⁺ en contractiekracht', () => {
    const e = propageer(m('digitalis'), 'pomp', -1)
    expect([e.get('nai'), e.get('cai'), e.get('kracht')]).toEqual([1, 1, 1])
  })
  it('bij oncogeen Ras helpt stroomafwaarts, niet stroomopwaarts', () => {
    const ras = ing('mapk', 'Ras-mutatie')
    const h = (n: string) => herstelt(m('mapk'), ras, ing('mapk', n), 'prolif')
    expect(h('MEK-remmer')).toBe('ja')
    expect(h('Raf-remmer')).toBe('ja')
    expect(h('activator van de MAP-kinasefosfatase')).toBe('ja')
    expect(h('antilichaam')).toBe('nee')
    expect(h('GRB2')).toBe('nee')
  })
})

describe('vergelijkingstabellen', () => {
  it('elke rij heeft één waarde per eigenschap', () => {
    for (const t of TABELLEN) for (const [naam, w] of t.rijen) expect([naam, w.length, /^[01·]+$/.test(w)]).toEqual([naam, t.eigenschappen.length, true])
  })
})
