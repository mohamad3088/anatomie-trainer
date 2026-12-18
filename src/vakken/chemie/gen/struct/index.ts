// Alle structuurgeneratoren (H1–H5): fasediagrammen, zuivere stoffen, moleculen, kleur en fluorescentie, MO-diagrammen,
// atomen en het periodiek systeem, metalen en secundaire interacties. Zelfde vorm als de generatorlijsten van celbiologie:
// id `ch:gen:<naam>` (nooit hernoemen), hoofdstuk, vaardigheid, sectie, klassieker, maak(rng, moeilijkheid).
import type { StructGenerator } from './basis'
import { FASE_GENERATOREN } from './fasen'
import { AGGREGATIE_GENERATOREN } from './aggregatie'
import { METAAL_GENERATOREN } from './metalen'
import { MOLECUUL_GENERATOREN } from './moleculen'
import { LICHT_GENERATOREN } from './licht'
import { ATOOM_GENERATOREN } from './atomen'

export type { StructGenerator }

export const GEN_STRUCTUUR: StructGenerator[] = [...ATOOM_GENERATOREN, ...FASE_GENERATOREN, ...METAAL_GENERATOREN, ...MOLECUUL_GENERATOREN, ...LICHT_GENERATOREN, ...AGGREGATIE_GENERATOREN]
