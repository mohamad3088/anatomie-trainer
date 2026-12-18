// Vaste filterlijsten voor de oefenpagina's.
import type { Tand } from './schema'

export const GROEPEN: { id: Tand['groep']; tekst: string }[] = [
  { id: 'snijtand', tekst: 'Snijtanden' }, { id: 'hoektand', tekst: 'Hoektanden' }, { id: 'premolaar', tekst: 'Premolaren' }, { id: 'molaar', tekst: 'Molaren' }, { id: 'melkmolaar', tekst: 'Melkmolaren' },
]
export const GEBITTEN: { id: Tand['gebit']; tekst: string }[] = [{ id: 'definitief', tekst: 'Definitief' }, { id: 'melk', tekst: 'Melkgebit' }]
export const MOEILIJKHEDEN = [{ id: 1, tekst: '1 · tekening/schema' }, { id: 2, tekst: '2 · foto, meerdere aanzichten' }, { id: 3, tekst: '3 · één foto-aanzicht' }]
