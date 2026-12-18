// Oplossers voor de rekenoefeningen van H4 (vloeistoffen), H5 (golven) en H6 (elektriciteit). Zie oplossers.ts.
import {
  bernoulliDruk,
  C,
  cirkelOpp,
  conductiviteit,
  continuiteit,
  decibel,
  decibelBronnen,
  dipoolEnergie,
  dipoolKoppel,
  dipoolmoment,
  dopplerBron,
  driftsnelheid,
  elektrischVermogen,
  intensiteitUitDecibel,
  mobiliteit,
  nernst,
  ohmStroom,
  parallel,
  plaatcondensator,
  poiseuille,
  serie,
  snelheidsprofiel,
  staandeGolflengte,
  stromingsweerstand,
} from '../fysica'
import type { G, Oplosser } from './oplossers'

// ---------------------------------------------------------------- lokale hulpjes
/** Pa per mmHg zoals de werkzittingen van H4 rekenen (formularium › eenheden: 1 mmHg = 133 Pa) */
const MMHG = 133
/** kritisch Reynoldsgetal voor een buis (samenvatting H4 › Reynoldsgetal: turbulent boven 2300) */
const RE_KRIT = 2300
/** kritische snelheid uit Re = ρdv/η (samenvatting H4 › Reynoldsgetal), d = diameter */
const vKritisch = (Re: number, eta: number, rho: number, d: number) => (Re * eta) / (rho * d)
/** Nernst met de vaste factor f = 2,303 k_BT/e in mV (samenvatting H6 › Nernst: 59 mV bij 25 °C) */
const nernstF = (f: number, uit: number, binnen: number) => f * Math.log10(uit / binnen)
/** membraanpotentiaal als met de conductanties gewogen gemiddelde (samenvatting H6 › rustpotentiaal) */
const gewogenVm = (EK: number, GK: number, ENa: number, GNa: number) => (EK * GK + ENa * GNa) / (GK + GNa)
/** decibelverschil naar intensiteitsverhouding (formularium › β = 10 log I/I₀) */
const dbVerhouding = (b1: number, b2: number) => 10 ** ((b1 - b2) / 10)
/** valtijd plus terugkeertijd van het geluid: kleinste wortel van h² − 2v(v/g + T)h + T²v² = 0 (werkzitting H5 oef 3) */
const rotsHoogte = (T: number, v: number, g: number) => {
  const b = 2 * v * (v / g + T)
  return (b - Math.sqrt(b * b - 4 * T * T * v * v)) / 2
}
/** grootte van twee even grote krachten F onder een hoek (vectorsom, samenvatting H6 › Coulomb) */
const somTweeKrachten = (F: number, hoekGraden: number) => 2 * F * Math.cos((hoekGraden * Math.PI) / 360)
/** potentiële energie van een stel puntladingen op een rechte in eenheden kq²/d: Σ qᵢqⱼ/rᵢⱼ (formularium › U = kqQ/r) */
const uLadingen = (lad: [number, number][], absoluut = false) => {
  let U = 0
  for (let i = 0; i < lad.length; i++)
    for (let j = i + 1; j < lad.length; j++) {
      const qq = lad[i][0] * lad[j][0]
      U += (absoluut ? Math.abs(qq) : qq) / Math.abs(lad[i][1] - lad[j][1])
    }
  return U
}

const rsPerSegment = (dP: number, Q: number) => (dP * MMHG) / Q
const constanten = (...s: string[]) => s
const heliumN = (g: G, r: number, drho: number) => (3 * g.m) / (4 * Math.PI * r ** 3 * drho)

export const OPLOSSERS_H46: Record<string, Oplosser> = {
  // ================================================================ H4 vloeistoffen
  // les H4 heliumballon: V = m/(ρ_lucht − ρ_He)
  'H4-les-01': {
    juist: (g) => g.m_last / (g.rho_lucht - g.rho_He),
    fouten: { 'helium-gewicht-vergeten': (g) => g.m_last / g.rho_lucht },
    geldig: (g) => g.rho_He < 0.5 * g.rho_lucht,
  },
  // les H4 vleugel: F = A·½ρ(v_B² − v_O²)
  'H4-les-02': {
    juist: (g) => g.A * bernoulliDruk(0, g.rho, g.v_B, g.v_O),
    fouten: { 'snelheidsverschil-ipv-kwadraten': (g) => 0.5 * g.rho * (g.v_B - g.v_O) ** 2 * g.A },
    geldig: (g) => g.v_B > 1.2 * g.v_O,
  },
  // les H4 insect: cos θ = mg/(n·2πrγ), g = 9,81
  'H4-les-03': {
    juist: (g) => (Math.acos((g.m * C.g) / (g.n * 2 * Math.PI * g.r * g.gamma)) * 180) / Math.PI,
    geldig: (g) => (g.m * C.g) / (g.n * 2 * Math.PI * g.r * g.gamma) < 0.95,
  },
  // les H4 aorta: v = Re·η/(ρd)
  'H4-les-04': {
    juist: (g) => vKritisch(g.Re, g.eta, g.rho, g.d),
    fouten: { 'straal-ipv-diameter-reynolds': (g) => vKritisch(g.Re, g.eta, g.rho, g.d / 2) },
    vast: ['Re'],
  },
  // les H4 meerkeuze: v₂/v₁ = (d₁/d₂)²
  'H4-les-08': {
    juist: (g) => continuiteit(1, cirkelOpp(g.d_1 / 2), cirkelOpp(g.d_2 / 2)),
    fouten: { 'continuiteit-niet-kwadraat': (g) => g.d_1 / g.d_2 },
    nietVarieren: 'meerkeuzevraag met vaste antwoorden (de helft, 2 of 4 keer)',
  },
  // les H4 longcurve: E = ΔP/ΔV
  'H4-les-13': {
    juist: (g) => g.dP / g.dV,
    fouten: { 'compliantie-as-verwisseld': (g) => g.dV / g.dP },
    geldig: (g) => Math.abs(Math.log(g.dP / g.dV)) > 0.1,
  },
  // cursus H4 ijsberg: V_sub/V = ρ_ijs/ρ_water
  'H4-cursus-01': {
    juist: (g) => g.rho_ijs / g.rho_water,
    vast: ['rho_water'],
    geldig: (g) => g.rho_ijs < g.rho_water,
  },
  // werkzitting H4 oef 1: ρ_olie = ρ_water(h_olie − Δh)/h_olie
  'H4-ws-01': {
    juist: (g) => (g.rho_water * (g.h_olie - g.dh)) / g.h_olie,
    fouten: { 'hoogteverschil-ipv-waterkolom': (g) => (g.rho_water * g.dh) / g.h_olie },
    vast: ['rho_water'],
    geldig: (g) => g.dh < 0.45 * g.h_olie,
  },
  // werkzitting H4 oef 2: N = 3m/(4πr³(ρ_lucht − ρ_He)), r = d/2
  'H4-ws-02': {
    juist: (g) => heliumN(g, g.d / 2, g.rho_lucht - g.rho_He),
    fouten: {
      'diameter-ipv-straal': (g) => heliumN(g, g.d, g.rho_lucht - g.rho_He),
      'helium-gewicht-vergeten': (g) => heliumN(g, g.d / 2, g.rho_lucht),
    },
    geldig: (g) => g.rho_He < 0.5 * g.rho_lucht,
  },
  // werkzitting H4 oef 4: continuïteit v_b = v_s(d_s/d_b)²
  'H4-ws-04': {
    juist: (g) => continuiteit(g.v_straat, cirkelOpp(g.d_straat / 2), cirkelOpp(g.d_boven / 2)),
    fouten: { 'continuiteit-niet-kwadraat': (g) => (g.v_straat * g.d_straat) / g.d_boven },
    geldig: (g) => g.d_straat > 1.1 * g.d_boven,
  },
  // werkzitting H4 oef 5: Bernoulli P_b = P_s + ½ρ(v_s² − v_b²) − ρgΔy, g = 9,80, in atm
  'H4-ws-05': {
    juist: (g) => bernoulliDruk(g.P_straat * C.atm, g.rho, g.v_straat, g.v_boven, 0, g.dy, 9.8) / C.atm,
    vast: ['rho'],
    geldig: (g) => g.v_boven > g.v_straat && bernoulliDruk(g.P_straat * C.atm, g.rho, g.v_straat, g.v_boven, 0, g.dy, 9.8) > 0.3 * C.atm,
  },
  // werkzitting H4 oef 6: v₂ = √(2Δp/ρ + v₁²), geblokkeerd = 1 − v₁/v₂ (in %)
  'H4-ws-06': {
    juist: (g) => 100 * (1 - g.v_1 / Math.sqrt((2 * (g.p_1 - g.p_2)) / g.rho + g.v_1 ** 2)),
    fouten: {
      'open-ipv-geblokkeerd': (g) => (100 * g.v_1) / Math.sqrt((2 * (g.p_1 - g.p_2)) / g.rho + g.v_1 ** 2),
      'v1-vergeten-bernoulli': (g) => 100 * (1 - g.v_1 / Math.sqrt((2 * (g.p_1 - g.p_2)) / g.rho)),
    },
    geldig: (g) => {
      const open = g.v_1 / Math.sqrt((2 * (g.p_1 - g.p_2)) / g.rho + g.v_1 ** 2)
      return g.p_1 > g.p_2 && open > 0.1 && Math.abs(open - 0.5) > 0.05 && (2 * (g.p_1 - g.p_2)) / g.rho > 4 * g.v_1 ** 2
    },
  },
  // werkzitting H4 oef 7: v₂ = √(2ΔP/ρ + 2gh), g = 9,80, overdruk in atm
  'H4-ws-07': {
    juist: (g) => Math.sqrt((2 * g.P_over * C.atm) / g.rho + 2 * 9.8 * g.h),
    fouten: { 'overdruk-vergeten': (g) => Math.sqrt(2 * 9.8 * g.h) },
  },
  // werkzitting H4 oef 8: η = πa⁴ρgh/(8QL), g = 10 (bron), Q in cm³/min
  'H4-ws-08': {
    juist: (g) => poiseuille(g.rho * 10 * g.h, g.d / 2, 1, g.L) / ((g.Q * 1e-6) / 60),
    fouten: {
      'diameter-ipv-straal': (g) => poiseuille(g.rho * 10 * g.h, g.d, 1, g.L) / ((g.Q * 1e-6) / 60),
      'eenheden-niet-omgezet': (g) => poiseuille(g.rho * 10 * g.h, g.d / 2, 1, g.L) / (g.Q * 1e-6),
    },
    toon: [{ symbool: '$g$', waarde: '10', eenheid: 'm/s²', betekenis: 'valversnelling (zo afgerond in de bron)' }],
    vast: ['rho'],
  },
  // werkzitting H4 oef 9: R_s = ΔP/Q, ΔP in mmHg × 133
  'H4-ws-09': {
    juist: (g) => rsPerSegment(g.P_uit - g.P_in, g.Q),
    fouten: {
      'eenheden-niet-omgezet': (g) => (g.P_uit - g.P_in) / (g.Q * 1e6),
      'druk-ipv-drukverschil': (g) => rsPerSegment(g.P_uit, g.Q),
    },
    // de bron rondt 95/83 = 1,14 af op 1,1 (4 %)
    tol: 0.05,
    geldig: (g) => g.P_in > 0.03 * g.P_uit && g.P_in < 0.5 * g.P_uit,
  },
  // werkzitting H4 oef 10: R_sten/R_norm = (a_n/a_s)⁴
  'H4-ws-10': {
    juist: (g) => stromingsweerstand(1, g.L, g.d_stenose / 2) / stromingsweerstand(1, g.L, g.d_normaal / 2),
    fouten: {
      'weerstand-evenredig-met-a4': (g) => stromingsweerstand(1, g.L, g.d_normaal / 2) / stromingsweerstand(1, g.L, g.d_stenose / 2),
      'straal-niet-tot-vierde-macht': (g) => (g.d_normaal / g.d_stenose) ** 2,
    },
    geldig: (g) => g.d_stenose < 0.95 * g.d_normaal,
  },
  // werkzitting H4 oef 11-14: R_s = ΔP/Q met ΔP in mmHg × 133
  'H4-ws-11': { juist: (g) => rsPerSegment(g.dP, g.Q), fouten: { 'eenheden-niet-omgezet': (g) => g.dP / g.Q } },
  'H4-ws-12': { juist: (g) => rsPerSegment(g.dP, g.Q), fouten: { 'eenheden-niet-omgezet': (g) => g.dP / g.Q } },
  'H4-ws-13': { juist: (g) => rsPerSegment(g.dP, g.Q), fouten: { 'eenheden-niet-omgezet': (g) => g.dP / g.Q } },
  'H4-ws-14': { juist: (g) => rsPerSegment(g.dP, g.Q), fouten: { 'eenheden-niet-omgezet': (g) => g.dP / g.Q } },
  // werkzitting H4 oef 15: vier segmenten in serie, R_tot = ΣΔP_i/Q
  'H4-ws-15': {
    juist: (g) => serie(...[g.dP_art, g.dP_arteriol, g.dP_cap, g.dP_ader].map((p) => rsPerSegment(p, g.Q))),
    fouten: {
      'serie-ipv-parallel-omgekeerd': (g) => parallel(...[g.dP_art, g.dP_arteriol, g.dP_cap, g.dP_ader].map((p) => rsPerSegment(p, g.Q))),
    },
  },
  // werkzitting H4 oef 16: v_max = Re·η/(ρd)
  'H4-ws-16': {
    juist: (g) => vKritisch(g.Re, g.eta, g.rho, g.d),
    fouten: { 'straal-ipv-diameter-reynolds': (g) => vKritisch(g.Re, g.eta, g.rho, g.d / 2) },
    vast: ['Re', 'rho'],
  },
  // werkzitting H4 oef 17: v_krit = 2300η/(ρ·2r)
  'H4-ws-17': {
    juist: (g) => vKritisch(RE_KRIT, g.eta, g.rho, 2 * g.r),
    fouten: { 'straal-ipv-diameter-reynolds': (g) => vKritisch(RE_KRIT, g.eta, g.rho, g.r) },
  },
  // werkzitting H4 oef 18: v = Q/(πr²), Q in L/min
  'H4-ws-18': {
    juist: (g) => (g.Q * 1e-3) / 60 / cirkelOpp(g.r),
    fouten: {
      'eenheden-niet-omgezet': (g) => (g.Q * 1e-3) / cirkelOpp(g.r),
      'diameter-ipv-straal': (g) => (g.Q * 1e-3) / 60 / (Math.PI * (2 * g.r) ** 2),
    },
    vast: ['v_krit'],
    geldig: (g) => (g.Q * 1e-3) / 60 / cirkelOpp(g.r) < 0.9 * g.v_krit,
  },
  // werkzitting H4 oef 19: v = factor·v_rust
  'H4-ws-19': {
    juist: (g) => g.factor * g.v_rust,
    vast: ['v_krit'],
    geldig: (g) => g.factor * g.v_rust > 1.1 * g.v_krit && g.v_rust < 0.9 * g.v_krit,
  },
  // Z2 A6: Poiseuille Q = πΔPa⁴/(8ηL)
  'H4-z2-A6': {
    juist: (g) => poiseuille(g.dP, g.a, g.eta, g.L),
    fouten: {
      'diameter-ipv-straal': (g) => poiseuille(g.dP, 2 * g.a, g.eta, g.L),
      'eenheden-niet-omgezet': (g) => poiseuille(g.dP / 1000, g.a, g.eta, g.L),
    },
  },
  // Z2 A12: parabolisch profiel, v(a/2)/v(0) = 3/4
  'H4-z2-A12': {
    juist: () => snelheidsprofiel(0.5, 1, 1, 1, 1) / snelheidsprofiel(0, 1, 1, 1, 1),
    fouten: { 'bernoulli-met-viscositeit': () => 1 },
    nietVarieren: 'geen getallen gegeven: verhouding volgt uit r = a/2',
  },
  // Z2 A18: n takken parallel tegenover de aorta, R ∝ L/a⁴ (mm volstaat in een verhouding)
  'H4-z2-A18': {
    juist: (g) =>
      parallel(...Array.from({ length: g.n }, () => stromingsweerstand(1, g.L_tak, g.d_tak / 2))) / stromingsweerstand(1, g.L_aorta, g.d_aorta / 2),
    fouten: {
      'vertakking-serie-ipv-parallel': (g) =>
        serie(...Array.from({ length: g.n }, () => stromingsweerstand(1, g.L_tak, g.d_tak / 2))) / stromingsweerstand(1, g.L_aorta, g.d_aorta / 2),
      'straal-niet-tot-vierde-macht': (g) => g.L_tak / (g.n * (g.d_tak / 2) ** 2) / (g.L_aorta / (g.d_aorta / 2) ** 2),
    },
  },
  // Z2 A20: stuwkracht hangt niet van de diepte af
  'H4-z2-A20': { juist: () => 1, nietVarieren: 'geen getallen gegeven' },
  // Z2 C6: v₂/v₁ = (d₁/d₂)²
  'H4-z2-C6': {
    juist: (g) => 1 / g.d_2_over_d_1 ** 2,
    fouten: { 'continuiteit-niet-kwadraat': (g) => 1 / g.d_2_over_d_1 },
    nietVarieren: '"tot de helft van zijn diameter" staat in de vraag; de weerstandsfactor 16 in de uitleg hangt ervan af',
  },

  // ================================================================ H5 golven
  // les H5 koperdraad: v = L/t, μ = ρπd²/4, F_T = μv²
  'H5-les-01': {
    juist: (g) => g.rho * cirkelOpp(g.d / 2) * (g.L / g.t) ** 2,
    fouten: { 'diameter-ipv-straal': (g) => g.rho * Math.PI * g.d ** 2 * (g.L / g.t) ** 2 },
  },
  // les H5 vioolsnaar: λ₁ = 2l
  'H5-les-02': { juist: (g) => staandeGolflengte(1, g.l) },
  // les H5 vioolsnaar in lucht: λ = v/f
  'H5-les-03': {
    juist: (g) => g.v / g.f,
    fouten: { 'golflengte-snaar-gelijk-lucht': (g) => staandeGolflengte(1, g.l) },
    vast: ['v'],
    geldig: (g) => Math.abs(g.v / g.f / (2 * g.l) - 1) > 0.05,
  },
  // les H5 75 dB: I = I₀·10^(β/10)
  'H5-les-04': { juist: (g) => intensiteitUitDecibel(g.beta), vast: ['I_0'] },
  // les H5 vier trompetten: β + 10 log N
  'H5-les-05': {
    juist: (g) => decibelBronnen(g.beta_1, g.N),
    fouten: { 'decibels-optellen': (g) => g.N * g.beta_1 },
  },
  // les H5 gsm-antenne λ/4: f = c/(4L)
  'H5-les-06': { juist: (g) => g.c / (4 * g.L), vast: ['c'] },
  // les H5 kabel: t = x/c
  'H5-les-07': { juist: (g) => g.x / g.c, vast: ['c'] },
  // les H5 satelliet: t = 2h/c
  'H5-les-08': { juist: (g) => (2 * g.h) / g.c, vast: ['c'] },
  // les H5: snelheid in een top is nul
  'H5-les-09': { juist: () => 0, nietVarieren: 'geen getallen gegeven' },
  // les H5 sirene: R₂ = R₁√(I₁/I₂)
  'H5-les-11': {
    juist: (g) => g.R_1 * Math.sqrt(g.verhouding),
    fouten: { 'intensiteit-lineair-met-afstand': (g) => g.R_1 * g.verhouding },
  },
  // les H5 verkeer/radio: I₁/I₂ = 10^((β₁−β₂)/10)
  'H5-les-12': {
    juist: (g) => dbVerhouding(g.beta_1, g.beta_2),
    fouten: { 'decibels-optellen': (g) => g.beta_1 / g.beta_2 },
    geldig: (g) => g.beta_1 > g.beta_2 + 5,
  },
  // les H5 twee studenten: β + 10 log 2
  'H5-les-13': {
    juist: (g) => decibelBronnen(g.beta_1, 2),
    fouten: { 'decibels-optellen': (g) => 2 * g.beta_1 },
  },
  // les H5 microgolfoven: λ = c/f
  'H5-les-16': {
    juist: (g) => g.c / g.f,
    fouten: { 'eenheden-niet-omgezet': (g) => g.c / (g.f / 1000) },
    vast: ['c'],
  },
  // les H5: λ = v/f
  'H5-les-19': { juist: (g) => g.v / g.f, vast: ['v'] },
  // cursus H5: β = 10 log(I/I₀)
  'H5-cursus-01': { juist: (g) => decibel(g.I), vast: ['I_0'] },
  // werkzitting H5 oef 1: F_T = mg, μ = ρπ(d/2)², v = √(F_T/μ), g = 9,8 (gegeven)
  'H5-ws-01': {
    juist: (g) => Math.sqrt((g.m * g.g) / (g.rho * cirkelOpp(g.d / 2))),
    fouten: { 'diameter-ipv-straal': (g) => Math.sqrt((g.m * g.g) / (g.rho * Math.PI * g.d ** 2)) },
    vast: ['g'],
  },
  // werkzitting H5 oef 2: f_n = n·f₁
  'H5-ws-02': { juist: (g) => g.n * g.f_1 },
  // werkzitting H5 oef 3: T = √(2h/g) + h/v
  'H5-ws-03': { juist: (g) => rotsHoogte(g.T, g.v, g.g), vast: ['v', 'g'] },
  // werkzitting H5 oef 4: β₂ = β₁ − 10 log N
  'H5-ws-04': {
    juist: (g) => decibelBronnen(g.beta_1, 1 / g.N),
    fouten: { 'decibels-optellen': (g) => g.beta_1 / g.N },
  },
  // werkzitting H5 oef 5: I₁/I₂ = 10^((β₁−β₂)/10)
  'H5-ws-05': {
    juist: (g) => dbVerhouding(g.beta_1, g.beta_2),
    fouten: { 'decibels-optellen': (g) => g.beta_1 / g.beta_2 },
    vast: ['I_0'],
    geldig: (g) => g.beta_1 > g.beta_2 + 5,
  },
  // werkzitting H5 oef 6: I = I₀·10^(β/10)
  'H5-ws-06': { juist: (g) => intensiteitUitDecibel(g.beta), vast: ['I_0'] },
  // werkzitting H5 oef 7: P = I·4πR²
  'H5-ws-07': { juist: (g) => intensiteitUitDecibel(g.beta) * 4 * Math.PI * g.R ** 2, vast: ['I_0'] },
  // werkzitting H5 oef 8: R = √(P/(4πI))
  'H5-ws-08': { juist: (g) => Math.sqrt(g.P / (4 * Math.PI * intensiteitUitDecibel(g.beta))), vast: ['I_0'] },
  // werkzitting H5 oef 9: naderende bron f' = f/(1 − v_b/v), v_b in km/h
  'H5-ws-09': {
    juist: (g) => dopplerBron(g.f, g.v_b / 3.6, true, g.v),
    fouten: { 'eenheden-niet-omgezet': (g) => dopplerBron(g.f, g.v_b, true, g.v) },
    vast: ['v'],
    geldig: (g) => g.v_b < 0.8 * g.v,
  },
  // werkzitting H5 oef 10: wegrijdende bron f' = f/(1 + v_b/v)
  'H5-ws-10': {
    juist: (g) => dopplerBron(g.f, g.v_b / 3.6, false, g.v),
    fouten: { 'eenheden-niet-omgezet': (g) => dopplerBron(g.f, g.v_b, false, g.v) },
    vast: ['v'],
  },
  // werkzitting H5 oef 11: dubbele Doppler v_wand = v(f″ − f)/(f″ + f)
  'H5-ws-11': {
    juist: (g) => (g.v * g.Delta_f) / (2 * g.f + g.Delta_f),
    fouten: { 'dubbele-doppler-vergeten': (g) => (g.v * g.Delta_f) / g.f },
    vast: ['v'],
  },
  // werkzitting H5 oef 12: λ = c/f
  'H5-ws-12': { juist: (g) => g.c / g.f, vast: ['c'] },
  // werkzitting H5 oef 13: f = c/λ
  'H5-ws-13': {
    juist: (g) => g.c / g.lambda,
    fouten: { 'eenheden-niet-omgezet': (g) => g.c / (g.lambda * 1000) },
    vast: ['c'],
  },
  // werkzitting H5 oef 14: N = cΔt/λ
  'H5-ws-14': { juist: (g) => (g.c * g.Delta_t) / g.lambda, vast: ['c'] },
  // werkzitting H5 oef 15: T = λ/c
  'H5-ws-15': { juist: (g) => g.lambda / g.c, vast: ['c'] },
  // werkzitting H5 oef 16-17: λ = λ₀/n
  'H5-ws-16': {
    juist: (g) => g.lambda_0 / g.n,
    fouten: { 'frequentie-verandert-in-medium': (g) => g.n * g.lambda_0 },
    vast: ['c', 'n', 'lambda_0'],
    geldig: (g) => g.n > 1.1,
  },
  'H5-ws-17': {
    juist: (g) => g.lambda_0 / g.n,
    fouten: { 'frequentie-verandert-in-medium': (g) => g.n * g.lambda_0 },
    vast: ['c'],
    geldig: (g) => g.n > 1.1,
  },
  // werkzitting H5 oef 18-19: f = c/λ₀ (frequentie blijft)
  'H5-ws-18': {
    juist: (g) => g.c / g.lambda_0,
    fouten: { 'frequentie-verandert-in-medium': (g) => g.c / (g.lambda_0 / g.n) },
    vast: ['c'],
    geldig: (g) => g.n > 1.1,
  },
  'H5-ws-19': {
    juist: (g) => g.c / g.lambda_0,
    fouten: { 'frequentie-verandert-in-medium': (g) => g.c / (g.lambda_0 / g.n) },
    vast: ['c', 'n', 'lambda_0'],
    geldig: (g) => g.n > 1.1,
  },
  // werkzitting H5 oef 20: v = c/n
  'H5-ws-20': { juist: (g) => g.c / g.n, vast: ['c'], geldig: (g) => g.n > 1.05 },
  // Z2 A11: λ = vT
  'H5-z2-A11': {
    juist: (g) => g.v * g.T,
    fouten: { 'plaats-tijd-as-verward': (g) => g.T },
    vast: ['v'],
  },
  // Z2 C8: β + 10 log N
  'H5-z2-C8a': { juist: (g) => decibelBronnen(g.beta_1, g.N), fouten: { 'decibels-optellen': (g) => g.N * g.beta_1 } },
  'H5-z2-C8b': { juist: (g) => decibelBronnen(g.beta_1, g.N), fouten: { 'decibels-optellen': (g) => g.N * g.beta_1 } },

  // ================================================================ H6 elektriciteit
  // werkzitting H6 oef 1: E = 2kQ/(l/2)², Q = El²/(8k)
  'H6-ws-01': {
    juist: (g) => (g.E * g.l ** 2) / (8 * g.k),
    fouten: { 'veld-scalair-opgeteld#2': (g) => (g.E * g.l ** 2) / (4 * g.k) },
    vast: ['k'],
  },
  // werkzitting H6 oef 2a: x = v₀t − eE_x t²/(2m)
  'H6-ws-02a': {
    juist: (g) => g.v_x0 * g.t - ((g.e * g.E_x) / (2 * g.m)) * g.t ** 2,
    fouten: { 'kracht-negatieve-lading-zin': (g) => g.v_x0 * g.t + ((g.e * g.E_x) / (2 * g.m)) * g.t ** 2 },
    vast: constanten('e', 'm'),
    geldig: (g) => Math.abs(g.v_x0 * g.t - ((g.e * g.E_x) / (2 * g.m)) * g.t ** 2) > 0.3,
  },
  // werkzitting H6 oef 2b: y = v_y0 t − eE_y t²/(2m)
  'H6-ws-02b': {
    juist: (g) => g.v_y0 * g.t - ((g.e * g.E_y) / (2 * g.m)) * g.t ** 2,
    fouten: { 'kracht-negatieve-lading-zin': (g) => g.v_y0 * g.t + ((g.e * g.E_y) / (2 * g.m)) * g.t ** 2 },
    vast: constanten('e', 'm', 'v_y0'),
  },
  // werkzitting H6 oef 3a: Q = p/l
  'H6-ws-03a': {
    juist: (g) => dipoolmoment(g.p, 1 / g.l),
    fouten: { 'dipool-richting-of-2Ql': (g) => g.p / (2 * g.l) },
  },
  // werkzitting H6 oef 3b: Q/e
  'H6-ws-03b': { juist: (g) => g.Q / g.e, vast: ['e'] },
  // werkzitting H6 oef 3c: τ_max = pE
  'H6-ws-03c': { juist: (g) => dipoolKoppel(g.p, g.E, 90) },
  // werkzitting H6 oef 3d: W = U(θ) − U(0) = pE(1 − cos θ)
  'H6-ws-03d': {
    juist: (g) => dipoolEnergie(g.p, g.E, g.theta) - dipoolEnergie(g.p, g.E, 0),
    fouten: {
      'sin-cos-verwisseld': (g) => dipoolKoppel(g.p, g.E, g.theta),
      'tekenfout-potentiaal': (g) => dipoolEnergie(g.p, g.E, 0) - dipoolEnergie(g.p, g.E, g.theta),
    },
  },
  // werkzitting H6 oef 5a: V_b − V_a = kQ(1/r_b − 1/r_a)
  'H6-ws-05a': {
    juist: (g) => g.k * g.Q * (1 / g.r_b - 1 / g.r_a),
    fouten: { 'tekenfout-potentiaal': (g) => g.k * Math.abs(g.Q) * (1 / g.r_b - 1 / g.r_a) },
    vast: ['k'],
    geldig: (g) => g.r_b > 1.1 * g.r_a,
  },
  // werkzitting H6 oef 5b: |E_b − E_a| = √(E_a² + E_b²) (loodrechte velden)
  'H6-ws-05b': {
    juist: (g) => Math.hypot((g.k * Math.abs(g.Q)) / g.r_a ** 2, (g.k * Math.abs(g.Q)) / g.r_b ** 2),
    fouten: { 'veld-scalair-opgeteld': (g) => (g.k * Math.abs(g.Q)) / g.r_b ** 2 - (g.k * Math.abs(g.Q)) / g.r_a ** 2 },
    vast: ['k'],
    geldig: (g) => g.r_b > 1.1 * g.r_a,
  },
  // werkzitting H6 oef 6: qΔV = −ΔK, ΔV = ½mv²/q
  'H6-ws-06': {
    juist: (g) => (0.5 * g.m * g.v ** 2) / g.q,
    fouten: { 'tekenfout-potentiaal': (g) => (0.5 * g.m * g.v ** 2) / Math.abs(g.q) },
    vast: ['m', 'q'],
  },
  // werkzitting H6 oef 7: ΔV = −ΔK/q
  'H6-ws-07': {
    juist: (g) => -g.DeltaK / g.q,
    fouten: { 'tekenfout-potentiaal': (g) => g.DeltaK / g.q },
    vast: ['q'],
  },
  // werkzitting H6 oef 8: A = Cd/ε₀
  'H6-ws-08': {
    juist: (g) => (g.C * g.d) / g.epsilon_0,
    fouten: { 'eenheden-niet-omgezet': (g) => (g.C * g.d * 1000) / g.epsilon_0 },
    vast: ['epsilon_0'],
  },
  // werkzitting H6 oef 9: U = Q²/(2C), C = ε₀z²/d
  'H6-ws-09': {
    juist: (g) => g.Q ** 2 / (2 * plaatcondensator(g.z ** 2, g.d)),
    fouten: { 'eenheden-niet-omgezet': (g) => g.Q ** 2 / (2 * plaatcondensator(g.z ** 2, g.d * 1000)) },
    vast: ['epsilon_0'],
  },
  // werkzitting H6 oef 10: Q vast, U = Q²d/(2ε₀A) ∝ d
  'H6-ws-10': {
    juist: (g) => g.d2_d1,
    fouten: { 'constante-Q-of-V-verward': (g) => 1 / g.d2_d1 },
    nietVarieren: 'enige gegeven is de gehele factor 3 uit de vraag',
  },
  // werkzitting H6 oef 11: P = IV
  'H6-ws-11': { juist: (g) => elektrischVermogen(g.I, g.V) },
  // werkzitting H6 oef 12: R = V²/P, I = P/V
  'H6-ws-12a': { juist: (g) => g.V ** 2 / g.P },
  'H6-ws-12b': { juist: (g) => g.P / g.V },
  'H6-ws-12c': { juist: (g) => g.V ** 2 / g.P },
  'H6-ws-12d': { juist: (g) => ohmStroom(g.V, g.V ** 2 / g.P) },
  // werkzitting H6 oef 13a: Nernst voor een anion (z = −1), in mV
  'H6-ws-13a': {
    juist: (g) => 1000 * nernst(g.Cl_0, g.Cl_i, -1, g.T),
    fouten: { 'nernst-binnen-buiten-verwisseld': (g) => 1000 * nernst(g.Cl_0, g.Cl_i, 1, g.T) },
    vast: ['T', 'k_B', 'e'],
    geldig: (g) => g.Cl_0 > 1.5 * g.Cl_i,
  },
  // werkzitting H6 oef 13b-c: Nernst kation E = (k_BT/e) ln(uit/binnen), in mV
  'H6-ws-13b': {
    juist: (g) => 1000 * nernst(g.Na_0, g.Na_i, 1, g.T),
    fouten: { 'nernst-binnen-buiten-verwisseld': (g) => 1000 * nernst(g.Na_i, g.Na_0, 1, g.T) },
    vast: ['T', 'k_B', 'e'],
    geldig: (g) => g.Na_0 > 1.5 * g.Na_i,
  },
  'H6-ws-13c': {
    juist: (g) => 1000 * nernst(g.K_0, g.K_i, 1, g.T),
    fouten: { 'nernst-binnen-buiten-verwisseld': (g) => 1000 * nernst(g.K_i, g.K_0, 1, g.T) },
    vast: ['T', 'k_B', 'e'],
    geldig: (g) => g.K_i > 1.5 * g.K_0,
  },
  // werkzitting H6 oef 14: N = CV/e
  'H6-ws-14': {
    juist: (g) => (g.C * g.V) / g.e,
    fouten: { 'eenheden-niet-omgezet': (g) => (g.C * g.V * 1000) / g.e },
    vast: ['e'],
  },
  // les H6 elektron tussen platen: v = √(2eEd/m)
  'H6-les-01': {
    juist: (g) => Math.sqrt((2 * g.e * g.E * g.d) / g.m),
    fouten: { 'eenheden-niet-omgezet': (g) => Math.sqrt((2 * g.e * g.E * g.d * 100) / g.m) },
    // de bron rondt 1,03·10⁷ af op 1,0·10⁷ (2,7 %)
    tol: 0.04,
    vast: ['e', 'm'],
  },
  // les H6 kracht op een elektron: F = eE
  'H6-les-02': { juist: (g) => g.e * g.E, vast: ['e', 'G'] },
  // les H6 vierkant ±q: V = (k/r)(q + q − q − q) = 0
  'H6-les-04': { juist: () => 0, nietVarieren: 'geen getallen gegeven' },
  // les H6 driehoek: V = k Σ qᵢ/rᵢ met r₁ = a√3/2, r₂ = r₃ = a/2
  'H6-les-05': {
    juist: (g) => g.k * (g.q_1 / ((g.a * Math.sqrt(3)) / 2) + g.q_2 / (g.a / 2) + g.q_3 / (g.a / 2)),
    fouten: { 'tekenfout-potentiaal': (g) => g.k * (g.q_1 / ((g.a * Math.sqrt(3)) / 2) + g.q_2 / (g.a / 2) + Math.abs(g.q_3) / (g.a / 2)) },
    vast: ['k'],
  },
  // les H6 driftsnelheid: v_D = I/(neA)
  'H6-les-07': {
    juist: (g) => driftsnelheid(g.I, g.n, g.A),
    fouten: { 'eenheden-niet-omgezet': (g) => driftsnelheid(g.I, g.n, g.A * 1e6) },
    vast: ['e'],
  },
  // les H6 serie: V₁ = V·R₁/(R₁ + R₂)
  'H6-les-08': { juist: (g) => (g.V * g.R1_R2) / (g.R1_R2 + 1) },
  // les H6 membraan: c_m = κε₀/d
  'H6-les-09': {
    juist: (g) => plaatcondensator(1, g.d, g.kappa),
    fouten: { 'eenheden-niet-omgezet': (g) => plaatcondensator(1, g.d * 1e9, g.kappa) },
    vast: ['epsilon_0'],
  },
  // les H6 kubuscel: Q = c_m·6z²·V
  'H6-les-10': { juist: (g) => g.c_m * 6 * g.z ** 2 * g.V },
  // les H6 kationen in een cel: Q = c·N_A·z³(in dm³)·e
  'H6-les-11': {
    juist: (g) => g.c * g.N_A * g.z ** 3 * 1000 * g.e,
    fouten: { 'eenheden-niet-omgezet': (g) => g.c * g.N_A * g.z ** 3 * g.e },
    // de bron rondt 1,45·10⁻⁸ af op 1,4·10⁻⁸ (3,1 %)
    tol: 0.04,
    vast: ['N_A', 'e'],
  },
  // les H6 K⁺ bij 25 °C: E = (2,303k_BT/e) log(uit/binnen), in mV
  'H6-les-12': {
    juist: (g) => 1000 * nernst(g.K_0, g.K_i, 1, g.T),
    fouten: { 'nernst-binnen-buiten-verwisseld': (g) => 1000 * nernst(g.K_i, g.K_0, 1, g.T) },
    vast: ['T', 'k_B', 'e'],
    geldig: (g) => g.K_i > 1.5 * g.K_0,
  },
  // les H6 Na⁺ bij 25 °C: E = 59 mV·log(uit/binnen)
  'H6-les-13': {
    juist: (g) => nernstF(g.f, g.Na_0, g.Na_i),
    fouten: { 'nernst-binnen-buiten-verwisseld': (g) => nernstF(g.f, g.Na_i, g.Na_0) },
    vast: ['f'],
    geldig: (g) => g.Na_0 > 1.5 * g.Na_i,
  },
  // les H6 gewogen gemiddelde: V_m = (E_K G_K + E_Na G_Na)/(G_K + G_Na)
  'H6-les-14': {
    juist: (g) => gewogenVm(g.E_K, g.G_K, g.E_Na, g.G_Na),
    fouten: { 'tekenfout-potentiaal': (g) => gewogenVm(Math.abs(g.E_K), g.G_K, g.E_Na, g.G_Na) },
    geldig: (g) => g.G_K > 5 * g.G_Na,
  },
  // Z2 A8a/b: twee even grote krachten onder een hoek: F_tot = 2F cos(hoek/2)
  'H6-z2-A8a': {
    juist: (g) => somTweeKrachten(g.F, g.hoek),
    fouten: { 'vector-als-scalar': (g) => 2 * g.F },
    nietVarieren: 'uitkomst in eenheden van F; de hoek ligt vast door de driehoek',
  },
  'H6-z2-A8b': {
    juist: (g) => somTweeKrachten(g.F, g.hoek),
    fouten: { 'vector-als-scalar': (g) => g.F - g.F },
    nietVarieren: 'uitkomst in eenheden van F; de hoek ligt vast door de driehoek',
  },
  // Z2 A10: +q op 0, +2q op d/3, −q op d: U = Σ kqᵢqⱼ/rᵢⱼ in eenheden kq²/d
  'H6-z2-A10': {
    juist: () => uLadingen([[1, 0], [2, 1 / 3], [-1, 1]]),
    fouten: {
      // de bron gebruikt deze fout-id twee keer (6 en −1): de tweede keer heet de sleutel '<id>#2'
      'ladingpaar-vergeten': () => uLadingen([[1, 0], [2, 1 / 3]]),
      'ladingpaar-vergeten#2': () => uLadingen([[1, 0], [-1, 1]]),
      'tekenfout-potentiaal': () => uLadingen([[1, 0], [2, 1 / 3], [-1, 1]], true),
    },
    nietVarieren: 'geen getallen gegeven',
  },
  // Z2 C11: V = 4kq/r in eenheden kq/r
  'H6-z2-C11': {
    juist: () => 4,
    fouten: { 'veld-scalair-opgeteld#2': () => 0 },
    nietVarieren: 'geen getallen gegeven',
  },
  // Z2 C12: Q vast, U ∝ d
  'H6-z2-C12': {
    juist: (g) => g.d2_d1,
    fouten: { 'constante-Q-of-V-verward': (g) => 1 / g.d2_d1 },
    nietVarieren: 'enige gegeven is de gehele factor 2 uit de vraag',
  },
  // Z2 C14a: E_K = 59 mV·log(uit/binnen)
  'H6-z2-C14a': {
    juist: (g) => nernstF(g.f, g.K_0, g.K_i),
    fouten: { 'nernst-binnen-buiten-verwisseld': (g) => nernstF(g.f, g.K_i, g.K_0) },
    vast: ['f'],
    geldig: (g) => g.K_i > 1.5 * g.K_0,
  },
  // Z2 C14b: V_m = (E_K·r + E_Na)/(r + 1) met r = G_K/G_Na
  'H6-z2-C14b': {
    juist: (g) => gewogenVm(g.E_K, g.G_K_G_Na, g.E_Na, 1),
    fouten: { 'tekenfout-potentiaal': (g) => gewogenVm(Math.abs(g.E_K), g.G_K_G_Na, g.E_Na, 1) },
  },
  // Z2 C15: σ = qnμ met μ = q/(6πηr) ∝ q, dus σ ∝ q²
  'H6-z2-C15': {
    juist: (g) => conductiviteit(g.q_ratio, 1, mobiliteit(g.q_ratio, 1, 1), 0) / conductiviteit(1, 1, mobiliteit(1, 1, 1), 0),
    fouten: { 'mobiliteit-hangt-af-van-veld': (g) => conductiviteit(g.q_ratio, 1, mobiliteit(1, 1, 1), 0) / conductiviteit(1, 1, mobiliteit(1, 1, 1), 0) },
    nietVarieren: 'enige gegeven is de gehele ladingsverhouding 2',
  },
}
