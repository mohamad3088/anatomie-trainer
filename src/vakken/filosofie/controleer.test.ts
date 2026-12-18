import { describe, expect, it } from 'vitest'
import { afstand, controleer, normaliseer } from './controleer'

const ANDERE = ['falsificatie', 'verificatie', 'corroboratie', 'gefalsifieerd', 'materialisme', 'dualisme', 'normativisme', 'naturalisme']

describe('filosofie: antwoordcontrole invulvragen', () => {
  it('hoofdletters, accenten, koppeltekens en spaties tellen niet', () => {
    expect(normaliseer('Anti-natalisme')).toBe(normaliseer('antinatalisme'))
    expect(controleer('INTUITIE', { begrip: 'intuïtie' }).uitslag).toBe('juist')
    expect(controleer('anti natalisme', { begrip: 'anti-natalisme' }).uitslag).toBe('juist')
    expect(controleer('Wetenschappelijk-realisme', { begrip: 'wetenschappelijk realisme' }).uitslag).toBe('juist')
    expect(controleer('  de metafysica. ', { begrip: 'metafysica' }).uitslag).toBe('juist')
  })

  it('varianten uit de bank zijn juist', () => {
    expect(controleer('ontologie', { begrip: 'metafysica', varianten: ['ontologie'] }).uitslag).toBe('juist')
    expect(controleer('ableism', { begrip: 'validisme', varianten: ['ableism'] }).punten).toBe(1)
  })

  it('een kleine spelfout is "bijna": half punt in Oefenen, 0 in het proefexamen (streng)', () => {
    const r = controleer('falsifieerbaarhied', { begrip: 'falsifieerbaarheid' }, { andere: ANDERE })
    expect(r.uitslag).toBe('bijna')
    expect(r.punten).toBe(0.5)
    expect(r.juisteVorm).toBe('falsifieerbaarheid')
    const s = controleer('falsifieerbaarhied', { begrip: 'falsifieerbaarheid' }, { andere: ANDERE, streng: true })
    expect(s.uitslag).toBe('bijna')
    expect(s.punten).toBe(0)
    expect(controleer('dualisem', { begrip: 'dualisme' }).uitslag).toBe('bijna')
  })

  it('een ander bestaand begrip is nooit "bijna"', () => {
    const r = controleer('falsificatie', { begrip: 'falsifieerbaarheid' }, { andere: ANDERE })
    expect(r.uitslag).toBe('fout')
    expect(r.anderBegrip).toBe('falsificatie')
    // dichter bij een ander begrip dan bij het juiste
    const n = controleer('naturalism', { begrip: 'normativisme' }, { andere: ANDERE })
    expect(n.uitslag).toBe('fout')
    // spelfout die even dicht bij een ander begrip ligt: fout
    expect(controleer('normalisme', { begrip: 'naturalisme' }, { andere: [...ANDERE, 'normalisme'] }).uitslag).toBe('fout')
  })

  it('korte woorden en grote fouten zijn fout; leeg is fout', () => {
    expect(controleer('logca', { begrip: 'logica' }).uitslag).toBe('bijna')
    expect(controleer('etiek', { begrip: 'ethiek' }).uitslag).toBe('bijna')
    expect(controleer('wet', { begrip: 'wit' }).uitslag).toBe('fout')
    expect(controleer('verificatie', { begrip: 'corroboratie' }, { andere: ANDERE }).uitslag).toBe('fout')
    const leeg = controleer('   ', { begrip: 'ethiek' })
    expect(leeg.uitslag).toBe('fout')
    expect(leeg.leeg).toBe(true)
  })

  it('bewerkingsafstand telt een verwisseling van buren als één', () => {
    expect(afstand('abcd', 'abdc')).toBe(1)
    expect(afstand('kitten', 'sitting')).toBe(3)
  })
})
