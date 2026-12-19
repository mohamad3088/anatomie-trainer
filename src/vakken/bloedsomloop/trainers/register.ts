// Eén plek die de generatoren van alle trainers verzamelt (voor sessie, proefexamen en rapport in fase 4).
// Elke trainer vult alleen zijn eigen trainers/<naam>/generatoren.ts; dit bestand hoeft niet te veranderen.
import { GENERATOREN as anatomie } from './anatomie/generatoren'
import { GENERATOREN as ecg } from './ecg/generatoren'
import { GENERATOREN as functiecurves } from './functiecurves/generatoren'
import { GENERATOREN as hartcyclus } from './hartcyclus/generatoren'
import { GENERATOREN as hemostase } from './hemostase/generatoren'
import { GENERATOREN as pijltjes } from './pijltjes/generatoren'
import { GENERATOREN as rekenen } from './rekenen/generatoren'
import { kaartId, type Generator, type Moeilijkheid, type Opgave, type Rng, type TrainerNaam } from './types'

export const GENERATOREN_PER_TRAINER: Record<TrainerNaam, Generator[]> = { ecg, hartcyclus, functiecurves, rekenen, pijltjes, hemostase, anatomie }

export const ALLE_GENERATOREN: Generator[] = Object.values(GENERATOREN_PER_TRAINER).flat()

const PER_ID = new Map(ALLE_GENERATOREN.map((g) => [kaartId(g.naam), g]))
/** Generator bij een kaart-id `bl:gen:<naam>` (of undefined). */
export const generatorVan = (id: string) => PER_ID.get(id)
/** Nieuwe opgave voor een kaart-id. */
export function maakOpgave(id: string, rng: Rng, moeilijkheid: Moeilijkheid): Opgave | undefined {
  return PER_ID.get(id)?.maak(rng, moeilijkheid)
}
/** Alle concepten van de trainers (FSRS per concept in fase 4). */
export const TRAINER_CONCEPTEN = [...new Set(ALLE_GENERATOREN.map((g) => g.concept))]
