// Alle chemiegeneratoren. Een nieuw bestand hier toevoegen; id's (`ch:gen:<naam>`) nooit hernoemen (voortgang).
// De generatoren van H1–H5 (gen/struct/) worden later samengevoegd.
import type { Generator } from './basis'
import { LECHATELIER_GENERATOREN } from './lechatelier'
import { THERMO_GENERATOREN } from './thermo'
import { ZUURBASE_GENERATOREN } from './zuurbase'
import { OPLOSSINGEN_GENERATOREN } from './oplossingen'
import { FORMULE_GENERATOREN } from './formules'

export type { Generator } from './basis'

export const GENERATOREN: Generator[] = [...LECHATELIER_GENERATOREN, ...THERMO_GENERATOREN, ...ZUURBASE_GENERATOREN, ...OPLOSSINGEN_GENERATOREN, ...FORMULE_GENERATOREN]
