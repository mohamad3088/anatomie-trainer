// Vaste kaarten: de stappen van de werkzittingcasussen, elk met de casustekst erbij.
import type { Opgave } from '../types'
import { CASUSSEN, type Casus, type CasusStap } from './casussen'

export type Feitkaart = { id: string; sectie: string; opgave: Opgave }

export const casusOpgave = (c: Casus, s: CasusStap): Opgave => ({
  vorm: 'mc',
  vraag: s.vraag,
  sub: c.intro,
  opties: [{ tekst: s.juist, juist: true }, ...s.fout.map((tekst) => ({ tekst }))],
  uitleg: [s.uitleg],
  sectie: s.sectie,
})

export const FEITKAARTEN: Feitkaart[] = CASUSSEN.flatMap((c) => c.stappen.map((s, i) => ({ id: `cb:feit:${c.id}-${i + 1}`, sectie: s.sectie, opgave: casusOpgave(c, s) })))
