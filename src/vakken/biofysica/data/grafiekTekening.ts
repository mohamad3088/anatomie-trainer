// Tekening per grafiekvraag (data/grafieken.json), getekend uit de `beschrijving` van dat item.
// Assen staan zoals de beschrijving ze noemt (welke grootheid op welke as is vaak net de valkuil).
// Krommen worden hier berekend met kleine hulpjes; de antwoordtekst staat nooit in de tekening.
import type { Lijn, Plot } from '../types'

type Pt = [number, number]

/** f bemonsterd op n + 1 punten van a tot b */
const kromme = (f: (x: number) => number, a: number, b: number, n = 48): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / n
    return [x, f(x)] as Pt
  })
/** rechte tussen twee punten */
const recht = (x1: number, y1: number, x2: number, y2: number): Pt[] => [
  [x1, y1],
  [x2, y2],
]
/** stuksgewijs lineair door de gegeven steunpunten, verfijnd met een gladde (cosinus-)overgang per stuk */
const glad = (steun: Pt[], perStuk = 10): Pt[] => {
  const uit: Pt[] = [steun[0]]
  for (let i = 1; i < steun.length; i++) {
    const [x0, y0] = steun[i - 1]
    const [x1, y1] = steun[i]
    for (let k = 1; k <= perStuk; k++) {
      const u = k / perStuk
      uit.push([x0 + (x1 - x0) * u, y0 + ((y1 - y0) * (1 - Math.cos(Math.PI * u))) / 2])
    }
  }
  return uit
}
/** verzadigende curve V = V∞(1 − e^(−P/p0)) met helling s bij P = Pref */
const verzadigend = (s: number, p0: number, Pref: number) => (P: number) => s * Math.exp(Pref / p0) * p0 * (1 - Math.exp(-P / p0))
/** S-vormige tak tussen (x0, 0) en (x1, top): genormaliseerde tanh met middelpunt m en steilheid c */
const sTak = (x0: number, x1: number, top: number, m: number, c: number) => {
  const t0 = Math.tanh(c * (x0 - m))
  const t1 = Math.tanh(c * (x1 - m))
  return (x: number) => (top * (Math.tanh(c * (x - m)) - t0)) / (t1 - t0)
}
const plot = (x: Plot['x'], y: Plot['y'], lijnen: Lijn[], extra: Partial<Plot> = {}): Plot => ({ soort: 'plot', x, y, lijnen, ...extra })

// ---------------------------------------------------------------- gedeelde figuren
const veerCos = kromme((t) => 5 * Math.cos(Math.PI * t), 0, 4, 64)
const xtVeer = (punten?: Plot['punten']) =>
  plot({ label: 't (s)', min: 0, max: 4, ticks: [0, 1, 2, 3, 4] }, { label: 'x (cm)', min: -5, max: 5, ticks: [-5, 0, 5] }, [{ punten: veerCos }], punten ? { punten } : {})

const boorOmega = plot(
  { label: 't (s)', min: 0, max: 3.5, ticks: [0, 1, 2, 3, 3.37] },
  { label: 'ω (rad/s)', min: 0, max: 8e4, ticks: [0, 2e4, 4e4, 6e4, 7.85e4] },
  [{ punten: recht(0, 0, 3.37, 7.85e4) }],
)

// glazuur: lineair tot 235 MPa bij ≈ 0,007, breekt bij 262 MPa rond 0,01; dentine: lineair tot 176 MPa, breekt bij 234 MPa rond 0,028
const glazuurDentine = plot(
  { label: 'vervorming', min: 0, max: 0.03, ticks: [0, 0.01, 0.02, 0.03] },
  { label: 'drukspanning (MPa)', min: 0, max: 300, ticks: [0, 100, 176, 235, 262] },
  [
    { label: 'glazuur', punten: [[0, 0], [0.007, 235], [0.0085, 252], [0.01, 262]] },
    { label: 'dentine', punten: [[0, 0], [0.014, 176], [0.02, 210], [0.025, 226], [0.028, 234]] },
  ],
)

const apSteun: Pt[] = [
  [0, -70],
  [0.5, -70],
  [1, 35],
  [2.5, -80],
  [4, -70],
  [5, -70],
]
const ap = (extra: Lijn[] = []) =>
  plot({ label: 't (ms)', min: 0, max: 5, ticks: [0, 1, 2, 3, 4, 5] }, { label: 'V_m (mV)', min: -100, max: 70, ticks: [-80, -70, 0, 35] }, [{ punten: glad(apSteun) }, ...extra])

const vierV = (as: string) =>
  plot({ label: as, min: 0, max: 1 }, { label: 'V', min: 0, max: 2.2 }, [
    { label: 'a', punten: recht(0, 2, 1, 0.2) },
    { label: 'b', punten: recht(0, 0.2, 1, 2) },
    { label: 'c', punten: recht(0, 1, 1, 1) },
    { label: 'd', punten: kromme((x) => 0.1 / x, 0.05, 1) },
  ])

// 40-foonkromme: steunpunten (log₁₀ f, dB) volgens de beschrijving (40 dB bij 1 kHz, iets lager rond 3 kHz, sterk stijgend naar lage f)
const foon40: Pt[] = [
  [Math.log10(20), 99],
  [Math.log10(50), 78],
  [Math.log10(100), 62],
  [Math.log10(300), 47],
  [3, 40],
  [Math.log10(3000), 35],
  [4, 50],
  [Math.log10(20000), 70],
]

export const GRAFIEK_TEKENING: Record<string, Plot> = {
  // ================================================================ H1
  'H1-gr-01': xtVeer(),
  'H1-gr-02': xtVeer([
    { x: 0, y: 5, label: 'P' },
    { x: 0.5, y: 0, label: 'Q' },
  ]),
  'H1-gr-03': plot(
    { label: 't (s)', min: 0, max: 6, ticks: [0, 1, 2, 3, 4, 5, 6] },
    { label: 'a (m/s²)', min: -0.35, max: 0.35, ticks: [-0.302, 0, 0.302] },
    [{ punten: kromme((t) => -0.302 * Math.cos(2.41 * t), 0, 6, 80) }],
  ),
  // A = 1 en k = 2, zodat kA²/2 = 1
  'H1-gr-04': plot({ label: 'uitwijking x', min: -1, max: 1, ticks: [-1, 0, 1] }, { label: 'energie', min: 0, max: 1.2, ticks: [0, 1] }, [
    { label: 'U', punten: kromme((x) => x * x, -1, 1) },
    { label: 'K', punten: kromme((x) => 1 - x * x, -1, 1) },
    { label: 'K + U', punten: recht(-1, 1, 1, 1), stippel: true },
  ]),

  // ================================================================ H2
  'H2-gr-01': boorOmega,
  'H2-gr-02': boorOmega,
  'H2-gr-03': plot({ label: 'voorwerp', min: 0, max: 4 }, { label: 'I/(mr²)', min: 0, max: 1.1, ticks: [0, 0.4, 0.5, 1] }, [], {
    staven: [
      { label: 'glijdende doos', waarde: 0 },
      { label: 'volle bol', waarde: 0.4 },
      { label: 'massieve cilinder', waarde: 0.5 },
      { label: 'hoepel', waarde: 1 },
    ],
  }),
  'H2-gr-04': plot({ label: 'r', min: 0, max: 1 }, { label: 'a_cp', min: 0, max: 1 }, [{ punten: recht(0, 0, 1, 0.9) }]),

  // ================================================================ H3
  'H3-gr-01': plot({ label: 'ΔL', min: 0, max: 3.2 }, { label: 'F', min: 0, max: 1.6 }, [{ punten: [[0, 0], [1, 1], [1.15, 1.12], [1.3, 1.2], [2, 1.32], [2.6, 1.38], [3, 1.4]] }], {
    punten: [
      { x: 1, y: 1, label: '1' },
      { x: 1.3, y: 1.2, label: '2' },
      { x: 3, y: 1.4, label: '3' },
    ],
  }),
  'H3-gr-02': glazuurDentine,
  'H3-gr-03': glazuurDentine,
  'H3-gr-04': glazuurDentine,
  // afvlakkende curves; hellingen bij P = 10 mmHg: A 10 > B 6 (steil) ≫ C 1,5 > D 0,6 mL/mmHg
  'H3-gr-05': plot({ label: 'P (mmHg)', min: 0, max: 20, ticks: [0, 10, 20] }, { label: 'V (mL)', min: 0, max: 200 }, [
    { label: 'A', punten: kromme(verzadigend(10, 30, 10), 0, 20) },
    { label: 'B', punten: kromme(verzadigend(6, 30, 10), 0, 20) },
    { label: 'C', punten: kromme(verzadigend(1.5, 30, 10), 0, 20) },
    { label: 'D', punten: kromme(verzadigend(0.6, 30, 10), 0, 20) },
  ]),
  'H3-gr-06': plot({ label: 'V (mL)', min: 0, max: 300, ticks: [0, 100, 200, 300] }, { label: 'P (mmHg)', min: 0, max: 60 }, [
    { label: 'A', punten: recht(0, 0, 300, 6) },
    { label: 'B', punten: recht(0, 0, 300, 15) },
    { label: 'C', punten: recht(0, 0, 300, 30) },
    { label: 'D', punten: recht(0, 0, 300, 60) },
  ]),
  'H3-gr-07': plot({ label: 'transmurale druk P (mmHg)', min: 0, max: 100 }, { label: 'V (mL)', min: 0, max: 110 }, [
    { punten: kromme((P) => 100 * (1 - Math.exp(-P / 15)), 0, 100) },
  ]),
  'H3-gr-08': plot(
    { label: 'temperatuur (°C)', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10] },
    { label: 'dichtheid ρ (kg/m³)', min: 999.6, max: 1000.05, ticks: [999.7, 999.8, 999.9, 1000] },
    [{ punten: kromme((T) => 999.97 - 0.0075 * (T - 4) ** 2, 0, 10) }],
  ),
  'H3-gr-09': plot({ label: 'tijd', min: 0, max: 10 }, { label: 'vervorming', min: 0, max: 3 }, [
    { label: 'zonder kruip', punten: recht(0, 0.5, 10, 0.5) },
    {
      label: 'kruip',
      punten: [
        ...kromme((t) => 0.5 + 0.6 * (1 - Math.exp(-t / 0.8)), 0, 3, 20),
        ...kromme((t) => 0.5 + 0.6 * (1 - Math.exp(-3 / 0.8)) + 0.12 * (t - 3), 3, 7, 8).slice(1),
        ...kromme((t) => 0.5 + 0.6 * (1 - Math.exp(-3 / 0.8)) + 0.48 + 0.12 * (t - 7) + 0.12 * (t - 7) ** 2.2, 7, 9.2, 16).slice(1),
      ],
    },
  ]),
  'H3-gr-10': plot({ label: 'rek', min: 0, max: 4 }, { label: 'spanning', min: 0, max: 3.5 }, [
    { label: 'porselein', punten: recht(0, 0, 0.6, 3) },
    { label: 'metaal', punten: [[0, 0], [0.5, 2], [0.8, 2.25], [2, 2.45], [4, 2.6]] },
    { label: 'hars', punten: [[0, 0], [0.5, 0.8], [0.8, 0.95], [2, 1.05], [4, 1.15]] },
  ]),
  // logaritmische y-as: de staven tonen log₁₀(T/b) met T/b in N/m
  'H3-gr-11': plot({ label: 'bloedvat', min: 0, max: 7 }, { label: 'T/b (N/m), logaritmisch: log₁₀(T/b)', min: -2, max: 3, ticks: [-2, -1, 0, 1, 2, 3] }, [], {
    staven: [
      { label: 'aorta', waarde: Math.log10(170) },
      { label: 'kleine arteriën', waarde: Math.log10(24) },
      { label: 'arteriolen', waarde: Math.log10(1.2) },
      { label: 'capillairen', waarde: Math.log10(0.016) },
      { label: 'venulen', waarde: Math.log10(0.026) },
      { label: 'venen', waarde: Math.log10(5) },
      { label: 'vena cava', waarde: Math.log10(20) },
    ],
  }),

  // ================================================================ H4
  // hellingen bij P = 5 mmHg: 0,20 / 0,12 / 0,06 / 0,03 L/mmHg
  'H4-graf-comp-vp-steilst': plot({ label: 'transmurale druk P (mmHg)', min: 0, max: 20, ticks: [0, 5, 10, 15, 20] }, { label: 'V (L)', min: 0, max: 3 }, [
    { label: 'A', punten: kromme(verzadigend(0.2, 10, 5), 0, 20) },
    { label: 'B', punten: kromme(verzadigend(0.12, 10, 5), 0, 20) },
    { label: 'C', punten: kromme(verzadigend(0.06, 10, 5), 0, 20) },
    { label: 'D', punten: kromme(verzadigend(0.03, 10, 5), 0, 20) },
  ]),
  // ΔP voor ΔV = 0,2 L: 8 / 4 / 2 / 1 mmHg
  'H4-graf-comp-pv-vlakst': plot({ label: 'V (L)', min: 0, max: 1, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] }, { label: 'P (mmHg)', min: 0, max: 40 }, [
    { label: 'A', punten: recht(0, 0, 1, 40) },
    { label: 'B', punten: recht(0, 0, 1, 20) },
    { label: 'C', punten: recht(0, 0, 1, 10) },
    { label: 'D', punten: recht(0, 0, 1, 5) },
  ]),
  'H4-graf-comp-vp-hoge-druk': plot({ label: 'transmurale druk P (mmHg)', min: 0, max: 30, ticks: [0, 10, 20, 30] }, { label: 'V', min: 0, max: 1.1 }, [
    { punten: kromme((P) => 1 - Math.exp(-P / 6), 0, 30) },
  ]),
  // hysteresislus; de uitademingstak heeft in het midden een helling ≈ 0,5 L / 1,3 mmHg
  'H4-graf-long-elastantie': plot({ label: 'transpulmonaire druk (mmHg)', min: 0, max: 7, ticks: [0, 1, 2, 3, 4, 5, 6, 7] }, { label: 'longvolume boven FRC (L)', min: 0, max: 0.5, ticks: [0, 0.1, 0.2, 0.3, 0.4, 0.5] }, [
    { label: 'inademen', punten: kromme(sTak(2, 5, 0.5, 4, 1.1), 2, 5) },
    { label: 'uitademen', punten: kromme(sTak(2, 5, 0.5, 3.2, 1.6), 2, 5) },
  ]),
  'H4-graf-profiel-viskeus': plot({ label: 'snelheid v', min: 0, max: 1.1 }, { label: 'positie r (−a tot +a)', min: -1, max: 1, ticks: [-1, 0, 1] }, [
    { label: '1', punten: kromme((r) => 1 - r * r, -1, 1).map(([r, v]) => [v, r] as Pt) },
    { label: '2', punten: recht(0.67, -1, 0.67, 1) },
  ]),
  'H4-graf-poiseuille-a4': plot({ label: 'straal a (mm)', min: 0, max: 2, ticks: [0, 0.5, 1, 1.5, 2] }, { label: 'debiet Q', min: 0, max: 16 }, [
    { punten: kromme((a) => a, 0, 2) },
    { punten: kromme((a) => a * a, 0, 2) },
    { punten: kromme((a) => a ** 4, 0, 2) },
  ]),
  'H4-graf-wrijving-v': plot({ label: 'snelheid v', min: 0, max: 2 }, { label: 'wrijvingskracht F_w', min: 0, max: 4 }, [
    { label: 'L', punten: kromme((v) => v, 0, 2) },
    { label: 'T', punten: kromme((v) => v * v, 0, 2) },
  ], { punten: [{ x: 1, y: 1, label: 'v*' }] }),

  // ================================================================ H5
  'H5-graf-golf-x-lambda': plot({ label: 'x (m)', min: 0, max: 2, ticks: [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2] }, { label: 'uitwijking', min: -1.2, max: 1.2 }, [
    { punten: kromme((x) => Math.sin(2 * Math.PI * x), 0, 2, 64) },
  ]),
  'H5-graf-golf-t-lambda': plot({ label: 't (ms)', min: 0, max: 10, ticks: [0, 2.5, 5, 7.5, 10] }, { label: 'drukvariatie', min: -1.2, max: 1.2 }, [
    { punten: kromme((t) => Math.cos((2 * Math.PI * t) / 2.5), 0, 10, 96) },
  ]),
  'H5-graf-golf-t-periode': plot({ label: 't (s)', min: 0, max: 0.02, ticks: [0, 0.005, 0.01, 0.015, 0.02] }, { label: 'uitwijking (mm)', min: -2.4, max: 2.4 }, [
    { punten: kromme((t) => 2 * Math.sin((2 * Math.PI * t) / 0.004), 0, 0.02, 120) },
  ]),
  'H5-graf-staande-golf-buiken': plot({ label: 'x (m)', min: 0, max: 1.2, ticks: [0, 0.4, 0.8, 1.2] }, { label: 'uitwijking', min: -1.2, max: 1.2 }, [
    { punten: kromme((x) => Math.sin((3 * Math.PI * x) / 1.2), 0, 1.2, 60) },
    { punten: kromme((x) => -Math.sin((3 * Math.PI * x) / 1.2), 0, 1.2, 60), stippel: true },
  ]),
  'H5-graf-intensiteit-afstand': plot({ label: 'R (m)', min: 1, max: 10, ticks: [1, 2, 4, 6, 8, 10] }, { label: 'I (W/m²)', min: 0, max: 0.011, ticks: [0, 0.005, 0.01] }, [
    { punten: kromme((R) => 0.01 / (R * R), 1, 10, 60) },
  ]),
  // logaritmische x-as: getekend als log₁₀ f
  'H5-graf-foon-krommen': plot(
    { label: 'frequentie f (Hz), logaritmisch: log₁₀ f', min: Math.log10(20), max: Math.log10(20000), ticks: [Math.log10(20), 2, 3, 4, Math.log10(20000)] },
    { label: 'geluidssterkte (dB)', min: 0, max: 110, ticks: [0, 20, 40, 60, 80, 100] },
    [{ label: '40 foon', punten: glad(foon40, 6) }],
  ),
  'H5-graf-oog-transmissie': plot({ label: 'golflengte (nm)', min: 200, max: 2000, ticks: [200, 400, 750, 1064, 1400, 2000] }, { label: 'transmissie tot het netvlies', min: 0, max: 1 }, [
    { punten: glad([[200, 0], [370, 0], [420, 0.85], [1300, 0.85], [1450, 0.05], [2000, 0]], 8) },
    { label: 'zichtbaar', punten: recht(400, 0, 400, 1), stippel: true },
    { punten: recht(750, 0, 750, 1), stippel: true },
    { label: 'Nd:YAG', punten: recht(1064, 0, 1064, 1), stippel: true },
  ]),

  // ================================================================ H6
  'H6-graf-vx-uniform': vierV('x'),
  'H6-graf-vy-uniform': vierV('y'),
  'H6-graf-v-helling-veld': plot({ label: 'x (m)', min: 0, max: 0.05, ticks: [0, 0.01, 0.02, 0.03, 0.04, 0.05] }, { label: 'V (V)', min: 0, max: 100, ticks: [0, 25, 50, 75, 100] }, [
    { punten: recht(0, 100, 0.05, 0) },
  ]),
  // de beschrijving noemt geen grootheid op de y-as: neutraal label (V of E verklappen zou het antwoord geven)
  'H6-graf-v-puntlading': plot({ label: 'r', min: 0, max: 4 }, { label: 'grootte (willekeurige eenheden)', min: 0, max: 4 }, [
    { label: '1', punten: kromme((r) => 1 / r, 0.25, 4) },
    { label: '2', punten: kromme((r) => 1 / (r * r), 0.5, 4) },
  ]),
  'H6-graf-dipool-U-theta': plot({ label: 'θ (°)', min: 0, max: 180, ticks: [0, 45, 90, 135, 180] }, { label: 'U (in eenheden pE)', min: -1.1, max: 1.1, ticks: [-1, 0, 1] }, [
    { punten: kromme((t) => -Math.cos((t * Math.PI) / 180), 0, 180) },
  ]),
  'H6-graf-ap-fasen': ap(),
  'H6-graf-ap-hyperpolarisatie': ap(),
  'H6-graf-ap-piek-ena': ap([
    { label: 'E_K', punten: recht(0, -77, 5, -77), stippel: true },
    { label: 'E_Na', punten: recht(0, 55, 5, 55), stippel: true },
  ]),
}
