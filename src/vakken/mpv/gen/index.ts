// Alle generatoren van Medische praktijkvoering. Een generator toevoegen = object in de lijst van zijn bestand;
// gen/gen.test.ts draait elke generator over 300 seeds. Kaart-id's (mp:gen:<naam>) nooit hernoemen.
import type { Generator } from '../types'
import { EMD } from './emd'
import { KWALITEIT } from './kwaliteit'
import { REDENEREN } from './redeneren'

export const GENERATOREN: Generator[] = [...REDENEREN, ...EMD, ...KWALITEIT]
export const GENERATOR_BY_ID = new Map(GENERATOREN.map((g) => [g.id, g]))
