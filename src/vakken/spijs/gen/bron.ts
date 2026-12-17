// Platte tekst van een sectie, om citaten na te kijken en om te zoeken.
import { SECTIES, plat, sectieBijKop } from '../inhoud'

function tekstVan(x: unknown): string {
  if (typeof x === 'string') return x
  if (Array.isArray(x)) return x.map(tekstVan).join(' ')
  if (x && typeof x === 'object') return Object.values(x as Record<string, unknown>).map(tekstVan).join(' ')
  return ''
}
const norm = (t: string) => plat(t).replace(/\s+/g, ' ')
export const sectieTekst = (id: string) => norm(tekstVan(SECTIES.get(id)?.blokken ?? []))
/** staat `citaat` letterlijk (zonder * en met enkelvoudige spaties) in de sectie? */
export const citaatKlopt = (sectie: string, citaat: string) => sectieTekst(sectie).includes(norm(citaat))
/** sectie-id bij hoofdstuk + kop; gooit bij een onbekende kop (een tikfout in de code moet de test breken) */
export function sectieVan(h: number, kop: string): string {
  const id = sectieBijKop(h, kop)
  if (!id) throw new Error(`onbekende kop H${h} › ${kop}`)
  return id
}
