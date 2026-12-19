// `?instelling=<waarde>` (vanuit "maak een vergelijkbare vraag") → de generatoren van de trainer 'anatomie'.
// Onbekend of leeg = alle generatoren. Aanvaarde waarden: de sleutels van INSTELLINGEN.
import type { Generator } from '../types'
import { GENERATOREN } from './generatoren'

const ROUTE = ['anat-katheter', 'anat-embolus', 'anat-veneus']
const HART = ['anat-kleppen', 'anat-kamers', 'anat-atria', 'anat-fibreus-skelet']
const HISTO = ['anat-capillairen', 'anat-wandlagen', 'anat-lymfe']

export const INSTELLINGEN: Record<string, { namen: string[]; titel: string }> = {
  route: { namen: ROUTE, titel: 'Routes door de vaatboom' },
  routes: { namen: ROUTE, titel: 'Routes door de vaatboom' },
  vaatboom: { namen: [...ROUTE, 'anat-takken', 'anat-bevloeiing'], titel: 'Vaatboom' },
  katheter: { namen: ['anat-katheter'], titel: 'Katheterroute' },
  embolus: { namen: ['anat-embolus'], titel: 'Embolusroute' },
  veneus: { namen: ['anat-veneus'], titel: 'Veneuze route' },
  'swan-ganz': { namen: ['anat-veneus'], titel: 'Veneuze route' },
  portaal: { namen: ['anat-veneus'], titel: 'Veneuze route' },
  takken: { namen: ['anat-takken'], titel: 'Takken en uitmondingen' },
  bevloeiing: { namen: ['anat-bevloeiing'], titel: 'Bevloeiing' },
  collateralen: { namen: ['anat-collateralen'], titel: 'Collateralen' },
  anastomosen: { namen: ['anat-collateralen'], titel: 'Collateralen' },
  coronairen: { namen: ['anat-coronairen', 'anat-dominantie'], titel: 'Coronairen' },
  dominantie: { namen: ['anat-dominantie'], titel: 'Dominantie' },
  hart: { namen: [...HART, 'anat-coronairen', 'anat-dominantie'], titel: 'Hart' },
  kleppen: { namen: ['anat-kleppen'], titel: 'Kleppen' },
  'kleppen-skelet': { namen: ['anat-kleppen', 'anat-fibreus-skelet'], titel: 'Kleppen en fibreus skelet' },
  kamers: { namen: ['anat-kamers'], titel: 'Ventrikels' },
  ventrikels: { namen: ['anat-kamers'], titel: 'Ventrikels' },
  atria: { namen: ['anat-atria'], titel: 'Atria' },
  'fibreus-skelet': { namen: ['anat-fibreus-skelet'], titel: 'Fibreus skelet' },
  skelet: { namen: ['anat-fibreus-skelet'], titel: 'Fibreus skelet' },
  capillairen: { namen: ['anat-capillairen'], titel: 'Capillairen' },
  histologie: { namen: HISTO, titel: 'Histologie van de bloedvaten' },
  wandlagen: { namen: ['anat-wandlagen'], titel: 'Wandlagen' },
  lymfe: { namen: ['anat-lymfe', 'anat-wandlagen'], titel: 'Lymfevaten' },
  figuur: { namen: ['anat-figuur', 'anat-dominantie'], titel: 'Figuren' },
  figuren: { namen: ['anat-figuur', 'anat-dominantie'], titel: 'Figuren' },
}

export function instellingGeneratoren(instelling: string | null | undefined): Generator[] {
  const i = instelling ? INSTELLINGEN[instelling.toLowerCase()] : undefined
  return i ? GENERATOREN.filter((g) => i.namen.includes(g.naam)) : []
}

export function generatorenVoor(instelling: string | null): { lijst: Generator[]; titel?: string } {
  const i = instelling ? INSTELLINGEN[instelling.toLowerCase()] : undefined
  if (!i) return { lijst: GENERATOREN }
  return { lijst: instellingGeneratoren(instelling), titel: i.titel }
}
