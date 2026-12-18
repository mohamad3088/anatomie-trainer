// Tekenen in kaders (samenvatting H1 › 1.10). Uit de gemiddelde afmetingen van een tand (mm, ware grootte, tabel in H1)
// volgen de vier kaders op schaal ×3:
//   V-, L- en M-kader: hoogte = kroonhoogte + wortellengte; breedte = max. M-D (V, L) of max. V-L (M);
//   incisaal/occlusaal kader (O): max. M-D × max. V-L.
// Een horizontale stippellijn = grens kroon-wortel, een verticale = middellijn. De rode punten:
//   V- en L-kader: op de cervicale M-D-diameter, mesiaal curvM en distaal curvD van de grens naar de kroon toe
//                  (mesiaal hoger dan distaal);
//   M-kader: op de cervicale V-L-diameter op de grens, en de mesiale curvatuur (curvM) in het midden.
// Oriëntatie: zoals de tand in de mond staat. Boventanden: kroon ONDERAAN; ondertanden: kroon BOVENAAN.
// In het V-kader staat distaal links en mesiaal rechts; in het L-kader omgekeerd (mesiaal links); in het M-kader
// vestibulair links (TOL_kader11: "V" links, "L" rechts in het M-kader; D links en L onder in het O-kader).
// Alle coördinaten in mm (na vergroting), oorsprong linksboven in het kader, y naar beneden. Puur.
import type { Tand } from './schema'

export type Afmetingen = NonNullable<Tand['afmetingen']>
export type KaderAanzicht = 'V' | 'L' | 'M' | 'O'
export type Punt = { x: number; y: number; wat: 'mesiale curvatuur' | 'distale curvatuur' | 'cervicaal vestibulair' | 'cervicaal linguaal' }
export type Kader = {
  aanzicht: KaderAanzicht
  breedte: number
  hoogte: number
  /** y van de stippellijn kroon-wortel (niet bij O) */
  grens?: number
  /** x van de middellijn */
  middellijn: number
  /** y van de middellijn (alleen O: de horizontale stippellijn) */
  middenY?: number
  punten: Punt[]
  /** wat links en rechts (en bij O boven en onder) staat */
  links: string
  rechts: string
  boven?: string
  onder?: string
}

export const SCHAAL = 3

const r1 = (x: number) => Math.round(x * 1000) / 1000

/** De vier kaders van een tand. `kaak` bepaalt de oriëntatie (boven: kroon onderaan). */
export function kaders(a: Afmetingen, kaak: 'boven' | 'onder', schaal = SCHAAL): Record<KaderAanzicht, Kader> {
  const s = (x: number) => r1(x * schaal)
  const kroon = s(a.kroon)
  const wortel = s(a.wortel)
  const hoogte = r1(kroon + wortel)
  const kroonOnder = kaak === 'boven'
  // grens kroon-wortel; "naar de kroon toe" = +y bij boventanden, −y bij ondertanden
  const grens = kroonOnder ? wortel : kroon
  const naarKroon = (d: number) => r1(kroonOnder ? grens + s(d) : grens - s(d))
  const mdMax = s(a.mdMax)
  const vlMax = s(a.vlMax)
  const mdC = s(a.mdCerv)
  const vlC = s(a.vlCerv)
  // wat er boven- en onderaan het kader staat
  const bovenLabel = kroonOnder ? 'apicaal' : 'incisaal/occlusaal'
  const onderLabel = kroonOnder ? 'incisaal/occlusaal' : 'apicaal'

  const V: Kader = {
    aanzicht: 'V', breedte: mdMax, hoogte, grens, middellijn: r1(mdMax / 2), links: 'distaal', rechts: 'mesiaal', boven: bovenLabel, onder: onderLabel,
    punten: [
      { wat: 'distale curvatuur', x: r1((mdMax - mdC) / 2), y: naarKroon(a.curvD) },
      { wat: 'mesiale curvatuur', x: r1((mdMax + mdC) / 2), y: naarKroon(a.curvM) },
    ],
  }
  const L: Kader = {
    aanzicht: 'L', breedte: mdMax, hoogte, grens, middellijn: r1(mdMax / 2), links: 'mesiaal', rechts: 'distaal', boven: bovenLabel, onder: onderLabel,
    punten: [
      { wat: 'mesiale curvatuur', x: r1((mdMax - mdC) / 2), y: naarKroon(a.curvM) },
      { wat: 'distale curvatuur', x: r1((mdMax + mdC) / 2), y: naarKroon(a.curvD) },
    ],
  }
  const M: Kader = {
    aanzicht: 'M', breedte: vlMax, hoogte, grens, middellijn: r1(vlMax / 2), links: 'vestibulair', rechts: 'linguaal', boven: bovenLabel, onder: onderLabel,
    punten: [
      { wat: 'cervicaal vestibulair', x: r1((vlMax - vlC) / 2), y: grens },
      { wat: 'cervicaal linguaal', x: r1((vlMax + vlC) / 2), y: grens },
      { wat: 'mesiale curvatuur', x: r1(vlMax / 2), y: naarKroon(a.curvM) },
    ],
  }
  const O: Kader = {
    aanzicht: 'O', breedte: mdMax, hoogte: vlMax, middellijn: r1(mdMax / 2), middenY: r1(vlMax / 2), links: 'distaal', rechts: 'mesiaal', boven: 'vestibulair', onder: 'linguaal',
    punten: [],
  }
  return { V, L, M, O }
}

/** Is de kroon breder dan hoog (molaren) of hoger dan breed (front)? Uit H1 › 1.10 "wat leer je uit die getallen". */
export const verhouding = (a: Afmetingen) => (a.kroon > a.mdMax ? 'hoger dan breed' : 'breder dan hoog')
