import { describe, expect, it } from 'vitest'
import { mulberry32, type Vraag } from '../../lib/questions'
import { aantalVragen, ECHT, PRESETS, perDeel, scoreItem, stelSamen, totaal } from './examen'

const mc = (n: number): Vraag => ({ kaartId: 'x', type: 'thk', vorm: 'mc', hoofdstuk: 'H1', prof: 'hoofdhals', soort: 'strik' as never, prompt: '?', opties: Array.from({ length: n }, (_, i) => ({ id: String(i), tekst: String(i) })), juisteIds: ['0'], antwoordTekst: '0', bron: '' })
const typ: Vraag = { kaartId: 'y', type: 'thk', vorm: 'typ', hoofdstuk: 'H1', prof: 'hoofdhals', soort: 'benoemen' as never, prompt: '?', geaccepteerd: ['foramen ovale'], antwoordTekst: 'foramen ovale', bron: '' }

describe('proefexamen THK: score', () => {
  it('meerkeuze: +1 / −1/(n−1) / blanco 0', () => {
    expect(scoreItem(mc(4), { keuze: '0' }).punten).toBe(1)
    expect(scoreItem(mc(4), { keuze: '2' }).punten).toBeCloseTo(-1 / 3)
    expect(scoreItem(mc(4), { keuze: null }).punten).toBe(0)
    expect(scoreItem(mc(4), null).oordeel).toBe('blanco')
  })
  it('juist/fout: fout kost een volledig punt', () => {
    expect(scoreItem(mc(2), { keuze: '1' }).punten).toBe(-1)
  })
  it('open en benoemen: 1, bijna ½, fout 0, nooit negatief', () => {
    expect(scoreItem(typ, { tekst: 'Foramen ovale' }).punten).toBe(1)
    const bijna = scoreItem(typ, { tekst: 'foramen ovalis' })
    expect(bijna.oordeel).toBe('bijna')
    expect(bijna.punten).toBe(0.5)
    expect(scoreItem(typ, { tekst: 'foramen rotundum' }).punten).toBe(0)
    expect(scoreItem(typ, { tekst: '' }).oordeel).toBe('blanco')
  })
  it('totaal op 20 wordt niet negatief', () => {
    const s = totaal([{ punten: -1, max: 1, oordeel: 'fout' }, { punten: 0, max: 1, oordeel: 'blanco' }])
    expect(s.op20).toBe(0)
    expect(totaal([{ punten: 1, max: 1, oordeel: 'juist' }, { punten: 0.5, max: 1, oordeel: 'bijna' }]).op20).toBe(15)
  })
})

describe('proefexamen THK: samenstelling', () => {
  const s = stelSamen(ECHT, mulberry32(7))
  it('volgt de blauwdruk van het echte examen', () => {
    const tel = (deel: string, soort: string) => s.items.filter((i) => i.deel === deel && i.soort === soort).length
    expect(s.tekort).toEqual([])
    expect(s.items.length).toBe(aantalVragen(ECHT))
    expect([tel('hoofdhals', 'open'), tel('hoofdhals', 'mc'), tel('hoofdhals', 'jf')]).toEqual([30, 30, 24])
    expect([tel('lichaam', 'open'), tel('lichaam', 'mc'), tel('lichaam', 'jf')]).toEqual([20, 20, 13])
    expect(tel('osteo', 'benoem')).toBe(25)
    expect(s.items.filter((i) => i.deel === 'osteo' && i.spec.regio === 'hoofdhals').length).toBe(15)
  })
  it('geen dubbele kaarten en geen twijfel', () => {
    const ids = s.items.map((i) => i.spec.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(s.items.some((i) => i.spec.teControleren)).toBe(false)
  })
  it('de vorm klopt: open = typen, meerkeuze = 4 opties, J/F = 2 opties, benoemen met figuur', () => {
    for (const it of s.items) {
      if (it.soort === 'open') expect(it.vraag.vorm).toBe('typ')
      if (it.soort === 'mc') expect(it.vraag.opties?.length).toBe(4)
      if (it.soort === 'jf') expect(it.vraag.opties?.length).toBe(2)
      if (it.soort === 'benoem') expect(it.vraag.figuur).toBeTruthy()
    }
  })
  it('elke preset is samen te stellen en geeft scores per deel', () => {
    for (const p of PRESETS) {
      const x = stelSamen(p.blauwdruk, mulberry32(3))
      expect(x.items.length, p.id).toBe(aantalVragen(p.blauwdruk))
      const d = perDeel(x.items, x.items.map(() => ({ punten: 1, max: 1 as const, oordeel: 'juist' as const })))
      for (const sc of Object.values(d)) expect(sc!.op20).toBe(20)
    }
  })
})
