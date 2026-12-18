// Alle formules en constanten van Biofysica voor tandartsen als pure functies. Bron per formule in commentaar:
// "formularium › <rubriek>" (formularium_biofysica 2020-2021, overgetypt in data/formularium.json) of een kop uit de
// samenvatting. SI-eenheden tenzij anders vermeld; hoeken in graden waar de naam op "Graden" eindigt.
// De generatoren (gen/) en de intuïtie-schuifjes (intuitie.ts) rekenen alleen hiermee; fysica.test.ts herrekent er
// alle uitgewerkte oefeningen (les, werkzitting, Z2, oud examen) mee.

// ---------------------------------------------------------------- constanten (formularium › constanten)
export const C = {
  c: 3.0e8, // lichtsnelheid (m/s)
  e: 1.6e-19, // elementaire lading (C)
  k: 8.99e9, // constante van Coulomb (N m²/C²)
  eps0: 8.85e-12, // permittiviteit vacuüm
  NA: 6.022e23,
  kB: 1.38e-23, // Boltzmann (J/K)
  F: 96487, // Faraday (C/mol)
  rhoWater: 1000,
  rhoLucht: 1.21,
  g: 9.81, // formularium; de werkzittingen van H2 rekenen met 9,80, H4 werkzitting 8 met 10
  vGeluid: 343,
  I0: 1e-12, // referentie-intensiteit (W/m²)
  atm: 1.013e5, // formularium › eenheden (1 atm = 1,013·10⁵ Pa)
  eV: 1.6e-19,
  r1: 5.29e-11, // bohrstraal
} as const

const RAD = Math.PI / 180
export const rad = (graden: number) => graden * RAD
export const sinG = (graden: number) => Math.sin(graden * RAD)
export const cosG = (graden: number) => Math.cos(graden * RAD)

// ---------------------------------------------------------------- voorkennis (formularium › Voorkennis)
/** Tweede wet van Newton: a = ΣF/m. */
export const versnelling = (F: number, m: number) => F / m
/** Gewicht G = mg. */
export const gewicht = (m: number, g: number = C.g) => m * g
/** Dynamische wrijving f = μN; ook de maximale statische wrijving. */
export const wrijving = (mu: number, N: number) => mu * N
/** Veerkracht |F| = kx. */
export const veerkracht = (k: number, x: number) => k * x
/** Arbeid W = Fd cos θ. */
export const arbeid = (F: number, d: number, thetaGraden = 0) => F * d * cosG(thetaGraden)
/** Kinetische energie K = mv²/2. */
export const kinetisch = (m: number, v: number) => (m * v * v) / 2
/** Potentiële energie zwaartekracht U = mgh. */
export const potZwaarte = (m: number, h: number, g: number = C.g) => m * g * h
/** Potentiële energie veer U = kx²/2. */
export const potVeer = (k: number, x: number) => (k * x * x) / 2
/** Vermogen P = W/t. */
export const vermogen = (W: number, t: number) => W / t
/** Vrije val uit rust over hoogte h: v = √(2gh) (behoud van mechanische energie; ook Torricelli). */
export const valsnelheid = (h: number, g: number = C.g) => Math.sqrt(2 * g * h)

// harmonische trilling (formularium › Harmonische oscillatie)
export const pulsatie = (f: number) => 2 * Math.PI * f
export const periodeUitPulsatie = (omega: number) => (2 * Math.PI) / omega
/** Massa aan een veer: ω = √(k/m) (samenvatting H1 › Harmonische trillingen). */
export const pulsatieVeer = (k: number, m: number) => Math.sqrt(k / m)
/** Totale energie E = kA²/2. */
export const energieTrilling = (k: number, A: number) => (k * A * A) / 2
/** Maximale snelheid Aω en versnelling Aω². */
export const vMaxTrilling = (A: number, omega: number) => A * omega
export const aMaxTrilling = (A: number, omega: number) => A * omega * omega
export const uitwijking = (A: number, omega: number, t: number, phi = 0) => A * Math.cos(omega * t + phi)

// elektrostatica (formularium › Voorkennis › Electrostatica)
/** Wet van Coulomb F = k|q₁||q₂|/r². */
export const coulomb = (q1: number, q2: number, r: number) => (C.k * Math.abs(q1) * Math.abs(q2)) / (r * r)
/** Veld van een puntlading E = k|q|/r². */
export const veldPuntlading = (q: number, r: number) => (C.k * Math.abs(q)) / (r * r)
/** Potentiaal van een puntlading V = kQ/r (met teken). */
export const potentiaalPuntlading = (Q: number, r: number) => (C.k * Q) / r
/** Potentiële energie van twee puntladingen U = kqQ/r (met teken). */
export const energiePaar = (q: number, Q: number, r: number) => (C.k * q * Q) / r

// ---------------------------------------------------------------- rotaties (formularium › Rotationele mechanica)
/** Centripetaalversnelling a = v²/R. */
export const centripetaal = (v: number, R: number) => (v * v) / R
/** Centripetaalversnelling uit ω: a = ω²R. */
export const centripetaalOmega = (omega: number, R: number) => omega * omega * R
/** Hoeksnelheid uit baansnelheid ω = v/R. */
export const hoeksnelheid = (v: number, R: number) => v / R
/** Toerental (tr/min) → ω (rad/s). */
export const omegaUitToeren = (toerenPerMin: number) => (toerenPerMin * 2 * Math.PI) / 60
export const frequentieRotatie = (omega: number) => omega / (2 * Math.PI)
/** Constante (hoek)versnelling: ω = ω₀ + αt, θ = ω₀t + αt²/2, ω² = ω₀² + 2αθ. */
export const eenparig = {
  v: (v0: number, a: number, t: number) => v0 + a * t,
  x: (v0: number, a: number, t: number) => v0 * t + (a * t * t) / 2,
  v2: (v0: number, a: number, x: number) => Math.sqrt(v0 * v0 + 2 * a * x),
}
/** Krachtmoment τ = RF sin θ. */
export const krachtmoment = (R: number, F: number, thetaGraden = 90) => R * F * sinG(thetaGraden)
/** Tweede wet voor rotaties α = Στ/I. */
export const hoekversnelling = (tau: number, I: number) => tau / I
/** Rotationele kinetische energie K = Iω²/2. */
export const kinetischRot = (I: number, omega: number) => (I * omega * omega) / 2
/** Impulsmoment L = Iω. */
export const impulsmoment = (I: number, omega: number) => I * omega
/** Behoud van impulsmoment: ω₂ = I₁ω₁/I₂. */
export const omegaNaBehoud = (I1: number, omega1: number, I2: number) => (I1 * omega1) / I2
/** Hefboom in evenwicht: F_p = mg·r/R (formularium: r/R = F_p/mg). */
export const hefboomKracht = (m: number, r: number, R: number, g: number = C.g) => (m * g * r) / R

/** Traagheidsmomenten (formularium › traagheidsmomenten). */
export const TRAAGHEID = {
  schijf: (m: number, R: number) => (m * R * R) / 2,
  schijfInVlak: (m: number, R: number) => (m * R * R) / 4,
  ring: (m: number, R: number) => m * R * R,
  ringInVlak: (m: number, R: number) => (m * R * R) / 2,
  volleCilinder: (m: number, R: number) => (m * R * R) / 2,
  holleCilinder: (m: number, R: number) => m * R * R,
  volleBol: (m: number, R: number) => (2 * m * R * R) / 5,
  holleBol: (m: number, R: number) => (2 * m * R * R) / 3,
  staafMidden: (m: number, L: number) => (m * L * L) / 12,
  staafUiteinde: (m: number, L: number) => (m * L * L) / 3,
  plaat: (m: number, L: number, b: number) => (m * (L * L + b * b)) / 12,
  puntmassa: (m: number, r: number) => m * r * r,
}
export type Voorwerp = keyof typeof TRAAGHEID

/** I/(mR²) van een rollend voorwerp: bepaalt hoe de energie verdeeld wordt (H2 › Rollen). Blok = glijdt zonder rollen. */
export const ROLFACTOR = { ring: 1, holleCilinder: 1, holleBol: 2 / 3, volleCilinder: 1 / 2, schijf: 1 / 2, volleBol: 2 / 5, blok: 0 } as const
export type Roller = keyof typeof ROLFACTOR
/** Snelheid onderaan een helling (hoogte h) bij rollen zonder slippen: v = √(2gh/(1 + I/mR²)). */
export const rolSnelheid = (h: number, factor: number, g: number = C.g) => Math.sqrt((2 * g * h) / (1 + factor))
/** Versnelling langs een helling bij rollen zonder slippen: a = g sin θ/(1 + I/mR²). */
export const rolVersnelling = (thetaGraden: number, factor: number, g: number = C.g) => (g * sinG(thetaGraden)) / (1 + factor)
/** Katrol (volle cilinder, massa M) met hangende massa m: a = mg/(m + M/2) (H2, Z2 A1). Algemeen: a = mg/(m + I/R²). */
export const katrolVersnelling = (m: number, M: number, g: number = C.g, factor = 1 / 2) => (m * g) / (m + factor * M)
/** Uitgestrekt lichaam dat rond een uiteinde valt (staaf/been, lengte L) vanuit verticaal: ω onderaan = √(3g/L) (H2 › het vallende been). */
export const vallendeStaafOmega = (L: number, g: number = C.g) => Math.sqrt((3 * g) / L)

// ---------------------------------------------------------------- elasticiteit (formularium › Elasticiteit)
export const uitzettingLineair = (alpha: number, L0: number, dT: number) => alpha * L0 * dT
export const uitzettingOppervlak = (alpha: number, A0: number, dT: number) => 2 * alpha * A0 * dT
export const uitzettingVolume = (beta: number, V0: number, dT: number) => beta * V0 * dT
/** Trek of druk: ΔL = F L₀/(E A). */
export const rek = (F: number, A: number, L0: number, E: number) => (F * L0) / (E * A)
/** Afschuiving: Δx = F L₀/(G A). */
export const afschuiving = (F: number, A: number, L0: number, G: number) => (F * L0) / (G * A)
/** Spanning σ = F/A. */
export const spanning = (F: number, A: number) => F / A
/** Uniforme druk: ΔV/V₀ = −ΔP/K. */
export const relatieveVolumeverandering = (dP: number, K: number) => -dP / K
/** Compliantie C = ΔV/ΔP; elastantie = 1/C. */
export const compliantie = (dV: number, dP: number) => dV / dP
/** Laplace voor een bol (alveole, ballon): Δp = 2γ/R. */
export const laplaceBol = (gamma: number, R: number) => (2 * gamma) / R
/** Laplace voor een cilinder (bloedvat): wandspanning per lengte T/b = RΔp. */
export const laplaceCilinder = (R: number, dp: number) => R * dp
/** Wringing: θ = τL/(GJ). */
export const wringhoek = (tau: number, L: number, G: number, J: number) => (tau * L) / (G * J)

// ---------------------------------------------------------------- fluïda (formularium › Mechanica van de fluïda)
export const dichtheid = (m: number, V: number) => m / V
export const druk = (F: number, A: number) => F / A
/** Hydrostatische druk P₂ = P₁ + ρgh. */
export const drukOpDiepte = (P1: number, rho: number, h: number, g: number = C.g) => P1 + rho * g * h
/** Archimedes F_B = ρ_vl g V_sub. */
export const opwaarts = (rhoVl: number, Vsub: number, g: number = C.g) => rhoVl * g * Vsub
/** Fractie ondergedompeld van een drijvend voorwerp: ρ_vw/ρ_vl. */
export const fractieOnder = (rhoVw: number, rhoVl: number) => rhoVw / rhoVl
/** Continuïteit (onsamendrukbaar): v₂ = v₁A₁/A₂. */
export const continuiteit = (v1: number, A1: number, A2: number) => (v1 * A1) / A2
export const cirkelOpp = (r: number) => Math.PI * r * r
/** Bernoulli, horizontaal: P₂ = P₁ + ½ρ(v₁² − v₂²). */
export const bernoulliDruk = (P1: number, rho: number, v1: number, v2: number, y1 = 0, y2 = 0, g: number = C.g) => P1 + 0.5 * rho * (v1 * v1 - v2 * v2) + rho * g * (y1 - y2)
/** Torricelli v = √(2gh). */
export const torricelli = valsnelheid
/** Hagen-Poiseuille Q = ΔP π a⁴/(8ηL). */
export const poiseuille = (dP: number, a: number, eta: number, L: number) => (dP * Math.PI * a ** 4) / (8 * eta * L)
/** Stromingsweerstand R_s = 8ηL/(π a⁴). */
export const stromingsweerstand = (eta: number, L: number, a: number) => (8 * eta * L) / (Math.PI * a ** 4)
/** Snelheidsprofiel v(r) = (a² − r²)ΔP/(4ηL). */
export const snelheidsprofiel = (r: number, a: number, dP: number, eta: number, L: number) => ((a * a - r * r) * dP) / (4 * eta * L)
/** Weerstanden in serie en parallel (Poiseuille als wet van Ohm). */
export const serie = (...R: number[]) => R.reduce((s, x) => s + x, 0)
export const parallel = (...R: number[]) => 1 / R.reduce((s, x) => s + 1 / x, 0)
/** Viskeuze kracht F = ηAv/L. */
export const viskeuzeKracht = (eta: number, A: number, v: number, L: number) => (eta * A * v) / L
/** Stokes: F = 6πηrv. */
export const stokes = (eta: number, r: number, v: number) => 6 * Math.PI * eta * r * v
/** Turbulente wrijving F = ½ c_w A ρ v². */
export const turbulenteWrijving = (cw: number, A: number, rho: number, v: number) => 0.5 * cw * A * rho * v * v
/** Reynoldsgetal in een buis Re = dρv/η (turbulent als Re > 2300). */
export const reynolds = (d: number, rho: number, v: number, eta: number) => (d * rho * v) / eta
/** Oppervlaktespanning γ = F/l. */
export const oppervlaktespanning = (F: number, l: number) => F / l

// ---------------------------------------------------------------- golven (formularium › Golven: geluid en licht)
export const golfsnelheid = (lambda: number, f: number) => lambda * f
/** Snaar: v = √(F_T/μ), μ = m/L. */
export const snaarSnelheid = (FT: number, mu: number) => Math.sqrt(FT / mu)
/** Staande golf met twee vaste uiteinden: f_n = nv/(2l), λ_n = 2l/n. */
export const staandeFrequentie = (n: number, v: number, l: number) => (n * v) / (2 * l)
export const staandeGolflengte = (n: number, l: number) => (2 * l) / n
/** Geluidssnelheid v = √(K/ρ). */
export const geluidssnelheid = (K: number, rho: number) => Math.sqrt(K / rho)
/** Intensiteit van een puntbron I = P/(4πR²). */
export const intensiteit = (P: number, R: number) => P / (4 * Math.PI * R * R)
/** Geluidsniveau β = 10 log(I/I₀). */
export const decibel = (I: number) => 10 * Math.log10(I / C.I0)
export const intensiteitUitDecibel = (beta: number) => C.I0 * 10 ** (beta / 10)
/** n gelijke bronnen samen: β + 10 log n (intensiteiten tellen op, decibels niet). */
export const decibelBronnen = (beta: number, n: number) => beta + 10 * Math.log10(n)
/** Doppler, bewegende bron: f' = f/(1 ∓ v_b/v); naderen = true geeft het minteken. */
export const dopplerBron = (f: number, vb: number, naderen: boolean, v: number = C.vGeluid) => f / (1 + (naderen ? -1 : 1) * (vb / v))
/** Doppler, bewegende waarnemer: f' = f(1 ± v_w/v). */
export const dopplerWaarnemer = (f: number, vw: number, naderen: boolean, v: number = C.vGeluid) => f * (1 + (naderen ? 1 : -1) * (vw / v))
/** Brekingsindex n = c/v en Snellius n₁ sin θ₁ = n₂ sin θ₂ (θ₂ in graden, NaN bij totale reflectie). */
export const brekingsindex = (v: number) => C.c / v
export const snellius = (n1: number, theta1Graden: number, n2: number) => Math.asin((n1 * sinG(theta1Graden)) / n2) / RAD
export const grenshoek = (n1: number, n2: number) => Math.asin(n2 / n1) / RAD
/** Fotonenergie E = hf = hc/λ (h = 6,63·10⁻³⁴ Js, samenvatting H5 › Het elektromagnetisch spectrum). */
export const PLANCK = 6.63e-34
export const fotonEnergie = (lambda: number) => (PLANCK * C.c) / lambda

// ---------------------------------------------------------------- elektriciteit (formularium › Elektriciteit)
/** Dipoolmoment p = Ql; krachtmoment τ = pE sin θ; energie U = −pE cos θ. */
export const dipoolmoment = (Q: number, l: number) => Q * l
export const dipoolKoppel = (p: number, E: number, thetaGraden: number) => p * E * sinG(thetaGraden)
export const dipoolEnergie = (p: number, E: number, thetaGraden: number) => -p * E * cosG(thetaGraden)
/** Uniform veld: ΔU = −qEd, ΔV = −Ed (d langs het veld). */
export const energieUniform = (q: number, E: number, d: number) => -q * E * d
export const potentiaalUniform = (E: number, d: number) => -E * d
/** Condensator: C = Q/V, plaatcondensator C = ε₀A/d, energie U = CV²/2. */
export const capaciteit = (Q: number, V: number) => Q / V
export const plaatcondensator = (A: number, d: number, epsR = 1) => (epsR * C.eps0 * A) / d
export const energieCondensator = (Cap: number, V: number) => (Cap * V * V) / 2
/** Ohm V = RI; vermogen P = IV = I²R = V²/R; weerstand R = ρL/A. */
export const ohmStroom = (V: number, R: number) => V / R
export const elektrischVermogen = (I: number, V: number) => I * V
export const weerstand = (rho: number, L: number, A: number) => (rho * L) / A
/** Driftsnelheid v_D = I/(neA). */
export const driftsnelheid = (I: number, n: number, A: number) => I / (n * C.e * A)
/** Mobiliteit μ = q/(6πηr); v_D = μE. */
export const mobiliteit = (q: number, eta: number, r: number) => q / (6 * Math.PI * eta * r)
/** Conductiviteit van een elektrolyt σ = qn(μ₊ + μ₋). */
export const conductiviteit = (q: number, n: number, muPlus: number, muMin: number) => q * n * (muPlus + muMin)
/** Nernst voor een ion met lading z (in volt): E = (2,303 k_B T/(z e)) log([X]uit/[X]in). */
export const nernst = (uit: number, binnen: number, z = 1, T = 310) => ((2.303 * C.kB * T) / (z * C.e)) * Math.log10(uit / binnen)
/** Membraanpotentiaal V_m = V_in − V_uit. */
export const membraanpotentiaal = (Vin: number, Vuit: number) => Vin - Vuit

// ---------------------------------------------------------------- atomaire fysica (formularium › Atomaire fysica)
/** Bohr: E_n = −13,6 eV Z²/n², r_n = n² r₁/Z. */
export const bohrEnergie = (n: number, Z = 1) => (-13.6 * Z * Z) / (n * n)
export const bohrStraal = (n: number, Z = 1) => (n * n * C.r1) / Z

// ---------------------------------------------------------------- vergelijken
/** Relatief verschil, robuust bij 0. */
export const relVerschil = (a: number, b: number) => Math.abs(a - b) / Math.max(Math.abs(a), Math.abs(b), 1e-300)
/** Gelijk binnen een relatieve tolerantie (de bron rondt af). */
export const ongeveer = (a: number, b: number, tol = 0.03) => a === b || relVerschil(a, b) <= tol || Math.abs(a - b) < 1e-12
