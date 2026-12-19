// Testhulp voor de trainer-bouwers (alleen in *.test.ts importeren: gebruikt vitest).
import { expect, it } from 'vitest'
import { mulberry32 } from '../../../lib/questions'
import { controleerGenerator, controleerOpgave, kaartId, type Generator, type Moeilijkheid, type Opgave } from './types'

const STANDEN: Moeilijkheid[] = [1, 2, 3]

/**
 * Draait een generator over `seeds` seeds × de drie moeilijkheden en controleert elke opgave (controleerOpgave),
 * de id, trainer en concept, herhaalbaarheid (zelfde seed = zelfde opgave) en of de opgave JSON-serialiseerbaar is.
 * Gebruik binnen een `it(...)`; geeft de opgaven terug voor eigen herberekeningen.
 * `minVerschillend` = minimum aantal verschillende vragen (vraag + beeld + antwoord) over alle seeds (standaard 2).
 */
export function testGenerator(gen: Generator, seeds = 300, opties: { minVerschillend?: number } = {}): Opgave[] {
  expect(controleerGenerator(gen), gen.naam).toEqual([])
  const uit: Opgave[] = []
  const vormen = new Set<string>()
  for (let s = 1; s <= seeds; s++) {
    for (const m of STANDEN) {
      const o = gen.maak(mulberry32(s * 7919 + m), m)
      const waar = `${gen.naam} seed ${s} moeilijkheid ${m}`
      expect(controleerOpgave(o), waar).toEqual([])
      expect(o.id, waar).toBe(kaartId(gen.naam))
      expect(o.trainer, waar).toBe(gen.trainer)
      expect(o.concept, waar).toBe(gen.concept)
      expect(o.moeilijkheid, waar).toBe(m)
      const json = JSON.stringify(o)
      expect(JSON.parse(json), `${waar}: niet serialiseerbaar`).toEqual(o)
      if (s <= 5) expect(JSON.stringify(gen.maak(mulberry32(s * 7919 + m), m)), `${waar}: niet herhaalbaar`).toBe(json)
      vormen.add(JSON.stringify([o.vraag, o.beeld ?? null, 'juist' in o ? o.juist : null]))
      uit.push(o)
    }
  }
  expect(vormen.size, `${gen.naam}: te weinig verschillende opgaven`).toBeGreaterThanOrEqual(opties.minVerschillend ?? 2)
  return uit
}

/** Eén `it` per generator: `testAlleGeneratoren(GENERATOREN)`. */
export function testAlleGeneratoren(lijst: Generator[], seeds = 300) {
  for (const g of lijst) it(`generator ${g.naam} (${seeds} seeds × 3 standen)`, () => void testGenerator(g, seeds))
}
