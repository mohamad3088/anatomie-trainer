// Oplossers voor de rekenoefeningen van H1–H3 (zie oplossers.ts voor het type en fysica.test.ts voor de controle).
// Sleutels van g zijn exact de symbolen uit `gegeven` in data/oefeningen.json. Constanten die niet in `gegeven` staan,
// zijn die van de bron (C.g = 9,81 waar de bron 9,81 gebruikt; de H2-werkzittingen geven g = 9,80 zelf mee).
import {
  C,
  cosG,
  energiePaar,
  frequentieRotatie,
  katrolVersnelling,
  kinetisch,
  kinetischRot,
  laplaceCilinder,
  omegaNaBehoud,
  omegaUitToeren,
  potZwaarte,
  rek,
  ROLFACTOR,
  rolSnelheid,
  sinG,
  spanning,
  TRAAGHEID,
  uitzettingVolume,
  valsnelheid,
} from '../fysica'
import type { G, Oplosser } from './oplossers'

// ---------------------------------------------------------------- lokale hulpfuncties
/** Minimale diameter bij afschuiving: σ = F/(πd²/4) → d = √(4F/(πσ)) (samenvatting H3 › Breuksterkte; formularium › Elasticiteit, σ = F/A). */
const dMinAfschuif = (F: number, sigma: number) => Math.sqrt((4 * F) / (Math.PI * sigma))
/** Gemeenschappelijke temperatuur waarbij plug en ring even groot zijn: L₀(1 + αΔT) gelijkstellen (samenvatting H3 › Thermische uitzetting). */
const passendeTemp = (g: G) =>
  g.T_0 + (g.L_plug - g.L_ring) / (g.L_ring * g.alpha_ring - g.L_plug * g.alpha_plug)
/** Staaf aan steunpunt (H2 › evenwicht, Z2 B2): bol op arm x, staafgewicht in het midden op arm L/2 − x. */
const staafMassa = (mBol: number, L: number, x: number) => (mBol * x) / (L / 2 - x)
/** De klassieke fout: de staafmassa half links, half rechts van het steunpunt, elk in het midden van zijn stuk. */
const staafMassaFout = (mBol: number, L: number, x: number) => (4 * mBol * x) / (L - 2 * x)
/** Beugel op een tand (H2 › krachtmoment, Z2 C2): F₁ + F₂ = F_net en F₂d₂ − F₁d₁ = τ → F₂ = (τ + F_net d₁)/(d₁ + d₂). */
const beugelF2 = (Fnet: number, tau: number, d1: number, d2: number) => (tau + Fnet * d1) / (d1 + d2)
/** Zelfde stelsel met beide momenten met hetzelfde teken: F₂d₂ + F₁d₁ = τ. */
const beugelF2Teken = (Fnet: number, tau: number, d1: number, d2: number) => (tau - Fnet * d1) / (d2 - d1)
/** Netto som van de drie krachtmomenten van H2-ws-04 (tekens volgens draaizin). */
const somWiel = (g: G) => Math.abs(g.R_1 * g.F_1 - g.R_1 * g.F_2 - g.R_2 * g.F_3)

const MM = 1000 // m → mm
const CM2 = 1e4 // m² → cm²

export const OPLOSSERS_H13: Record<string, Oplosser> = {
  // ================================================================ H1
  // oefeningen les H1 oef 1: a_x = (F₁cos60° − F₂cos30°)/m
  'H1-les-01': {
    juist: (g) => (g.F_1 * cosG(g['θ_1']) - g.F_2 * cosG(g['θ_2'])) / g.m,
    fouten: {
      'vector-als-scalar': (g) => (g.F_1 + g.F_2) / g.m,
      'sin-cos-verwisseld': (g) => (g.F_1 * sinG(g['θ_1']) - g.F_2 * sinG(g['θ_2'])) / g.m,
    },
    geldig: (g) => Math.abs(g.F_1 * cosG(g['θ_1']) - g.F_2 * cosG(g['θ_2'])) > 0.1 * g.F_1,
  },
  // oef 1b: N = mg + F₁sin60° + F₂sin30°
  'H1-les-02': {
    juist: (g) => g.m * g.g + g.F_1 * sinG(60) + g.F_2 * sinG(30),
    fouten: {
      'normaalkracht-is-mg': (g) => g.m * g.g,
      'sin-cos-verwisseld': (g) => g.m * g.g + g.F_1 * cosG(60) + g.F_2 * cosG(30),
    },
    // sin- en cos-versie verschillen 0,366·|F₁ − F₂|: bij de brongetallen maar ~1 %, dus F₁ en F₂ uit elkaar houden
    geldig: (g) => 0.366 * Math.abs(g.F_1 - g.F_2) > 0.03 * (g.m * g.g + g.F_1 + g.F_2),
  },
  // oef 2a: v = √(2gh)
  'H1-les-03': { juist: (g) => valsnelheid(g.h, g.g) },
  // oef 2b: W_lucht = ½mv_f² − mgh
  'H1-les-04': {
    juist: (g) => kinetisch(g.m, g.v_f) - potZwaarte(g.m, g.h, g.g),
    geldig: (g) => g.v_f < 0.9 * valsnelheid(g.h, g.g),
  },
  // oef 2c: F = |W_lucht|/h
  'H1-les-05': { juist: (g) => Math.abs(g.W_lucht) / g.h },
  // oef 3a: f = ω/2π
  'H1-les-06': {
    juist: (g) => frequentieRotatie(g['ω']),
    fouten: { 'eenheden-niet-omgezet': (g) => g['ω'] },
  },
  // oef 3b: v_max = Aω = (Aω²)/ω
  'H1-les-07': { juist: (g) => g['Aω²'] / g['ω'] },
  // oef 3c: A = (Aω²)/ω²
  'H1-les-08': { juist: (g) => g['Aω²'] / g['ω'] ** 2 },
  // oef 4: |F₂| = kq²/d² · √((6 + 2√2)² + (2√2 − 2)²)
  'H1-les-09': {
    juist: (g) => ((g.k * g.q * g.q) / (g.d * g.d)) * Math.hypot(6 + 2 * Math.SQRT2, 2 * Math.SQRT2 - 2),
    fouten: { 'vector-als-scalar': (g) => ((g.k * g.q * g.q) / (g.d * g.d)) * (2 + 6 + 4) },
  },
  // mkv 3: W₂/W₁ = ((2v)² − v²)/v² = 3
  'H1-les-10': {
    juist: (g) => (kinetisch(1, g['2v']) - kinetisch(1, g.v)) / kinetisch(1, g.v),
    fouten: { 'arbeid-evenredig-met-v': (g) => (g['2v'] - g.v) / g.v },
    vast: ['v', '2v'],
  },
  // mkv 9: U_b/U_a = 3kq²/d ÷ 2kq²/d (in eenheden k/d en e)
  'H1-les-13': {
    juist: () => (3 * energiePaar(1, 1, 1)) / energiePaar(2, 1, 1),
    nietVarieren: 'conceptvraag zonder getallen (d onbekend)',
  },
  // mkv 8: tan φ = 4/2
  'H1-les-14': {
    juist: () => (Math.atan2(4, 2) * 180) / Math.PI,
    fouten: { 'vector-als-scalar': () => 45 },
    nietVarieren: 'conceptvraag zonder getallen (ladingen 2Q en 4Q liggen vast)',
  },
  // mkv 5: W = Fd cos 90° = 0
  'H1-les-17': {
    juist: (g) => cosG(g['θ']),
    nietVarieren: 'conceptvraag: de hoek is altijd 90°',
  },

  // ================================================================ H2
  // les 5.12 (i): v_min = √(gr)
  'H2-les-01': { juist: (g) => Math.sqrt(g.g * g.r) },
  // les 5.12 (ii): T = mg + m(2√(gr))²/r = 5mg
  'H2-les-02': {
    juist: (g) => g.m * g.g + (g.m * 4 * g.g * g.r) / g.r,
    // de bron geeft twee fouten met hetzelfde id (3mg = 4,414 en mg = 1,472): de tweede heet '<id>#2'
    fouten: { 'centripetaal-als-extra-kracht': (g) => (g.m * 4 * g.g * g.r) / g.r - g.m * g.g, 'centripetaal-als-extra-kracht#2': (g) => g.m * g.g },
  },
  // les 5.10 centrifuge: a/g = (2πf/60)²r/g
  'H2-les-03': {
    juist: (g) => (omegaUitToeren(g.f) ** 2 * g.r) / g.g,
    fouten: { 'eenheden-niet-omgezet': (g) => (g.f ** 2 * g.r) / g.g },
  },
  // tandartsboor: α = (ω² − ω₀²)/(2θ), t = ω_max/α
  'H2-les-04': {
    juist: (g) => g['ω_{max}'] / ((g['ω'] ** 2 - g['ω_0'] ** 2) / (2 * g['θ'])),
    geldig: (g) => g['ω'] > 1.2 * g['ω_0'] && g['ω_{max}'] > g['ω'],
  },
  // torsie tand: F₁ = (F_net(D − d) − τ)/D
  'H2-les-05': {
    juist: (g) => (g.F_net * (g.D - g.d) - g['τ_net']) / g.D,
    // stelsel F₂D − F₁d = τ met F₂ = F_net − F₁
    fouten: { 'straal-ipv-afstand-tot-as': (g) => (g.F_net * g.D - g['τ_net']) / (g.D + g.d) },
    tol: 0.07, // bron rondt F₁ = 0,213 N af tot 0,2 N (één beduidend cijfer)
    geldig: (g) => g.D > 1.3 * g.d && (g.F_net * (g.D - g.d) - g['τ_net']) / g.D > 0.03 * g.F_net,
  },
  // katrol en emmer 10.10 (i): α = (mgR₀ − τ_w)/(I + mR₀²)
  'H2-les-06': {
    juist: (g) => (g.m * g.g * g.R_0 - g['τ_w']) / (g.I + g.m * g.R_0 ** 2),
    fouten: { 'katrol-vergeten': (g) => (g.m * g.g * g.R_0 - g['τ_w']) / g.I },
    geldig: (g) => g.m * g.g * g.R_0 > 1.5 * g['τ_w'],
  },
  // 10.10 (ii): v = R₀αt
  'H2-les-07': {
    juist: (g) => g.R_0 * g['α'] * g.t,
    fouten: { 'katrol-vergeten': (g) => C.g * g.t },
    vast: ['α', 'R_0'], // α volgt uit de katrol van deel (i), die in de tekst staat
  },
  // vallende arm (i): α = (mgL/2)/(mL²/3) = 3g/(2L)
  'H2-les-08': {
    juist: (g) => (g.g * g.L) / 2 / TRAAGHEID.staafUiteinde(1, g.L),
    fouten: {
      'half-vergeten-mgh': (g) => (g.g * g.L) / TRAAGHEID.staafUiteinde(1, g.L),
      'verkeerd-traagheidsmoment': (g) => (g.g * g.L) / 2 / TRAAGHEID.staafMidden(1, g.L),
    },
  },
  // vallende arm (ii): a_t = Lα = 3g/2
  'H2-les-09': {
    juist: (g) => (g.L * (g.g * g.L)) / 2 / TRAAGHEID.staafUiteinde(1, g.L),
    fouten: {
      'puntmassa-ipv-star-lichaam': (g) => g.g,
      'straal-ipv-afstand-tot-as': (g) => ((g.L / 2) * (g.g * g.L)) / 2 / TRAAGHEID.staafUiteinde(1, g.L),
    },
  },
  // rotationele botsing (i): L_A = ½M_AR₀²ω₁
  'H2-les-11': {
    juist: (g) => TRAAGHEID.schijf(g.M_A, g.R_0) * g['ω_1'],
    fouten: { 'verkeerd-traagheidsmoment': (g) => TRAAGHEID.ring(g.M_A, g.R_0) * g['ω_1'] },
  },
  // (ii): τ = ΔL/Δt
  'H2-les-12': { juist: (g) => g.L_A / g['Δt'], vast: ['L_A'] },
  // (iii): ω₂ = ω₁M_A/(M_A + M_B)
  'H2-les-13': {
    juist: (g) => omegaNaBehoud(TRAAGHEID.schijf(g.M_A, 1), g['ω_1'], TRAAGHEID.schijf(g.M_A + g.M_B, 1)),
    fouten: { 'kinetische-energie-behouden': (g) => g['ω_1'] * Math.sqrt(g.M_A / (g.M_A + g.M_B)) },
  },
  // balk en kabel 12.5: F_T = (M + m/2)g/sin 30°
  'H2-les-14': {
    juist: (g) => ((g.M + g.m / 2) * g.g) / sinG(g['θ']),
    fouten: {
      'staaf-van-2kg': (g) => ((g.M + g.m) * g.g) / sinG(g['θ']),
      'sin-cos-verwisseld': (g) => ((g.M + g.m / 2) * g.g) / cosG(g['θ']),
    },
  },
  // 12.5: F_Hy = (M + m)g − F_Ty = mg/2
  'H2-les-15': {
    juist: (g) => (g.M + g.m) * g.g - (g.M + g.m / 2) * g.g,
    fouten: { 'staaf-van-2kg': (g) => (g.M + g.m) * g.g - (g.M + g.m) * g.g },
  },
  // 12.5: F_Hx = F_Ty/tan 30°
  'H2-les-16': {
    juist: (g) => ((g.M + g.m / 2) * g.g) / Math.tan((g['θ'] * Math.PI) / 180),
    fouten: { 'sin-cos-verwisseld': (g) => (g.M + g.m / 2) * g.g * Math.tan((g['θ'] * Math.PI) / 180) },
  },
  // biceps (a): F_M = (M_arm x_CG + m_bal x_bal)g/x_biceps
  'H2-les-17': {
    juist: (g) => ((g.M_arm * g.x_CG + g.m_bal * g.x_bal) * g.g) / g.x_biceps,
    fouten: {
      'massa-ipv-momenten': (g) => (g.M_arm + g.m_bal) * g.g,
      'staaf-van-2kg': (g) => (g.m_bal * g.x_bal * g.g) / g.x_biceps,
    },
    geldig: (g) => g.x_biceps < g.x_CG && g.x_CG < g.x_bal,
  },
  // biceps (b): cos 45° aan beide kanten valt weg (g = 9,81 zoals in deel a)
  'H2-les-18': {
    juist: (g) => ((g.M_arm * g.x_CG + g.m_bal * g.x_bal) * C.g * cosG(g['θ'])) / (g.x_biceps * cosG(g['θ'])),
    fouten: { 'sin-cos-verwisseld': (g) => ((g.M_arm * g.x_CG + g.m_bal * g.x_bal) * C.g * cosG(g['θ'])) / g.x_biceps },
    geldig: (g) => g.x_biceps < g.x_CG && g.x_CG < g.x_bal,
  },
  // ruggengraat: F_M = (x_H w_H + x_A w_A + x_T w_T) sin 60°/(x_A sin 12°)
  'H2-les-19': {
    juist: (g) => ((g.x_H * g.w_H + g.x_A * g.w_A + g.x_T * g.w_T) * sinG(60)) / (g.x_A * sinG(12)),
    fouten: { 'sin-cos-verwisseld': (g) => ((g.x_H * g.w_H + g.x_A * g.w_A + g.x_T * g.w_T) * sinG(60)) / (g.x_A * cosG(12)) },
    geldig: (g) => g.x_T < g.x_A && g.x_A < g.x_H,
  },
  // ruggengraat: F_V = √((F_M cos 18°)² + (F_M sin 18° + 0,65w)²)
  'H2-les-20': {
    juist: (g) => Math.hypot(g.F_M * cosG(18), g.F_M * sinG(18) + g.w_tot),
    fouten: { 'vector-als-scalar': (g) => g.F_M + g.w_tot },
  },
  // mkv 4: I_hol/I_vol = (2/3)/(2/5)
  'H2-les-24': {
    juist: () => TRAAGHEID.holleBol(1, 1) / TRAAGHEID.volleBol(1, 1),
    fouten: { 'verkeerd-traagheidsmoment': () => 1 },
    nietVarieren: 'conceptvraag zonder getallen (zelfde m en R)',
  },
  // mkv 9 / Z2 B2: m_staaf = m_bol d/(L/2 − d)
  'H2-les-29': {
    juist: (g) => staafMassa(g.m_bol, g.L, g.d),
    // foutFormule van de bron (¼ en ¾ van de staaf) geeft letterlijk ook 1 kg; de 2 kg van de bron volgt uit
    // de staafmassa in twee gelijke helften links en rechts, zoals de Z2 B2-versie van dezelfde fout
    fouten: { 'staaf-van-2kg': (g) => staafMassaFout(g.m_bol, g.L, g.d) },
    geldig: (g) => g.d < 0.4 * g.L,
  },
  // mkv 10 mobiel: M_tot = m(1 + b₁/a₁)(1 + a₂/b₂)
  'H2-les-30': {
    juist: (g) => g.m * (1 + g.b1 / g.a1) * (1 + g.a2 / g.b2),
    fouten: { 'massa-ipv-momenten': (g) => 4 * g.m },
    geldig: (g) => Math.abs((1 + g.b1 / g.a1) * (1 + g.a2 / g.b2) - 4) > 0.4,
  },
  // ws 5.34: v = √(μ_s r g)
  'H2-ws-01': { juist: (g) => Math.sqrt(g['\\mu_s'] * g.r * g.g) },
  // ws 5.55: v = √((F_T − mg)r/m)
  'H2-ws-02': {
    juist: (g) => Math.sqrt(((g['F_{T,max}'] - g.m * g.g) * g.r) / g.m),
    fouten: { 'centripetaal-als-extra-kracht': (g) => Math.sqrt(((g['F_{T,max}'] + g.m * g.g) * g.r) / g.m) },
    geldig: (g) => g['F_{T,max}'] > 1.3 * g.m * g.g,
  },
  // ws 10.12 (a): α = (ω − ω₀)/t met ω = n·2π/60
  'H2-ws-03a': {
    juist: (g) => (omegaUitToeren(g.n) - omegaUitToeren(g.n_0)) / g.t,
    fouten: { 'eenheden-niet-omgezet': (g) => (g.n - g.n_0) / g.t },
    geldig: (g) => g.n > 1.2 * g.n_0,
  },
  // ws 10.12 (b): a_R = (ω₀ + αt)²·d/2
  'H2-ws-03b': {
    juist: (g) => (g['\\omega_0'] + g['\\alpha'] * g.t) ** 2 * (g.d / 2),
    fouten: {
      'diameter-ipv-straal': (g) => (g['\\omega_0'] + g['\\alpha'] * g.t) ** 2 * g.d,
      'acp-vergeten-bij-alfa-nul': (g) => g['\\alpha'] * (g.d / 2),
    },
  },
  // ws 10.12 (c): a_tan = α·d/2
  'H2-ws-03c': {
    juist: (g) => g['\\alpha'] * (g.d / 2),
    fouten: {
      'diameter-ipv-straal': (g) => g['\\alpha'] * g.d,
      // ω₀ = 130 omw/min uit deel (a); staat niet in de gegevens van dit deel
      'acp-vergeten-bij-alfa-nul': (g) => (omegaUitToeren(130) + g['\\alpha'] * g.t) ** 2 * (g.d / 2),
    },
  },
  // ws 10.25: τ_net = |ΣRF| − τ_fr
  'H2-ws-04': {
    juist: (g) => somWiel(g) - g['\\tau_{fr}'],
    fouten: {
      'tekenconventie-rotatie': (g) => somWiel(g) + g['\\tau_{fr}'],
      'straal-ipv-afstand-tot-as': (g) => (g.F_1 + g.F_2 + g.F_3) * g.R_1 - g['\\tau_{fr}'],
    },
    geldig: (g) => g.R_2 < g.R_1 && somWiel(g) > 2 * g['\\tau_{fr}'],
  },
  // ws 10.35: τ = (ML²/3)(2πf/Δt)
  'H2-ws-06': {
    juist: (g) => (TRAAGHEID.staafUiteinde(g.M, g.L) * 2 * Math.PI * g.f) / g['\\Delta t'],
    fouten: {
      'verkeerd-traagheidsmoment': (g) => (TRAAGHEID.staafMidden(g.M, g.L) * 2 * Math.PI * g.f) / g['\\Delta t'],
      'eenheden-niet-omgezet': (g) => (TRAAGHEID.staafUiteinde(g.M, g.L) * g.f) / g['\\Delta t'],
    },
  },
  // ws 10.67: v = √(2(m_B − m_A)gh/(m_A + m_B + M/2))
  // let op: de twee fouten liggen ook bij de brongetallen maar ~1 % van de juiste waarde (lichte katrol)
  'H2-ws-08': {
    juist: (g) => Math.sqrt((2 * (g.m_B - g.m_A) * g.g * g.h) / (g.m_A + g.m_B + g.M / 2)),
    fouten: {
      'katrol-vergeten': (g) => Math.sqrt((2 * (g.m_B - g.m_A) * g.g * g.h) / (g.m_A + g.m_B)),
      'verkeerd-traagheidsmoment': (g) => Math.sqrt((2 * (g.m_B - g.m_A) * g.g * g.h) / (g.m_A + g.m_B + g.M)),
    },
    geldig: (g) => g.m_B > 1.05 * g.m_A,
  },
  // ws 10.73 (a): v = √(2gℓ sin θ/(1 + 2/5))
  'H2-ws-09a': {
    juist: (g) => rolSnelheid(g['\\ell'] * sinG(g['\\theta']), ROLFACTOR.volleBol, g.g),
    fouten: {
      'rotatie-energie-vergeten': (g) => rolSnelheid(g['\\ell'] * sinG(g['\\theta']), ROLFACTOR.blok, g.g),
      'verkeerd-traagheidsmoment': (g) => rolSnelheid(g['\\ell'] * sinG(g['\\theta']), ROLFACTOR.holleBol, g.g),
      'sin-cos-verwisseld': (g) => rolSnelheid(g['\\ell'] * cosG(g['\\theta']), ROLFACTOR.volleBol, g.g),
    },
  },
  // ws 10.73 (a): ω = v/r₀
  'H2-ws-09b': {
    juist: (g) => g.v / g.r_0,
    fouten: { 'diameter-ipv-straal': (g) => g.v / (2 * g.r_0) },
    vast: ['v'], // v volgt uit de helling van deel (a) en hangt niet af van r₀
  },
  // ws 10.73 (b): K_MM/K_rot = 1/(2/5)
  'H2-ws-09c': {
    juist: () => 1 / ROLFACTOR.volleBol,
    // de bron geeft twee fouten met hetzelfde id (holle bol 1,5 en volle cilinder 2): de tweede heet '<id>#2'
    fouten: { 'verkeerd-traagheidsmoment': () => 1 / ROLFACTOR.holleBol, 'verkeerd-traagheidsmoment#2': () => 1 / ROLFACTOR.volleCilinder },
    nietVarieren: 'symbolische vraag (m, r, v vallen weg)',
  },
  // ws 11.5: ω₂ = ω₁ I₁/I₂ met ω₁ = N/t
  'H2-ws-10': {
    juist: (g) => omegaNaBehoud(1, g.N / g.t, g['I_2/I_1']),
    fouten: { 'kinetische-energie-behouden': (g) => (g.N / g.t) * Math.sqrt(1 / g['I_2/I_1']) },
  },
  // ws 11.7 (a): L = (2/5)MR²·2π/T
  'H2-ws-11a': {
    juist: (g) => TRAAGHEID.volleBol(g.M, g.R) * ((2 * Math.PI) / g.T),
    fouten: {
      'verkeerd-traagheidsmoment': (g) => TRAAGHEID.ring(g.M, g.R) * ((2 * Math.PI) / g.T),
      'eenheden-niet-omgezet': (g) => TRAAGHEID.volleBol(g.M, g.R) / g.T,
    },
    nietVarieren: 'gegevens van de aarde (massa, straal, één dag)',
  },
  // ws 11.7 (b): L = Md²·2π/T
  'H2-ws-11b': {
    juist: (g) => TRAAGHEID.puntmassa(g.M, g.d) * ((2 * Math.PI) / g.T),
    fouten: { 'eenheden-niet-omgezet': (g) => TRAAGHEID.puntmassa(g.M, g.d / 1000) * ((2 * Math.PI) / g.T) },
    nietVarieren: 'gegevens van de aarde (massa, baanstraal, één jaar)',
  },
  // ws 11.11 (a): ω_f = I_p ω_i/(I_p + mR²)
  'H2-ws-12a': {
    juist: (g) => omegaNaBehoud(g.I_p, g['\\omega_i'], g.I_p + TRAAGHEID.puntmassa(g.m, g.R)),
    fouten: {
      'verkeerd-traagheidsmoment': (g) => omegaNaBehoud(g.I_p, g['\\omega_i'], g.I_p + TRAAGHEID.schijf(g.m, g.R)),
      'kinetische-energie-behouden': (g) => g['\\omega_i'] * Math.sqrt(g.I_p / (g.I_p + g.m * g.R ** 2)),
    },
  },
  // ws 11.11 (b): K_i = ½I_pω_i²
  'H2-ws-12b': {
    juist: (g) => kinetischRot(g.I_p, g['\\omega_i']),
    fouten: { 'straal-ipv-afstand-tot-as': (g) => kinetischRot(g.I_p + g.m * g.R ** 2, g['\\omega_i']) },
  },
  // ws 11.11 (b): K_f = ½(I_p + mR²)ω_f²
  'H2-ws-12c': {
    juist: (g) => kinetischRot(g.I_p + g.m * g.R ** 2, g['\\omega_f']),
    // K_i = ½I_pω_i² met ω_i teruggerekend uit behoud van L
    fouten: {
      'kinetische-energie-behouden': (g) => kinetischRot(g.I_p, omegaNaBehoud(g.I_p + g.m * g.R ** 2, g['\\omega_f'], g.I_p)),
    },
  },
  // ws 12.2: F_M = (mD + ML)g/d
  'H2-ws-13': {
    juist: (g) => ((g.m * g.D + g.M * g.L) * g.g) / g.d,
    fouten: { 'massa-ipv-momenten': (g) => (g.m + g.M) * g.g },
    geldig: (g) => g.d < g.D && g.D < g.L,
  },
  // ws 12.20 (a): F_T = (½m₁g l₁ + m₂g l₁)/(l₂ sin θ)
  'H2-ws-14a': {
    juist: (g) => (0.5 * g.m_1g * g.l_1 + g.m_2g * g.l_1) / (g.l_2 * sinG(g['\\theta'])),
    fouten: {
      'sin-cos-verwisseld': (g) => (0.5 * g.m_1g * g.l_1 + g.m_2g * g.l_1) / (g.l_2 * cosG(g['\\theta'])),
      'staaf-van-2kg': (g) => (g.m_1g * g.l_1 + g.m_2g * g.l_1) / (g.l_2 * sinG(g['\\theta'])),
    },
    geldig: (g) => g.l_2 < g.l_1,
  },
  // ws 12.20: F_Hx = F_T cos θ
  'H2-ws-14b': {
    juist: (g) => g.F_T * cosG(g['\\theta']),
    fouten: {
      'sin-cos-verwisseld': (g) => g.F_T * sinG(g['\\theta']),
      'scharnierkracht-vergeten': () => 0,
    },
    nietVarieren: 'F_T is uit de andere gegevens afgeleid (deel a); apart variëren maakt de situatie inconsistent',
  },
  // ws 12.20: F_Hy = m₁g + m₂g − F_T sin θ
  'H2-ws-14c': {
    juist: (g) => g.m_1g + g.m_2g - g.F_T * sinG(g['\\theta']),
    fouten: { 'sin-cos-verwisseld': (g) => g.m_1g + g.m_2g - g.F_T * cosG(g['\\theta']) },
    tol: 0.05, // klein verschil van grote getallen (370 − 368,35): de afronding van F_T weegt zwaar
    nietVarieren: 'F_Hy is een klein verschil van grote getallen en F_T hangt vast aan de andere gegevens',
  },
  // ws 12.19 (a): F_A = F_N·D/d = 2mg
  'H2-ws-15a': {
    juist: (g) => g.m * g.g * g['D/d'],
    fouten: { 'massa-ipv-momenten': (g) => g.m * g.g },
    vast: ['D/d'], // staat als "D = 2d" in de tekst
  },
  // ws 12.19 (b): F_B = F_N + F_A = mg + 2mg
  'H2-ws-15b': { juist: (g) => g.m * g.g + 2 * g.m * g.g },
  // Z2 A1: a = mg/(m + M/2)
  'H2-z2-A1': {
    juist: (g) => katrolVersnelling(g.m, g.M, g.g),
    fouten: {
      'katrol-vergeten': (g) => g.g,
      'verkeerd-traagheidsmoment': (g) => katrolVersnelling(g.m, g.M, g.g, 1),
    },
  },
  // Z2 A2: K'/K = I/I'
  'H2-z2-A2': {
    juist: (g) => 1 / g["I'/I"],
    fouten: { 'kinetische-energie-behouden': () => 1 },
    nietVarieren: 'de verhouding I′ = 2I/3 staat in de tekst',
  },
  // Z2 A9: h_hol/h_vol = (1 + 2/3)/(1 + 2/5)
  'H2-z2-A9': {
    juist: () => (1 + ROLFACTOR.holleBol) / (1 + ROLFACTOR.volleBol),
    fouten: {
      'holle-bal-minder-hoog': () => (1 + ROLFACTOR.volleBol) / (1 + ROLFACTOR.holleBol),
      'rotatie-energie-vergeten': () => 1,
    },
    nietVarieren: 'symbolische vraag (m, r, v vallen weg)',
  },
  // Z2 A17: a = ω²R met ω = n·2π/60
  'H2-z2-A17': {
    juist: (g) => omegaUitToeren(g.n) ** 2 * g.R,
    fouten: {
      'acp-vergeten-bij-alfa-nul': () => 0,
      'eenheden-niet-omgezet': (g) => g.n ** 2 * g.R,
    },
  },
  // Z2 B2: M = m_b x/(L/2 − x)
  'H2-z2-B2': {
    juist: (g) => staafMassa(g.m_b, g.L, g.x),
    fouten: { 'staaf-van-2kg': (g) => staafMassaFout(g.m_b, g.L, g.x) },
    geldig: (g) => g.x < 0.4 * g.L,
  },
  // Z2 C1: a = ω²r met ω = n·2π/60
  'H2-z2-C1': {
    juist: (g) => omegaUitToeren(g.n) ** 2 * g.r,
    fouten: {
      'eenheden-niet-omgezet': (g) => g.n ** 2 * g.r,
      'acp-vergeten-bij-alfa-nul': () => 0,
    },
  },
  // Z2 C2: F₂ = (τ + F_net d₁)/(d₁ + d₂)
  'H2-z2-C2a': {
    juist: (g) => beugelF2(g['F_{net}'], g['\\tau'], g.d_1, g.d_2),
    fouten: {
      'tekenconventie-rotatie': (g) => beugelF2Teken(g['F_{net}'], g['\\tau'], g.d_1, g.d_2),
      'eenheden-niet-omgezet': (g) => beugelF2(g['F_{net}'], g['\\tau'], g.d_1 * MM, g.d_2 * MM),
    },
    geldig: (g) => g.d_2 > 1.2 * g.d_1 && g['F_{net}'] * g.d_2 > 1.3 * g['\\tau'],
  },
  // Z2 C2: F₁ = F_net − F₂
  'H2-z2-C2b': {
    juist: (g) => g['F_{net}'] - beugelF2(g['F_{net}'], g['\\tau'], g.d_1, g.d_2),
    fouten: {
      'tekenconventie-rotatie': (g) => g['F_{net}'] - beugelF2Teken(g['F_{net}'], g['\\tau'], g.d_1, g.d_2),
      'eenheden-niet-omgezet': (g) => g['F_{net}'] - beugelF2(g['F_{net}'], g['\\tau'], g.d_1 * MM, g.d_2 * MM),
    },
    geldig: (g) => g.d_2 > 1.2 * g.d_1 && g['F_{net}'] * g.d_2 > 1.3 * g['\\tau'],
  },

  // ================================================================ H3
  // pan met water: ΔV = (β_w − β_Al)V₀ΔT, V₀ = πd²h/4
  'H3-les-01': {
    juist: (g) =>
      uitzettingVolume(g.beta_w, (Math.PI * g.d ** 2 * g.h) / 4, g.T_f - g.T_i) -
      uitzettingVolume(g.beta_Al, (Math.PI * g.d ** 2 * g.h) / 4, g.T_f - g.T_i),
    fouten: {
      'uitzetting-vat-vergeten': (g) => uitzettingVolume(g.beta_w, (Math.PI * g.d ** 2 * g.h) / 4, g.T_f - g.T_i),
      'diameter-ipv-straal': (g) => uitzettingVolume(g.beta_w - g.beta_Al, Math.PI * g.d ** 2 * g.h, g.T_f - g.T_i),
    },
    vast: ['beta_w', 'beta_Al'], // materiaalconstanten
    geldig: (g) => g.T_f > g.T_i + 20,
  },
  // bot: σ = F/A
  'H3-les-02': {
    juist: (g) => spanning(g.F, g.A),
    fouten: { 'eenheden-niet-omgezet': (g) => spanning(g.F, g.A * CM2) },
    vast: ['sigma_druk'], // materiaalconstante
  },
  // bot: ΔL = FL₀/(EA)
  'H3-les-03': {
    juist: (g) => rek(g.F, g.A, g.L_0, g.E),
    fouten: { 'eenheden-niet-omgezet': (g) => rek(g.F, g.A, g.L_0 * 100, g.E) },
    tol: 0.04, // bron rondt 1,34 mm af tot 1,3 mm
    vast: ['E'],
  },
  // schroef: d = √(4F/(πσ_afschuif))
  'H3-les-04': {
    juist: (g) => dMinAfschuif(g.F, g.sigma_afschuif),
    fouten: {
      'modulus-ipv-breuksterkte': (g) => dMinAfschuif(g.F, g.G_staal),
      // de bron geeft twee fouten met hetzelfde id (treksterkte staal 4,5 mm en afschuifsterkte Al 7,1 mm): de tweede heet '<id>#2'
      'verkeerde-breuksterkte': (g) => dMinAfschuif(g.F, g.sigma_trek),
      'verkeerde-breuksterkte#2': (g) => dMinAfschuif(g.F, g.sigma_Al),
      'diameter-ipv-straal': (g) => Math.sqrt(g.F / (Math.PI * g.sigma_afschuif)),
    },
    vast: ['sigma_afschuif', 'E_staal', 'G_staal', 'sigma_trek', 'sigma_Al'], // materiaalconstanten
  },
  // eiwit: ΔL = 4FL₀/(πd²E)
  'H3-les-08': {
    juist: (g) => rek(g.F, (Math.PI * g.d ** 2) / 4, g.L_0, g.E),
    fouten: { 'diameter-ipv-straal': (g) => rek(g.F, Math.PI * g.d ** 2, g.L_0, g.E) },
  },
  // aorta/capillair: (R_aΔp_a)/(R_cΔp_c)
  'H3-les-10': {
    juist: (g) => laplaceCilinder(g.R_a, g.Dp_a) / laplaceCilinder(g.R_c, g.Dp_c),
    fouten: { 'drukverhouding-ipv-laplace': (g) => g.Dp_a / g.Dp_c },
  },
  // haarvat: T/b = RΔp
  'H3-les-11': {
    juist: (g) => laplaceCilinder(g.R, g.Dp),
    // de aorta (13 kPa) uit de vergelijking in de tekst staat niet in de gegevens
    fouten: { 'drukverhouding-ipv-laplace': (g) => 13000 / g.Dp },
  },
  // glazuur: E = σ/ε
  'H3-les-12': { juist: (g) => g.sigma_PL / g.epsilon },
  // ws 1: T = T_begin + (ΔL/L₀)/α
  'H3-ws-01': {
    juist: (g) => g.T_begin + g.rel / g.alpha,
    fouten: { 'eenheden-niet-omgezet': (g) => g.T_begin + (g.rel * 100) / g.alpha },
    vast: ['rel', 'alpha'], // percentage en materiaalconstante
  },
  // ws 2: β_vat = β_w − V_verlies/(V₀ΔT)
  'H3-ws-02': {
    juist: (g) => g.beta_w - g.m_verlies / g.rho / (g.V_0 * g.DT),
    fouten: { 'uitzetting-vat-vergeten': (g) => g.m_verlies / g.rho / (g.V_0 * g.DT) },
    vast: ['rho', 'beta_w'],
    geldig: (g) => {
      const x = g.m_verlies / g.rho / (g.V_0 * g.DT)
      return x < 0.8 * g.beta_w && Math.abs(g.beta_w - 2 * x) > 0.05 * g.beta_w
    },
  },
  // ws 3a/3b: plug en ring even groot
  'H3-ws-03': { juist: passendeTemp, vast: ['L_plug', 'L_ring', 'alpha_plug', 'alpha_ring'] },
  'H3-ws-04': { juist: passendeTemp, vast: ['L_plug', 'L_ring', 'alpha_plug', 'alpha_ring'] },
  // ws 4a: σ = mg/A
  'H3-ws-05': { juist: (g) => spanning(g.m * g.g, g.A) },
  // ws 4b: ε = σ/E
  'H3-ws-06': {
    juist: (g) => g.sigma / g.E,
    // druksterkte marmer 80·10⁶ N/m² (werkzitting) staat niet in de gegevens
    fouten: { 'modulus-ipv-breuksterkte': (g) => g.sigma / 80e6 },
    vast: ['E'],
  },
  // ws 5: d = √(4nF/(πσ))
  'H3-ws-07': {
    juist: (g) => dMinAfschuif(g.n * g.F, g.sigma_afschuif),
    fouten: {
      'diameter-ipv-straal': (g) => Math.sqrt((g.n * g.F) / (Math.PI * g.sigma_afschuif)),
      // G_ijzer = 40·10⁹ N/m² (werkzitting) staat niet in de gegevens
      'modulus-ipv-breuksterkte': (g) => dMinAfschuif(g.n * g.F, 40e9),
    },
    vast: ['n', 'sigma_afschuif'],
  },
  // ws 6: E = FL₀/(AΔL)
  'H3-ws-08': {
    juist: (g) => (g.F * g.L_0) / (g.A * g.DL),
    fouten: { 'eenheden-niet-omgezet': (g) => (g.F * g.L_0) / (g.A * CM2 * g.DL) },
  },
  'H3-ws-09': {
    juist: (g) => (g.F * g.L_0) / (g.A * g.DL),
    fouten: { 'eenheden-niet-omgezet': (g) => (g.F * g.L_0) / (g.A * CM2 * g.DL) },
  },
  // ws 7a: ΔP = −K ΔV/V₀
  'H3-ws-10': {
    juist: (g) => -g.K * g.rel,
    fouten: { 'eenheden-niet-omgezet': (g) => -g.K * g.rel * 100 },
    vast: ['K', 'rel'],
  },
  // ws 7b: h = ΔP/(ΔP per meter)
  'H3-ws-11': { juist: (g) => g.DP / g.grad, vast: ['grad'] },
  // ws 8: T/(bd) = RΔp/d
  'H3-ws-12': {
    juist: (g) => laplaceCilinder(g.R, g.Dp) / g.d,
    fouten: {
      'spanning-ipv-spankracht-per-lengte': (g) => laplaceCilinder(g.R, g.Dp),
      'eenheden-niet-omgezet': (g) => laplaceCilinder(g.R, g.Dp / 133) / g.d, // 1 mmHg = 133 Pa (tekst)
    },
  },
  // Z2 C4: ΔL ∝ α
  'H3-z2-C4': {
    juist: (g) => g.alpha_comp / g.alpha_porselein,
    nietVarieren: 'materiaalconstanten',
  },
}
