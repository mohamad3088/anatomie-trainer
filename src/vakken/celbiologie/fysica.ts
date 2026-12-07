// Formules en constanten precies zoals op het formularium (2024). Alle rekenwaarheid staat hier.
export const R = 8.315
export const F = 96500
export const E = 1.602e-19
export const NA = 6.022e23
/** specifieke capaciteit van de dubbellaag, pF/µm² */
export const C_SPEC = 0.01

/** aantal ionen bij stroom I (A) gedurende t (s) */
export const ionenUitStroom = (I: number, t: number, z = 1) => Math.abs((I * t) / (z * E))
export const atpNodig = (ionen: number, perAtp: number) => ionen / perAtp

export const oppervlakKubus = (a: number) => 6 * a * a
export const volumeKubus = (a: number) => a ** 3
export const oppervlakBol = (r: number) => 4 * Math.PI * r * r
export const volumeBol = (r: number) => (4 / 3) * Math.PI * r ** 3

/** ΔV (mV) na n ionen met valentie z op een membraan met oppervlakte A (µm²) */
export const deltaVmV = (n: number, z: number, A: number) => ((n * z * E) / (C_SPEC * A * 1e-12)) * 1000

/** d (cm) → t (s) voor dimensie 1, 2 of 3 */
export const diffusieTijd = (d: number, D: number, dim: 1 | 2 | 3) => (d * d) / (2 * dim * D)
export const diffusieAfstand = (t: number, D: number, dim: 1 | 2 | 3) => Math.sqrt(2 * dim * D * t)

export const permeabiliteit = (D: number, beta: number, dx: number) => (D * beta) / dx
export const tauBol = (r: number, P: number) => r / (3 * P)
export const tauKubus = (a: number, P: number) => a / (6 * P)
/** concentratie in de cel na t, bij constante concentratie buiten */
export const concentratieNa = (t: number, tau: number, ci0: number, co: number) => co + (ci0 - co) * Math.exp(-t / tau)

/** E (mV), vereenvoudigd: 60/z · log(Xo/Xi) */
export const nernst = (xo: number, xi: number, z: number) => (60 / z) * Math.log10(xo / xi)
export const vmGewogen = (kanalen: { g: number; E: number }[]) => kanalen.reduce((s, k) => s + k.g * k.E, 0) / kanalen.reduce((s, k) => s + k.g, 0)
/** ΔG (J/mol) voor transport van buiten naar binnen: 6000·log(Ci/Co) + z·100·Vm(mV) */
export const deltaG = (ci: number, co: number, z: number, vm: number) => 6000 * Math.log10(ci / co) + z * 100 * vm

export const betaBuffer = (tb: number, pH: number, pK: number) => {
  const h = 10 ** -pH
  const K = 10 ** -pK
  return (2.3 * tb * h * K) / (h + K) ** 2
}
export const betaMax = (tb: number) => 0.575 * tb
export const phBicarbonaat = (hco3: number, pco2: number) => 6.1 + Math.log10(hco3 / (0.03 * pco2))

export const bezetting = (L: number, Kd: number) => L / (L + Kd)
export const michaelis = (S: number, Vmax: number, Km: number) => (Vmax * S) / (S + Km)
export const boltzmann = (V: number, Vh: number, Vs: number) => 1 / (1 + Math.exp(-(V - Vh) / Vs))
export const binomiaal = (n: number, k: number, p: number) => {
  let c = 1
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i
  return c * p ** k * (1 - p) ** (n - k)
}
export const kabel = (dV0: number, x: number, lambda: number) => dV0 * Math.exp(-x / lambda)
export const rcLading = (I: number, R_: number, t: number, tau: number) => I * R_ * (1 - Math.exp(-t / tau))
export const vantHoff = (dC_mM: number, T: number) => R * T * dC_mM // Pa (mM = mol/m³)

export type Zout = { naam: string; M: number; deeltjes: number }
export const ZOUTEN: Record<'NaCl' | 'KCl' | 'glucose' | 'ureum' | 'CaCl2', Zout> = {
  NaCl: { naam: 'NaCl', M: 58, deeltjes: 2 },
  KCl: { naam: 'KCl', M: 75, deeltjes: 2 },
  glucose: { naam: 'glucose', M: 180, deeltjes: 1 },
  ureum: { naam: 'ureum', M: 60, deeltjes: 1 },
  CaCl2: { naam: 'CaCl₂', M: 111, deeltjes: 3 },
}
/** mOsm van `gram` stof in `liter` water */
export const mOsm = (gram: number, z: Zout, liter: number) => ((gram / z.M) * z.deeltjes * 1000) / liter

/** Nieuw evenwicht na een infuus: opgeloste NaCl blijft extracellulair, water verdeelt zich. */
export function darrowYannet(icv: number, ecv: number, osm: number, liters: number, infuusOsm: number) {
  const osmolIcv = icv * osm
  const totaalOsmol = (icv + ecv) * osm + liters * infuusOsm
  const nieuwOsm = totaalOsmol / (icv + ecv + liters)
  const nieuwIcv = osmolIcv / nieuwOsm
  return { icv: nieuwIcv, ecv: icv + ecv + liters - nieuwIcv, osm: nieuwOsm }
}
