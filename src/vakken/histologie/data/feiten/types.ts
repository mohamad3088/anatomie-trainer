// Een feitengroep: juiste uitspraken en gerichte "verwisselingen" die fout zijn.
// De waarheid staat hier vast; de stellingenmachine (gen/stellingen.ts) kiest en combineert enkel.
import type { HoofdstukNr } from '../../types'

export type Feitengroep = {
  /** stabiel: de kaart krijgt "hs:gen:st:<id>" */
  id: string
  onderwerp: string
  hoofdstuk: HoofdstukNr
  sectie: string
  bron: string
  klassieker?: boolean
  juist: string[]
  /** [foute uitspraak, waarom ze fout is] */
  fout: [string, string][]
}
