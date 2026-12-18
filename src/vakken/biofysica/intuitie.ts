// Logica van de intuïtie-schuifjes (paginas/Intuitie.tsx). Puur en getest (intuitie.test.ts); rekent alleen met fysica.ts.
// Geen vragen, geen kaarten, niet in het rapport.
import {
  bernoulliDruk, C, cirkelOpp, continuiteit, decibel, dipoolEnergie, dipoolKoppel, dopplerBron, dopplerWaarnemer, impulsmoment, intensiteit,
  kinetischRot, laplaceBol, membraanpotentiaal, nernst, poiseuille, ROLFACTOR, rolSnelheid, snaarSnelheid, staandeFrequentie, staandeGolflengte, type Roller,
} from './fysica'

/** Poiseuille: debiet als functie van de straal (factor t.o.v. de start), de rest gelijk. Q ∝ a⁴. */
export function poiseuilleSchuif(straalFactor: number, basis = { dP: 1000, a: 2e-3, eta: 3e-3, L: 0.1 }) {
  const Q0 = poiseuille(basis.dP, basis.a, basis.eta, basis.L)
  const Q = poiseuille(basis.dP, basis.a * straalFactor, basis.eta, basis.L)
  return { Q, Q0, verhouding: Q / Q0, curve: Array.from({ length: 41 }, (_, i) => { const f = 0.5 + i * 0.025; return [f, f ** 4] as [number, number] }) }
}

/** Rollen: snelheid onderaan per voorwerp, en welk deel van de energie in rotatie zit. */
export const ROLLERS: Roller[] = ['blok', 'volleBol', 'volleCilinder', 'holleBol', 'ring']
export function rolSchuif(h: number, g = C.g) {
  return ROLLERS.map((r) => ({ voorwerp: r, v: rolSnelheid(h, ROLFACTOR[r], g), rotatieDeel: ROLFACTOR[r] / (1 + ROLFACTOR[r]) }))
}

/** Schaatser: zelfde L = Iω; armen in (kleinere I) → grotere ω en grotere K (de schaatser levert arbeid). */
export function schaatsSchuif(I: number, start = { I: 3, omega: 2 }) {
  const L = impulsmoment(start.I, start.omega)
  const omega = L / I
  return { L, omega, K: kinetischRot(I, omega), K0: kinetischRot(start.I, start.omega) }
}

/** Bernoulli + continuïteit in een vernauwing (horizontaal, niet-viskeus). */
export function vernauwingSchuif(d2OverD1: number, basis = { v1: 0.5, P1: 13000, rho: 1060, d1: 0.02 }) {
  const A1 = cirkelOpp(basis.d1 / 2)
  const A2 = cirkelOpp((basis.d1 * d2OverD1) / 2)
  const v2 = continuiteit(basis.v1, A1, A2)
  return { v2, P2: bernoulliDruk(basis.P1, basis.rho, basis.v1, v2) }
}

/** Laplace: twee alveolen met dezelfde γ; de kleine heeft de grootste druk. */
export function laplaceSchuif(r1: number, r2: number, gamma = 0.05) {
  const P1 = laplaceBol(gamma, r1)
  const P2 = laplaceBol(gamma, r2)
  return { P1, P2, stroomtNaar: P1 > P2 ? 2 : P1 < P2 ? 1 : 0 }
}

/** Doppler: frequentie bij een bewegende bron of waarnemer (snelheid in m/s, > 0 = naderen). */
export function dopplerSchuif(f: number, snelheid: number, wie: 'bron' | 'waarnemer') {
  const naderen = snelheid >= 0
  const v = Math.abs(snelheid)
  return wie === 'bron' ? dopplerBron(f, v, naderen) : dopplerWaarnemer(f, v, naderen)
}

/** Geluidsniveau van n gelijke puntbronnen (vermogen P) op afstand R. */
export function decibelSchuif(n: number, R: number, P = 1e-3) {
  const I = n * intensiteit(P, R)
  return { I, beta: decibel(I) }
}

/** Staande golf op een snaar met twee vaste uiteinden. */
export function snaarSchuif(n: number, l: number, FT: number, mu: number) {
  const v = snaarSnelheid(FT, mu)
  return { v, f: staandeFrequentie(n, v, l), lambda: staandeGolflengte(n, l) }
}

/** Dipool in een uniform veld: krachtmoment en potentiële energie als functie van de hoek. */
export function dipoolSchuif(thetaGraden: number, p = 1e-29, E = 1e5) {
  return { tau: dipoolKoppel(p, E, thetaGraden), U: dipoolEnergie(p, E, thetaGraden) }
}

/** Membraanpotentiaal: Nernst-potentiaal van K⁺ uit de concentraties (mM) en V_m = V_in − V_uit. */
export function membraanSchuif(kUit: number, kIn: number, T = 310) {
  const E = nernst(kUit, kIn, 1, T)
  return { E_K: E, V_m: membraanpotentiaal(E, 0) }
}
