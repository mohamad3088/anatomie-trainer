// Het diagnostisch diagram (H4–H5) als leerhulp: van voorkans via stappen op de log-oddsschaal naar de nakans,
// tegenover een actie- en uitsluitingsdrempel. Puur, getest in mpv.test.ts.
import { klasse, stappen } from './gen/redeneren'

export const logOdds = (p: number) => Math.log10(p / (1 - p))
export const kansUitLogOdds = (l: number) => 10 ** l / (1 + 10 ** l)

export type Argument = { naam: string; kracht: number; aanwezig: boolean }

/** Exacte nakans (odds × LR's) en de vereenvoudigde in stappen (woordscores), zoals in de les. */
export function diagram(voorkans: number, argumenten: Argument[]) {
  let exact = logOdds(voorkans)
  let stap = logOdds(voorkans)
  const punten = [{ naam: 'voorkans', exact, stap }]
  for (const a of argumenten) {
    const teken = a.aanwezig ? 1 : -1
    exact += teken * Math.log10(Math.max(1, a.kracht))
    stap += teken * stappen(klasse(a.kracht))
    punten.push({ naam: a.naam, exact, stap })
  }
  return { punten, exact: kansUitLogOdds(exact), stap: kansUitLogOdds(stap) }
}

export type Besluit = 'handelen' | 'uitsluiten' | 'verder testen'
/** Boven de actiedrempel handel je, onder de uitsluitingsdrempel niet; ertussen test je verder. */
export const besluit = (p: number, actie: number, uitsluiten: number): Besluit => (p >= actie ? 'handelen' : p <= uitsluiten ? 'uitsluiten' : 'verder testen')
