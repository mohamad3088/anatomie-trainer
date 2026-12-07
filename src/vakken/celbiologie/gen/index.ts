import type { Generator } from '../types'
import { EXPERIMENT_GENERATOREN } from './experimenten'
import { FIGUUR_GENERATOREN } from './figuren'
import { GRAFIEK_GENERATOREN } from './grafieken'
import { MATRIX_GENERATOREN } from './matrix'
import { MEMBRAAN_GENERATOREN } from './membraan'
import { NETWERK_GENERATOREN } from './netwerk'
import { REKEN_GENERATOREN } from './reken'
import { STELLING_GENERATOREN } from './stellingen'
import { TOPOLOGIE_GENERATOREN } from './topologie'

export const GENERATOREN: Generator[] = [...REKEN_GENERATOREN, ...GRAFIEK_GENERATOREN, ...EXPERIMENT_GENERATOREN, ...STELLING_GENERATOREN, ...NETWERK_GENERATOREN, ...TOPOLOGIE_GENERATOREN, ...MATRIX_GENERATOREN, ...FIGUUR_GENERATOREN, ...MEMBRAAN_GENERATOREN]
