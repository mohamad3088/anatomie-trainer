import type { Generator } from '../types'
import { MECHANISMEN } from './mechanismen'
import { ONDERZOEK } from './onderzoek'
import { REKENEN } from './rekenen'
import { VOLGORDE } from './volgorde'

export const GENERATOREN: Generator[] = [...MECHANISMEN, ...REKENEN, ...ONDERZOEK, ...VOLGORDE]
