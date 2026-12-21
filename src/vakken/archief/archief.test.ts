import { readFileSync, readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { VAKKEN } from '../register'
import { ARCHIEF_META, ARCHIEF_ROUTES, ARCHIEF_VAKKEN } from './lijst'
import { juistFout, juisteOptie } from './laad'
import type { Archief } from './types'

const MAP = new URL('./data/', import.meta.url)
const bestanden = readdirSync(MAP).filter((f) => f.endsWith('.json') && f !== 'meta.json')
const lees = (f: string) => JSON.parse(readFileSync(new URL(f, MAP), 'utf8')) as Archief

describe('oude-vragenarchief', () => {
  it('elke archiefroute is een pagina van haar vak en heeft data', () => {
    for (const r of ARCHIEF_ROUTES) {
      const v = VAKKEN.find((x) => x.id === r.vak)
      expect(v, r.vak).toBeTruthy()
      expect(v!.paginas.some((p) => p.to === r.pad), r.pad).toBe(true)
      expect(bestanden, r.vak).toContain(`${r.vak}.json`)
      expect(ARCHIEF_META[r.vak]?.vragen, r.vak).toBeGreaterThan(0)
    }
  })
  it('archiefvakken hebben een opleiding, een jaar en een unieke basis', () => {
    const bases = VAKKEN.map((v) => v.basis)
    expect(new Set(bases).size).toBe(bases.length)
    for (const a of ARCHIEF_VAKKEN) expect(VAKKEN.find((v) => v.id === a.id)?.opleiding).toBe(a.opleiding)
  })
  it.each(bestanden)('%s: vorm klopt', (f) => {
    const a = lees(f)
    const ids = a.vragen.map((q) => q.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ARCHIEF_META[a.vak].vragen).toBe(a.vragen.length)
    for (const q of a.vragen) {
      expect(q.versies.length, q.id).toBeGreaterThan(0)
      expect(q.keer, q.id).toBeGreaterThanOrEqual(1)
      expect(q.conceptKeer, q.id).toBeGreaterThanOrEqual(q.keer)
      expect(Array.isArray(q.fout), q.id).toBe(true)
      for (const v of q.versies) expect(typeof v.vraag, q.id).toBe('string')
    }
  })
  it('leest het juiste antwoord af', () => {
    expect(juisteOptie('B. Pyruvaatdehydrogenase', 4)).toBe(1)
    expect(juisteOptie('(c) iets', 4)).toBe(2)
    expect(juisteOptie('E. buiten bereik', 4)).toBeNull()
    expect(juisteOptie('Bij een tekort', 4)).toBeNull()
    expect(juistFout('Fout: het is net omgekeerd')).toBe(false)
    expect(juistFout('Juist')).toBe(true)
    expect(juistFout('1. Juist; 2. Fout')).toBeNull()
  })
})
