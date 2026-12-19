// De formules van de biofysica (H10–H11, formularium van prof. Claus) als zuivere functies in SI-eenheden.
// Alle generatoren en de leermodus rekenen hiermee; de tests controleren ze tegen de uitgewerkte voorbeelden.
import { nl } from '../basis'

/** Formularium: 1 mmHg = 133 Pa, 1 P = 0,1 Pa·s, ρ = 1050 kg/m³, η = 0,0032 Pa·s, Re_krit = 2200. */
export const MMHG = 133
export const RHO = 1050
export const ETA = 0.0032
export const RE_KRIT = 2200
/** g zoals in H10 (ρ·g·h = 1050 × 9,8 × 0,01 ≈ 103 Pa). */
export const G = 9.8
/** H10: een bloedkolom van 1 cm geeft ± 0,77 mmHg. */
export const HYDRO_PER_CM = 0.77

// ---- eenheden ----
export const mmHgNaarPa = (p: number) => p * MMHG
export const paNaarMmHg = (p: number) => p / MMHG
export const mlMinNaarM3s = (q: number) => (q * 1e-6) / 60
export const m3sNaarMlMin = (q: number) => q * 1e6 * 60
export const lMinNaarM3s = (q: number) => (q * 1e-3) / 60
export const m3sNaarLMin = (q: number) => q * 1e3 * 60
export const cPNaarPas = (c: number) => c * 1e-3
export const pasNaarCP = (e: number) => e * 1e3
/** 1 mmHg·min/l in Pa·s/m³ (= 133 · 60 / 10⁻³). */
export const MMHG_MIN_PER_L = (MMHG * 60) / 1e-3

// ---- weerstand, debiet: Ohm en Poiseuille ----
export const oppervlak = (r: number) => Math.PI * r * r
/** R = 8ηl/(πr⁴) in Pa·s/m³ */
export const weerstand = (eta: number, l: number, r: number) => (8 * eta * l) / (Math.PI * r ** 4)
/** Q = πr⁴ΔP/(8ηl) in m³/s */
export const debietPoiseuille = (dP: number, r: number, eta: number, l: number) => (Math.PI * r ** 4 * dP) / (8 * eta * l)
/** straal uit Poiseuille: r = (8ηlQ/(πΔP))^¼ */
export const straalPoiseuille = (dP: number, Q: number, eta: number, l: number) => ((8 * eta * l * Q) / (Math.PI * dP)) ** 0.25
/** lengte uit Poiseuille: l = ΔP·πr⁴/(8ηQ) */
export const lengtePoiseuille = (dP: number, Q: number, eta: number, r: number) => (dP * Math.PI * r ** 4) / (8 * eta * Q)
export const serie = (...R: number[]) => R.reduce((s, x) => s + x, 0)
export const parallel = (...R: number[]) => 1 / R.reduce((s, x) => s + 1 / x, 0)

// ---- Reynolds ----
/** Re = 2rvρ/η */
export const reynolds = (r: number, v: number, rho = RHO, eta = ETA) => (2 * r * v * rho) / eta
/** Re met het debiet: Re = 2ρQ/(πrη) */
export const reynoldsDebiet = (r: number, Q: number, rho = RHO, eta = ETA) => (2 * rho * Q) / (Math.PI * r * eta)
/** snelheid waarbij Re = 2200 */
export const kritischeSnelheid = (r: number, rho = RHO, eta = ETA) => (RE_KRIT * eta) / (2 * r * rho)
/** debiet waarbij Re = 2200: Q = Re·πrη/(2ρ) */
export const kritischDebiet = (r: number, rho = RHO, eta = ETA) => (RE_KRIT * Math.PI * r * eta) / (2 * rho)

// ---- continuïteit en Bernoulli ----
/** v₂ = v₁·A₁/A₂ */
export const continuiteit = (v1: number, A1: number, A2: number) => (v1 * A1) / A2
/** P₁ − P₂ = ½ρ(v₂² − v₁²) (zelfde hoogte, zonder wrijving) */
export const bernoulli = (v1: number, v2: number, rho = RHO) => 0.5 * rho * (v2 * v2 - v1 * v1)
/** de snelheid v₁ uit het drukverschil P₃ − P₁ als het bloed van A₁ naar A₃ vertraagt */
export const snelheidUitDrukwinst = (dP: number, A1: number, A3: number, rho = RHO) => Math.sqrt(dP / (0.5 * rho * (1 - (A1 / A3) ** 2)))

// ---- hydrostatische druk ----
/** ρ·g·h in Pa */
export const hydrostatisch = (h: number, rho = RHO) => rho * G * h
/** H10-vuistregel: 0,77 mmHg per cm bloedkolom */
export const hydroMmHg = (hCm: number) => HYDRO_PER_CM * hCm

// ---- Laplace en schuifspanning ----
/** spanningskracht T = P·r (cilinder) */
export const spanningskracht = (P: number, r: number) => P * r
/** wandspanning σ = P·r/w (cilinder, zoals prof. Claus bij bloedvaten) */
export const wandspanning = (P: number, r: number, w: number) => (P * r) / w
/** τ = 4ηQ/(πr³) */
export const schuifDebiet = (eta: number, Q: number, r: number) => (4 * eta * Q) / (Math.PI * r ** 3)
/** τ = ΔP·r/(2l) */
export const schuifDruk = (dP: number, r: number, l: number) => (dP * r) / (2 * l)

// ---- hemodynamiek (H1, H2, H6) ----
/** Fick: CO (l/min) = V̇O₂ (ml/min) / (CaO₂ − CvO₂) met de gehaltes in ml/dl (× 10 = ml/l) */
export const fickCO = (vo2: number, ca: number, cv: number) => vo2 / ((ca - cv) * 10)
/** MAP ≈ ⅓ SBP + ⅔ DBP */
export const map = (sbp: number, dbp: number) => sbp / 3 + (2 * dbp) / 3
/** SVR = (MAP − CVP)/CO in mmHg·min/l */
export const svr = (MAP: number, cvp: number, co: number) => (MAP - cvp) / co
/** EF = (EDV − ESV)/EDV */
export const ejectiefractie = (edv: number, esv: number) => (edv - esv) / edv

// ---- empirische stenoseformule (H10) ----
/** factor (A₀/A₁ − 1)² bij een oppervlaktestenose van `p` (0–1) */
export const stenoseFactor = (p: number) => (1 / (1 - p) - 1) ** 2

// ---- weergave ----
const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }
/** 10 tot de macht k met superscript: macht(-5) = '10⁻⁵' */
export const macht = (k: number) => `10${String(k).split('').map((c) => SUP[c] ?? c).join('')}`
/** exponent van de grootste macht van 10 ≤ |x| */
export const exponent = (x: number) => Math.floor(Math.log10(Math.abs(x)) + 1e-9)
/** aantal decimalen voor ± `n` beduidende cijfers */
export const decimalenVoor = (x: number, n = 3) => (x === 0 ? 0 : Math.max(0, n - 1 - exponent(x)))
/** getal met ± n beduidende cijfers in het Nederlands */
export const nlb = (x: number, n = 3) => nl(x, decimalenVoor(x, n))
/** wetenschappelijke notatie: sci(4.21e-5) = '4,21 · 10⁻⁵' */
export function sci(x: number, n = 3): string {
  if (x === 0) return '0'
  const k = exponent(x)
  const m = x / 10 ** k
  return k === 0 ? nlb(x, n) : `${nl(m, n - 1)} · ${macht(k)}`
}
