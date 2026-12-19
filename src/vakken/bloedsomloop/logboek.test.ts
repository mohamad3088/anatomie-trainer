// gegevenVan: het gekozen antwoord van de slotvraag (Uitslag.gegeven of het proefexamen) komt in de log, zodat het
// rapport verwarde ritmes (g/j), de hartasfout in graden (x/y) en de rekenfouten (f) kent.
import { describe, expect, it } from 'vitest'
import { gegevenVan } from './logboek'
import { trainerStatistiek } from './rapport'
import type { LogRec } from '../../lib/db'
import type { Opgave } from './trainers/types'

const basis = { id: 'bl:gen:ecg-as-exact', trainer: 'ecg', vraag: 'v', uitleg: 'u', sectie: 'bl4-de-ischemievector', vaardigheid: 'ecg', moeilijkheid: 2 } as const
const as: Opgave = { ...basis, concept: 'hartas', vorm: 'getal', juist: 60, marge: 0, margeAbs: 15, eenheid: '°' }
const ritme: Opgave = { ...basis, id: 'bl:gen:ecg-ritme', concept: 'ritme', vorm: 'mc', opties: [{ tekst: 'Sinusritme' }, { tekst: 'Voorkamerfibrillatie', fout: 'x' }], juist: 0 }

describe('gegevenVan', () => {
  it('getal: x en y (uit een getal of een getypte tekst)', () => {
    expect(gegevenVan(as, [], 90)).toMatchObject({ c: 'hartas', x: 90, y: 60, j: '60 °' })
    expect(gegevenVan(as, [], '-30')).toMatchObject({ x: -30, y: 60 })
  })
  it('meerkeuze: gekozen en juiste tekst', () => {
    expect(gegevenVan(ritme, ['x'], 1)).toMatchObject({ g: 'Voorkamerfibrillatie', j: 'Sinusritme', f: ['x'] })
  })
  it('zonder antwoord: geen g/j/x/y', () => {
    const g = gegevenVan(ritme, [])
    expect(g.g).toBeUndefined()
    expect(g.x).toBeUndefined()
  })
  it('het rapport leest ze', () => {
    const log = (o: Opgave, gekozen: number, rating: number) => ({ kaartId: o.id, rating, ts: new Date(), gegeven: JSON.stringify(gegevenVan(o, rating > 1 ? [] : ['x'], gekozen)) }) as unknown as LogRec
    const s = trainerStatistiek([log(as, 90, 1), log(ritme, 1, 1)])
    expect(JSON.stringify(s)).toContain('Voorkamerfibrillatie')
    expect(JSON.stringify(s)).toContain('30')
  })
})
