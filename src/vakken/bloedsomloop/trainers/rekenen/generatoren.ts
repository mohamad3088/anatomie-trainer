// Generatoren van de trainer 'rekenen' (biofysica, H10–H11 + MAP/SVR, Fick en EF). Elke generator: (rng, moeilijkheid) => Opgave,
// kaart-id bl:gen:<naam> (nooit hernoemen). Formules in ./model.ts, enkele formules in ./enkel.ts, meerstappen in ./meerstap.ts.
import type { Generator } from '../types'
import { ENKEL } from './enkel'
import { MEERSTAP } from './meerstap'

export const GENERATOREN: Generator[] = [...ENKEL, ...MEERSTAP]

/**
 * `?instelling=<waarde>` (bv. vanuit "maak een vergelijkbare vraag" bij een oude examenvraag) → de passende generatoren.
 * Onbekende waarde = alle generatoren.
 */
export const INSTELLINGEN: Record<string, string[]> = {
  poiseuille: ['rk-poiseuille-debiet', 'rk-poiseuille-weerstand', 'rk-poiseuille-verhouding', 'rk-poiseuille-straal'],
  reynolds: ['rk-reynolds'],
  turbulentie: ['rk-reynolds', 'rk-stenose-turbulentie'],
  laplace: ['rk-laplace'],
  bernoulli: ['rk-bernoulli', 'rk-bernoulli-volgorde'],
  continuiteit: ['rk-continuiteit'],
  hydrostatisch: ['rk-hydrostatisch'],
  'serie-parallel': ['rk-serie-parallel'],
  schuifspanning: ['rk-schuifspanning'],
  fick: ['rk-fick'],
  map: ['rk-map-svr'],
  ef: ['rk-ef'],
  stenose: ['rk-stenose-turbulentie', 'rk-stenose-buis', 'rk-stenose-drukval'],
  greffe: ['rk-greffe'],
  windketel: ['rk-greffe'],
  collateraal: ['rk-collateraal'],
  bypass: ['rk-collateraal'],
  coarctatie: ['rk-coarctatie'],
  dialyse: ['rk-dialyse'],
  svr: ['rk-svr-laplace', 'rk-map-svr'],
  coronair: ['rk-coronair'],
}

/** Generatoren voor een instelling (leeg of onbekend = alle). */
export function generatorenVoor(instelling: string | null | undefined): Generator[] {
  const namen = instelling ? INSTELLINGEN[instelling.toLowerCase()] : undefined
  if (!namen) return GENERATOREN
  return GENERATOREN.filter((g) => namen.includes(g.naam))
}
