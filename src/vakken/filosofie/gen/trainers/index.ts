// Alle logische trainers van Filosofie. Een trainer toevoegen = object in deze lijst; trainers.test.ts neemt hem
// vanzelf mee (300 seeds) en eist een onafhankelijke herberekening in HERREKEN. Kaart-id's nooit hernoemen.
import type { TrainerGenerator } from './basis'
import { DEONTISCH } from './deontisch'
import { EPICURUS } from './epicurus'
import { HUME } from './hume'
import { PERVERS } from './pervers'
import { POPPER } from './popper'
import { THERAPIE } from './therapie'
import { ZIEKTE } from './ziekte'

export const TRAINERS: TrainerGenerator[] = [ZIEKTE, THERAPIE, PERVERS, POPPER, HUME, DEONTISCH, EPICURUS]
export const TRAINER_BY_ID = new Map(TRAINERS.map((t) => [t.id, t]))
export type { TrainerGenerator, TrainerOpgave, TrainerMk } from './basis'
