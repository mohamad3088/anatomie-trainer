// Register van de generatoren (fase 3b vult deze lijst). Kaart-id `tbs:gen:<id>`, nooit hernoemen (voortgang).
// Een generator toevoegen: een object met `id`, `naam`, `hoofdstuk`, `blok`, `vaardigheid`, `concepten` (tags uit
// data/concepten.json), `sectie` (bestaande sectie-id) en `maak(rng)` dat een `Opgave` (types.ts) teruggeeft met
// precies 4 verschillende opties, 1 juist en een `waarom` bij elke foute optie. De tests nemen ze vanzelf mee.
import type { Generator } from '../types'

export const GENERATOREN: Generator[] = []
