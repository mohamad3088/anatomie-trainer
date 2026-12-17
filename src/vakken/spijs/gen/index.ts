// Alle generatoren van dit vak samen.
import { maakCasusmotor, type FicheVol } from './casus'
import { beeldGeneratoren, type BeeldItem } from './beelden'
import { drempelGeneratoren, ficheDrempelGeneratoren } from './drempels'
import { REKEN } from './reken'
import { tekenGeneratoren, ziekteTekenGeneratoren } from './tekens'
import type { Generator } from './types'

export function alleGeneratoren(fiches: FicheVol[], beelden: BeeldItem[]): Generator[] {
  return [
    ...maakCasusmotor(fiches).generatoren,
    ...REKEN,
    ...drempelGeneratoren,
    ...ficheDrempelGeneratoren(fiches),
    ...tekenGeneratoren,
    ...ziekteTekenGeneratoren,
    ...beeldGeneratoren(fiches, beelden),
  ]
}
