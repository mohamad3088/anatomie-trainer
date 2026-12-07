// Alle handgeschreven inhoud, hoofdstuk per hoofdstuk. Een hoofdstuk of onderdeel toevoegen:
// breid het bestand in `hoofdstukken/` uit (of maak een nieuw bestand en neem het hieronder op).
import * as h1 from './hoofdstukken/h1'
import * as h2 from './hoofdstukken/h2'
import * as h3 from './hoofdstukken/h3'
import * as h4 from './hoofdstukken/h4'
import * as h5 from './hoofdstukken/h5'
import * as h6 from './hoofdstukken/h6'
import * as h7 from './hoofdstukken/h7'
import * as h8 from './hoofdstukken/h8'
import * as h9 from './hoofdstukken/h9'
import * as h10 from './hoofdstukken/h10'
import { metHoofdstuk } from './helpers'

const ALLE = [h1, h2, h3, h4, h5, h6, h7, h8, h9, h10]

export const FAMILIES = ALLE.flatMap((h) => h.FAMILIES)
export const VRAGEN = metHoofdstuk(ALLE.flatMap((h) => h.VRAGEN))
export const GROEPEN = ALLE.flatMap((h) => h.GROEPEN)
