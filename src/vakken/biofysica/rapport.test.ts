import { describe, expect, it } from 'vitest'
import type { LogRec } from '../../lib/db'
import { maakRapport } from './rapport'

const log = (kaartId: string, hoofdstuk: string, soort: string, punten: number, gegeven?: string, ts = 1): LogRec => ({ kaartId, hoofdstuk, soort, punten, gegeven, ts, rating: 3, ms: 0, type: 'biofys', prof: '', bron: 'oefenen' })

describe('rapport', () => {
  it('matrix hoofdstuk × vaardigheid en klassieke fouten', () => {
    const r = maakRapport([
      log('bf:gen:H2-ws-01', 'H2', 'numeriek', 1),
      log('bf:gen:H2-ws-01', 'H2', 'numeriek', 0, 'fout:half-vergeten-mgh'),
      log('bf:arg:H4-arg-01#red', 'H4', 'argumentatie', 0.5, 'onvolledig'),
      log('bf:sym:H2-les-10', 'H2', 'symbolisch', 0, 'fout:half-vergeten-mgh,katrol-vergeten'),
      log('bf:fc:H1-fc-01', 'H1', 'concept', 1),
      log('an:iets', 'H2', 'numeriek', 1),
    ])
    expect(r.matrix.H2.numeriek).toEqual({ n: 2, gemiddeld: 0.5 })
    expect(r.matrix.H4.argumentatie).toEqual({ n: 1, gemiddeld: 0.5 })
    expect(r.matrix.H1.concept).toBeUndefined()
    expect(r.fouten[0]).toMatchObject({ id: 'half-vergeten-mgh', aantal: 2, naam: 'Factor ½ vergeten in mgh' })
    expect(r.fouten.map((f) => f.id)).toContain('katrol-vergeten')
  })
  it('voorspelling: null zonder gegevens, anders tussen 0 en 20', () => {
    expect(maakRapport([]).voorspelling).toBeNull()
    const veel = Array.from({ length: 30 }, (_, i) => log(`bf:x${i}`, ['H2', 'H3', 'H4', 'H5', 'H6'][i % 5], 'concept', 1))
    expect(maakRapport(veel).voorspelling).toBe(20)
    expect(maakRapport([], [10, 12]).voorspelling).toBe(11)
  })
})
