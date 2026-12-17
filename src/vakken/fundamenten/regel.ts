// "Wetenschappelijke fundamenten voor tandartsen" (1e bachelor tandheelkunde): drie delen (OLA's) die samen beoordeeld worden.
// Bron: samenvatting Biofysica H0 "Het examen". Geslaagd = gemiddeld minstens 10/20 én elk deel minstens 8/20.
// Is het gemiddelde ≥ 10 maar faal je door een deel < 8, dan worden delen met minstens 12/20 overgedragen naar augustus.
// Puur en getest: het proefexamen van Biofysica (en later Biologie en Chemie) levert hier zijn deelscore aan.

export type Deel = 'biofysica' | 'biologie' | 'chemie'
export const DELEN: Deel[] = ['biofysica', 'biologie', 'chemie']
export const DEEL_NAAM: Record<Deel, string> = { biofysica: 'Biofysica', biologie: 'Biologie', chemie: 'Chemie' }

export const MIN_GEMIDDELDE = 10
export const MIN_PER_DEEL = 8
export const OVERDRAGEN_VANAF = 12

export type Uitslag = {
  /** gemiddelde van de ingevulde delen (op 20), null als er geen enkel deel is */
  gemiddelde: number | null
  /** alleen waar als alle drie de delen een score hebben en beide voorwaarden kloppen */
  geslaagd: boolean
  /** delen onder de 8/20 */
  teLaag: Deel[]
  /** delen die nog geen score hebben */
  ontbreekt: Deel[]
  /** bij gemiddelde ≥ 10 maar een deel < 8: de delen met ≥ 12/20 die naar augustus overgedragen worden */
  overgedragen: Deel[]
}

/** Scores op 20 per deel (ontbreekt = nog geen score). Scores buiten 0–20 zijn een fout. */
export function beoordeel(scores: Partial<Record<Deel, number>>): Uitslag {
  for (const d of DELEN) {
    const s = scores[d]
    if (s !== undefined && (!Number.isFinite(s) || s < 0 || s > 20)) throw new Error(`score van ${d} moet tussen 0 en 20 liggen: ${s}`)
  }
  const ingevuld = DELEN.filter((d) => scores[d] !== undefined)
  const ontbreekt = DELEN.filter((d) => scores[d] === undefined)
  const gemiddelde = ingevuld.length ? ingevuld.reduce((a, d) => a + scores[d]!, 0) / ingevuld.length : null
  const teLaag = ingevuld.filter((d) => scores[d]! < MIN_PER_DEEL)
  const gemOk = gemiddelde !== null && gemiddelde >= MIN_GEMIDDELDE
  const geslaagd = ontbreekt.length === 0 && gemOk && teLaag.length === 0
  const overgedragen = !geslaagd && ontbreekt.length === 0 && gemOk && teLaag.length > 0 ? ingevuld.filter((d) => scores[d]! >= OVERDRAGEN_VANAF) : []
  return { gemiddelde, geslaagd, teLaag, ontbreekt, overgedragen }
}

/** Hoeveel moet een ontbrekend deel minstens halen om te slagen, gegeven de andere twee? null = onmogelijk (> 20). */
export function nodigVoor(deel: Deel, anderen: Partial<Record<Deel, number>>): number | null {
  const rest = DELEN.filter((d) => d !== deel)
  if (rest.some((d) => anderen[d] === undefined || anderen[d]! < MIN_PER_DEEL)) return null
  const som = rest.reduce((a, d) => a + anderen[d]!, 0)
  const nodig = Math.max(MIN_PER_DEEL, MIN_GEMIDDELDE * DELEN.length - som)
  return nodig > 20 ? null : nodig
}
