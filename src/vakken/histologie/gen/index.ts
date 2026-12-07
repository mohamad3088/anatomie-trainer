import type { Generator } from '../types'
import { FOTO_GENERATOREN } from './foto'
import { TEKST_GENERATOREN } from './tekst'

export const GENERATOREN: Generator[] = [...FOTO_GENERATOREN, ...TEKST_GENERATOREN]
