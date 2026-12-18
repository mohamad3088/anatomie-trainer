// Herberekening van elke rekenoefening uit OEFENINGEN.json (data/oefeningen.json) met de formules van fysica.ts.
// Per oefening-id: `juist(g)` rekent de gevraagde grootheid uit de gegeven waarden (g = { symbool: waarde } zoals in
// `gegeven`, in de eenheden van de bron), en `fouten[foutId](g)` rekent wat je uitkomt met die benoemde klassieke fout
// (id uit FOUTEN.json). fysica.test.ts controleert alles tegen de uitgewerkte oplossing en de foutWaarde van de bron.
// De generatoren (gen/reken.ts) variëren de niet-vaste gegevens en rekenen alles opnieuw met deze functies.
import type { Gegeven } from '../types'
import { OPLOSSERS_H13 } from './oplossers_h13'
import { OPLOSSERS_H46 } from './oplossers_h46'

export type G = Record<string, number>
export type Oplosser = {
  /** de gevraagde grootheid, in de eenheid van `oplossing.eenheid` */
  juist: (g: G) => number
  /** per klassieke fout (id uit FOUTEN.json, zoals in klassiekeFouten van de oefening): wat je dan uitkomt.
   *  Komt dezelfde fout twee keer voor in één oefening, dan heet de tweede '<id>#2'. */
  fouten?: Record<string, (g: G) => number>
  /** gegevens die de generator niet mag variëren (naast hoeken, aantallen en constanten, die nooit variëren) */
  vast?: string[]
  /** extra gegevens die de oplosser gebruikt maar die niet in de gegevenslijst van de bron staan (bv. g = 10) */
  toon?: Gegeven[]
  /** extra voorwaarde op gevarieerde gegevens (bv. h₂ < h₁) zodat de situatie fysisch blijft */
  geldig?: (g: G) => boolean
  /** relatieve tolerantie bij het herrekenen van de bronwaarde (standaard 0,03: de bron rondt af) */
  tol?: number
  /** waarom deze oefening niet gevarieerd wordt (bv. alleen zinvol met de getallen van de bron) */
  nietVarieren?: string
}

export const OPLOSSERS: Record<string, Oplosser> = { ...OPLOSSERS_H13, ...OPLOSSERS_H46 }

/** De numerieke gegevens van een oefening als { symbool: waarde }. */
export const gegevenVan = (o: { gegeven: object }): G =>
  Object.fromEntries(Object.entries(o.gegeven as Record<string, { waarde: number | null }>).flatMap(([k, v]) => (typeof v.waarde === 'number' ? [[k, v.waarde]] : [])))
