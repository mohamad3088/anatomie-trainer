// Alle trainers (generatoren) van Heelkundig zorgtraject. Een generator toevoegen = in de lijst van zijn bestand zetten;
// de test (gen/gen.test.ts) draait elke generator over 300 seeds. Een id nooit hernoemen (voortgang).
import { BLOEDGAS } from './bloedgas'
import { REKEN } from './reken'
import { SHOCK } from './shock'
import { BANKTRAINERS } from './bank'
import type { Generator } from '../types'

export const GENERATOREN: Generator[] = [...BLOEDGAS, ...REKEN, ...SHOCK, ...BANKTRAINERS]
export const GENERATOR_BY_ID = new Map(GENERATOREN.map((g) => [g.id, g]))
