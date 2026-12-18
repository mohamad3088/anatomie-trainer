// Register van alle figuurtekenaars van chemie. De tekenaars van H1–H5 (ui/struct/) komen er later bij:
// TEKENAARS = { ...TEKENAARS_REKEN, ...TEKENAARS_STRUCT }.
import { TEKENAARS_REKEN, type Tekenaar } from './reken'

export type { Tekenaar } from './reken'
export const TEKENAARS: Record<string, Tekenaar> = { ...TEKENAARS_REKEN }
