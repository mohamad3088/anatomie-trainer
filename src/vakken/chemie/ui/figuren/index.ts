// Register van alle figuurtekenaars van chemie: rekenfiguren (H6–H8) en structuurfiguren (H1–H5).
import { TEKENAARS_REKEN, type Tekenaar } from './reken'
import { TEKENAARS_STRUCT } from '../struct'

export type { Tekenaar } from './reken'
export const TEKENAARS: Record<string, Tekenaar> = { ...TEKENAARS_REKEN, ...TEKENAARS_STRUCT }
