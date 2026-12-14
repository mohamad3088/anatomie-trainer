// Alle uitkomsten van de generatoren komen uit deze functies (nooit met de hand ingetikt).
// Formules volgens de samenvatting en vragen/GENERATOR_SPECS_*.md.

export const PB = 760
export const PH2O = 47
export const FIO2 = 0.21
export const RQ = 0.8
/** mL O2 per gram hemoglobine (waarde van de samenvatting) */
export const HUFNER = 1.35
export const OPGELOST = 0.003

/** Transpulmonale druk: P_TP = P_A − P_IP */
export const ptp = (pa: number, pip: number) => pa - pip
/** Compliantie in mL/cmH2O */
export const compliantie = (dV: number, dP: number) => dV / dP
/** Long en thoraxwand staan in serie: 1/Crs = 1/Cl + 1/Cw */
export const serie = (cl: number, cw: number) => 1 / (1 / cl + 1 / cw)
/** Laplace voor een alveool: P = 2T/r */
export const laplace = (T: number, r: number) => (2 * T) / r
/** Partiële druk in droge lucht en in de luchtwegen (bevochtigd) */
export const pDroog = (fractie: number, pb = PB) => fractie * pb
export const pTrachea = (fractie = FIO2, pb = PB) => fractie * (pb - PH2O)
/** Alveolaire gasvergelijking */
export const pAO2 = (paco2: number, fio2 = FIO2, pb = PB, rq = RQ) => pTrachea(fio2, pb) - paco2 / rq
/** Heliumverdunning: C1·V1 = C2·(V1 + FRC) */
export const frcHelium = (v1: number, c1: number, c2: number) => v1 * (c1 / c2 - 1)
/** Poiseuille: weerstand evenredig met 1/r⁴ */
export const weerstandFactor = (straalFactor: number) => 1 / straalFactor ** 4
/** Arteriële O2-content in mL per 100 mL bloed; sat als fractie */
export const content = (hb: number, sat: number, po2: number) => HUFNER * hb * sat + OPGELOST * po2
/** Hartdebiet in L/min */
export const hartdebiet = (hr: number, sv: number) => (hr * sv) / 1000
/** O2-aanbod in mL/min (content per 100 mL, debiet in L/min: × 10) */
export const do2 = (co: number, ca: number) => co * ca * 10
/** O2-verbruik volgens Fick */
export const vo2 = (co: number, ca: number, cv: number) => co * (ca - cv) * 10
export const extractie = (ca: number, cv: number) => (ca - cv) / ca
/** Diffusiesnelheid relatief: oplosbaarheid / √molecuulgewicht */
export const diffusie = (oplosbaarheid: number, mw: number) => oplosbaarheid / Math.sqrt(mw)
/** Pulmonale vasculaire weerstand in mmHg·min/L */
export const pvr = (ppa: number, pla: number, co: number) => (ppa - pla) / co
/** Alveolaire ventilatie in mL/min */
export const va = (vt: number, vd: number, f: number) => (vt - vd) * f
/** P_ACO2 is omgekeerd evenredig met V_A */
export const paco2Bij = (va1: number, paco2_1: number, va2: number) => (paco2_1 * va1) / va2
export const tiffeneau = (fev1: number, fvc: number) => fev1 / fvc

export type Zone = 1 | 2 | 3
/** Zones van West uit de drie drukken (zelfde eenheid) */
export const westZone = (pa: number, ppa: number, ppv: number): Zone => (pa > ppa ? 1 : pa > ppv ? 2 : 3)
/** Drijvende druk voor de flow in die zone */
export const westDrijf = (pa: number, ppa: number, ppv: number) => {
  const z = westZone(pa, ppa, ppv)
  return z === 1 ? 0 : z === 2 ? ppa - pa : ppa - ppv
}

export type Patroon = 'normaal' | 'obstructief' | 'restrictief'
/** Spirometriepatroon: index < 80 % = obstructie (grens van de samenvatting, H13); anders lage FVC (< 80 % van voorspeld) = restrictie */
export function patroon(fev1: number, fvc: number, voorspeld: number): Patroon {
  if (tiffeneau(fev1, fvc) < 0.8) return 'obstructief'
  return fvc / voorspeld < 0.8 ? 'restrictief' : 'normaal'
}

export type HypoxieOorzaak = 'hypoventilatie' | 'diffusie of V/Q-mismatch' | 'shunt' | 'lage ingeademde PO2'
/** A-a-gradiënt ≤ 10 is normaal; ≥ 25 verhoogd */
export function hypoxieOorzaak(o: { paco2: number; aa: number; reageertOpO2: boolean }): HypoxieOorzaak {
  if (o.aa <= 10) return o.paco2 > 45 ? 'hypoventilatie' : 'lage ingeademde PO2'
  return o.reageertOpO2 ? 'diffusie of V/Q-mismatch' : 'shunt'
}

/** O2-dissociatiecurve (Hill, n = 2,7) voor de tekeningen; P50 = 27 mmHg bij normale omstandigheden. */
export const hill = (po2: number, p50 = 27) => 100 * (po2 ** 2.7 / (po2 ** 2.7 + p50 ** 2.7))
