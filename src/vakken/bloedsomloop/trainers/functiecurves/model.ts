// Model van de cardiale en de vasculaire functiecurve (H6 "De cardiale functiecurve", H7 "De vasculaire functiecurve"
// en "Cardiale en vasculaire functiecurve samen"). Waarheid in code: de generatoren, de tekeningen en de leermodus
// rekenen allemaal met deze functies.
//
// - Cardiale functiecurve (Frank-Starling): CO stijgt met de vullingsdruk (RAP) en vlakt af (plateau). Een logistische
//   curve, geschaald met de contractiliteit c (c = 1 normaal; > 1 positief inotroop of sympathicus; < 1 HFrEF).
// - Vasculaire functiecurve: VR = (MSFP − RAP) / RVR, met VR = 0 bij RAP = MSFP (snijpunt met de x-as, ± 7 mmHg),
//   helling −1/RVR, en een plateau bij negatieve RAP (de grote venen vallen dicht).
// - Normaal snijpunt (steady state): CO = VR = 5 l/min bij RAP = 2 mmHg (samenvatting: CO ≈ 5 l/min bij RAP ≈ 0–2 mmHg;
//   de dia van Haemers, H7 dia 40, tekent punt A bij RAP 2 en CO 5).

/** Parameters van één toestand. */
export type Toestand = {
  /** contractiliteit (schaal van de cardiale curve), normaal 1 */
  c: number
  /** mean systemic filling pressure (mmHg), normaal 7 */
  msfp: number
  /** weerstand tegen de veneuze return (mmHg·min/l), normaal 1; de helling van de vasculaire curve is −1/RVR */
  rvr: number
}

export const NORMAAL: Toestand = { c: 1, msfp: 7, rvr: 1 }
/** normaalwaarden uit de samenvatting (H7, Z2 open vraag 2025–2026) */
export const NORMAALWAARDEN = { co: 5, rap: 2, msfp: 7 } as const

/** plateau van de cardiale curve bij c = 1 (l/min); de dia (H7 dia 40) tekent ± 7,7 l/min */
export const CO_MAX = 7.8
/** breedte van de stijging van de cardiale curve (mmHg) */
export const BREEDTE = 1.05
/** RAP waar de cardiale curve half haar plateau bereikt, zo gekozen dat CO(2 mmHg) = 5 l/min bij c = 1 */
export const HALF = NORMAALWAARDEN.rap - BREEDTE * Math.log(NORMAALWAARDEN.co / (CO_MAX - NORMAALWAARDEN.co))
/** onder deze RAP vallen de grote venen dicht: de vasculaire curve wordt vlak (samenvatting: "bij een negatieve RAP") */
export const RAP_COLLAPS = 0

/** Cardiale functiecurve: CO (l/min) bij een RAP (mmHg). */
export function coHart(rap: number, t: Pick<Toestand, 'c'>): number {
  return (t.c * CO_MAX) / (1 + Math.exp(-(rap - HALF) / BREEDTE))
}

/** Vasculaire functiecurve: veneuze return (l/min) bij een RAP (mmHg). Nul vanaf de MSFP, vlak onder RAP_COLLAPS. */
export function veneuzeReturn(rap: number, t: Pick<Toestand, 'msfp' | 'rvr'>): number {
  return Math.max(0, (t.msfp - Math.max(rap, RAP_COLLAPS)) / t.rvr)
}

export type Punt = { rap: number; co: number }

/**
 * Het snijpunt (steady state): de RAP waar CO_hart(RAP) = VR(RAP). f = CO_hart − VR stijgt strikt (de cardiale curve
 * stijgt, de vasculaire daalt of is vlak), dus er is precies één nulpunt tussen −20 mmHg en de MSFP: bisectie.
 */
export function snijpunt(t: Toestand): Punt {
  let lo = -20
  let hi = Math.max(t.msfp, RAP_COLLAPS) + 1e-9
  const f = (r: number) => coHart(r, t) - veneuzeReturn(r, t)
  if (f(lo) >= 0) return { rap: lo, co: coHart(lo, t) }
  for (let i = 0; i < 100; i++) {
    const m = (lo + hi) / 2
    if (f(m) < 0) lo = m
    else hi = m
  }
  const rap = (lo + hi) / 2
  return { rap, co: coHart(rap, t) }
}

// ---------------------------------------------------------------------------------------------------------------
// Standen van de curves: de verschuivingen die de samenvatting noemt. Een interventie = één cardiale en één vasculaire stand.

export type CardiaalStand = 'normaal' | 'hoger' | 'veelHoger' | 'lager'
export type VasculairStand = 'normaal' | 'rechts' | 'verRechts' | 'links' | 'rechtsSteil' | 'omhoog' | 'omlaag'

export const CARDIAAL: Record<CardiaalStand, { c: number; richting: -1 | 0 | 1; kort: string }> = {
  normaal: { c: 1, richting: 0, kort: 'cardiale curve blijft' },
  hoger: { c: 1.8, richting: 1, kort: 'cardiale curve omhoog' },
  veelHoger: { c: 2.1, richting: 1, kort: 'cardiale curve sterk omhoog' },
  lager: { c: 0.5, richting: -1, kort: 'cardiale curve zakt' },
}

/**
 * Vasculaire standen. `schuif` = parallelle verschuiving (MSFP ↑ = +1, ↓ = −1), `draai` = rotatie door de arteriolaire
 * tonus (steiler/omhoog = +1, vlakker/omlaag = −1; de MSFP blijft dan gelijk).
 */
export const VASCULAIR: Record<VasculairStand, { msfp: number; rvr: number; schuif: -1 | 0 | 1; draai: -1 | 0 | 1; kort: string }> = {
  normaal: { msfp: 7, rvr: 1, schuif: 0, draai: 0, kort: 'vasculaire curve blijft' },
  rechts: { msfp: 9.5, rvr: 1, schuif: 1, draai: 0, kort: 'vasculaire curve parallel naar rechts (MSFP ↑)' },
  verRechts: { msfp: 12, rvr: 1, schuif: 1, draai: 0, kort: 'vasculaire curve ver naar rechts (MSFP ↑↑)' },
  links: { msfp: 4.5, rvr: 1, schuif: -1, draai: 0, kort: 'vasculaire curve parallel naar links (MSFP ↓)' },
  rechtsSteil: { msfp: 9, rvr: 0.6, schuif: 1, draai: 1, kort: 'vasculaire curve naar rechts en steiler' },
  omhoog: { msfp: 7, rvr: 0.65, schuif: 0, draai: 1, kort: 'vasculaire curve draait omhoog (steiler, MSFP gelijk)' },
  omlaag: { msfp: 7, rvr: 1.6, schuif: 0, draai: -1, kort: 'vasculaire curve draait omlaag (vlakker, MSFP gelijk)' },
}

export type Combo = { cardiaal: CardiaalStand; vasculair: VasculairStand }

export const toestandVan = (k: Combo): Toestand => ({ c: CARDIAAL[k.cardiaal].c, msfp: VASCULAIR[k.vasculair].msfp, rvr: VASCULAIR[k.vasculair].rvr })

/** Richting zonder grootte: twee combo's met dezelfde handtekening zijn op het examen niet van elkaar te onderscheiden. */
export const handtekening = (k: Combo) => `${CARDIAAL[k.cardiaal].richting}|${VASCULAIR[k.vasculair].schuif}|${VASCULAIR[k.vasculair].draai}`

export const COMBO_NORMAAL: Combo = { cardiaal: 'normaal', vasculair: 'normaal' }
export const ALLE_COMBOS: Combo[] = (Object.keys(CARDIAAL) as CardiaalStand[]).flatMap((c) => (Object.keys(VASCULAIR) as VasculairStand[]).map((v) => ({ cardiaal: c, vasculair: v })))

export type Richting = 'stijgt' | 'daalt' | 'gelijk'
/** Drempels voor "blijft ± gelijk" bij het vergelijken van twee snijpunten. */
export const DREMPEL = { co: 0.3, rap: 0.5 }
export function richting(van: number, naar: number, drempel: number): Richting {
  if (naar - van > drempel) return 'stijgt'
  if (van - naar > drempel) return 'daalt'
  return 'gelijk'
}
/** Wat gebeurt er met CO en RAP van toestand a naar toestand b (volgens het model)? */
export function verandering(a: Toestand, b: Toestand): { co: Richting; rap: Richting } {
  const p = snijpunt(a)
  const q = snijpunt(b)
  return { co: richting(p.co, q.co, DREMPEL.co), rap: richting(p.rap, q.rap, DREMPEL.rap) }
}
