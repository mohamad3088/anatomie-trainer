// Eigen modeltekeningen bij de open vragen, volgens de tekenbeschrijvingen in de vragenbank. Schematisch:
// de vorm, de assen en de genoemde waarden tellen, niet de exacte punten ertussen.
import { hill } from '../fysica'
import { expirogram } from '../generatoren'
import type { Curve, Grafiek } from '../types'

const reeks = (van: number, tot: number, n: number, f: (x: number) => number): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const x = van + ((tot - van) * i) / n; return [x, f(x)] })
const lijn = (naam: string, punten: [number, number][], streep?: boolean): Curve => ({ naam, punten, streep })
const g = (o: Omit<Grafiek, 'soort'>): Grafiek => ({ soort: 'grafiek', ...o })

const CASCADE = ['lucht', 'trachea', 'alveool', 'arterie', 'capillair', 'mitoch.']
const cascade = g({
  titel: 'Zuurstoftransportcascade', xLabel: '', yLabel: 'PO₂ (mmHg)', x: [0, 6], y: [0, 170], xTicks: [0.5, 1.5, 2.5, 3.5, 4.5, 5.5], yTicks: [0, 40, 100, 150],
  xNamen: Object.fromEntries(CASCADE.map((n, i) => [i + 0.5, n])),
  reeksen: [lijn('PO₂', [159, 150, 100, 92, 50, 30].flatMap((y, i) => [[i, y], [i + 1, y]] as [number, number][]))],
  merken: [159, 150, 100, 92, 50, 30].map((y, i) => ({ x: i + 0.5, y: y + 5, tekst: String(y) })),
})

// ademcyclus: A (0) einde expiratie, B (1) midden inspiratie, C (2) einde inspiratie, D (3) midden expiratie, A (4)
const cyclus = (titel: string, yLabel: string, y: [number, number], yTicks: number[], f: (t: number) => number): Grafiek =>
  g({ titel, xLabel: 'moment in de ademcyclus', yLabel, x: [0, 4], y, yTicks, xTicks: [0, 1, 2, 3, 4], xNamen: { 0: 'A', 1: 'B', 2: 'C', 3: 'D', 4: 'A' }, reeksen: [lijn(titel, reeks(0, 4, 80, f))] })
const golf = (t: number) => (1 - Math.cos((Math.PI * t) / 2)) / 2
const adem = [
  cyclus('Longvolume', 'L', [3, 3.9], [3.2, 3.45, 3.7], (t) => 3.2 + 0.5 * golf(t)),
  cyclus('Alveolaire druk P_A', 'cmH₂O', [-2, 2], [-1.25, 0, 1.25], (t) => -1.25 * Math.sin((Math.PI * t) / 2)),
  // blokgolf: het diafragma brengt P_IP in één keer naar −7,5 en laat bij het einde van de inspiratie los (H7)
  cyclus('Intrapleurale druk P_IP', 'cmH₂O', [-9, -3], [-7.5, -5], (t) => (t > 0 && t <= 2 ? -7.5 : -5)),
  cyclus('Transpulmonale druk P_TP = P_A − P_IP', 'cmH₂O', [4, 8.5], [5, 6.25, 7.5], (t) => 5 + 2.5 * golf(t)),
  cyclus('Luchtstroom (+ = naar binnen)', 'flow', [-1.4, 1.4], [0], (t) => Math.sin((Math.PI * t) / 2)),
]

const limitatie = g({
  titel: 'Diffusie- en perfusielimitatie', xLabel: 'tijd in de capillair (s)', yLabel: '% van alveolair', x: [0, 0.75], y: [0, 115], xTicks: [0, 0.25, 0.5, 0.75], yTicks: [0, 50, 100],
  reeksen: [lijn('N₂O (perfusie)', reeks(0, 0.75, 75, (t) => 100 * (1 - Math.exp(-t / 0.018)))), lijn('O₂ (evenwicht rond 0,25 s)', reeks(0, 0.75, 75, (t) => 40 + 60 * (1 - Math.exp(-t / 0.065)))), lijn('CO (diffusie)', reeks(0, 0.75, 15, (t) => t * 20)), lijn('alveolair', [[0, 100], [0.75, 100]], true)],
})
const o2Ziek = g({
  titel: 'O₂ bij een dikker membraan', xLabel: 'tijd in de capillair (s)', yLabel: 'PO₂ (mmHg)', x: [0, 0.75], y: [0, 110], xTicks: [0, 0.25, 0.5, 0.75], yTicks: [0, 40, 100],
  reeksen: [lijn('normaal', reeks(0, 0.75, 75, (t) => 40 + 60 * (1 - Math.exp(-t / 0.065)))), lijn('lagere D_L', reeks(0, 0.75, 75, (t) => 40 + 60 * (1 - Math.exp(-t / 0.18)))), lijn('sterk verlaagde D_L', reeks(0, 0.75, 75, (t) => 40 + 60 * (1 - Math.exp(-t / 0.6))))],
})
// hoogte: alveolair ±50, veneus ±20 mmHg; bij inspanning stopt de curve al na de kortere contacttijd
const op = (start: number, eind: number, tau: number) => (t: number) => start + (eind - start) * (1 - Math.exp(-t / tau))
const o2Extreem = g({
  titel: 'O₂ bij inspanning en op grote hoogte', xLabel: 'tijd in de capillair (s)', yLabel: 'PO₂ (mmHg)', x: [0, 0.75], y: [0, 115], xTicks: [0, 0.25, 0.5, 0.75], yTicks: [0, 20, 50, 100],
  reeksen: [lijn('inspanning, zeeniveau', reeks(0, 0.25, 25, op(40, 100, 0.065))), lijn('hoogte, rust', reeks(0, 0.75, 75, op(20, 50, 0.18))), lijn('hoogte + inspanning', reeks(0, 0.25, 25, op(20, 50, 0.22)), true), lijn('alveolair op hoogte', [[0, 50], [0.75, 50]], true)],
  merken: [{ x: 0.27, y: 36, tekst: 'gap', anker: 'start' }, { x: 0.27, y: 101, tekst: 'nipt gehaald', anker: 'start' }],
})

/** volume-tijdcurve van rustig ademen, maximaal in en maximaal uit (L, t in s) */
function spiro(): [number, number][] {
  const rust = reeks(0, 12, 120, (t) => 3.2 + 0.25 * (1 - Math.cos((Math.PI * t) / 2)))
  const diep: [number, number][] = [[13, 4.6], [14, 5.6], [15, 6], [16, 4.4], [17, 2.8], [18, 1.8], [19, 1.35], [20, 1.2], [21, 2.4], [22, 3.2]]
  return [...rust, ...diep, ...reeks(22, 28, 60, (t) => 3.2 + 0.25 * (1 - Math.cos((Math.PI * (t - 22)) / 2)))]
}
const volumes = g({
  titel: 'Spirogram: volumes en capaciteiten', xLabel: 'tijd', yLabel: 'longvolume (L)', x: [0, 34], y: [0, 6.4], xTicks: [], yTicks: [0, 1.2, 3.2, 3.7, 6],
  reeksen: [lijn('spirogram', spiro()), lijn('RV 1,2 L', [[0, 1.2], [34, 1.2]], true), lijn('FRC 3,2 L', [[0, 3.2], [34, 3.2]], true), lijn('TLC 6 L', [[0, 6], [34, 6]], true)],
  merken: [{ x: 31, y: 0.5, tekst: 'RV*' }, { x: 31, y: 2.1, tekst: 'ERV' }, { x: 31, y: 3.4, tekst: 'TV' }, { x: 31, y: 4.8, tekst: 'IRV' }, { x: 4, y: 0.4, tekst: '* niet met spirometer' }, { x: 8, y: 4.3, tekst: 'IC = TV+IRV' }, { x: 8, y: 2.4, tekst: 'FRC = RV+ERV' }, { x: 8, y: 4.9, tekst: 'VC = IRV+TV+ERV' }, { x: 8, y: 5.5, tekst: 'TLC = VC+RV' }],
})
const fev = g({
  titel: 'Geforceerde uitademing (FEV₁ = volume na 1 s)', xLabel: 'tijd (s)', yLabel: 'uitgeademd (L)', x: [0, 6], y: [0, 4.2], xTicks: [0, 1, 2, 3, 4, 5, 6], yTicks: [0, 1, 2, 3, 4],
  reeksen: [expirogram('normaal 3,0/3,7', 3, 3.7), expirogram('obstructief 2,3/3,4', 2.3, 3.4), expirogram('restrictief 2,2/2,4', 2.2, 2.4), lijn('1 s', [[1, 0], [1, 4.2]], true)],
})
const flowvolume = g({
  titel: 'Flow-volumecurve (uitademing, van TLC naar RV)', xLabel: 'uitgeademd volume (L)', yLabel: 'flow (L/s)', x: [0, 6], y: [0, 10], xTicks: [0, 1, 2, 3, 4, 5], yTicks: [0, 2, 4, 6, 8, 10],
  reeksen: [lijn('normaal', [[0, 0], [0.3, 6], [0.6, 8.5], [2, 6], [3.5, 3.2], [4.8, 0]]), lijn('obstructief (hol)', [[0, 0], [0.3, 3.5], [0.6, 4.2], [1.2, 2], [2.2, 0.9], [3.2, 0.4], [3.8, 0]]), lijn('restrictief (smal)', [[0, 0], [0.25, 5], [0.45, 7], [1.2, 4.5], [1.9, 2], [2.4, 0]])],
})

const dissociatie = g({
  titel: 'O₂-dissociatiecurve', xLabel: 'PO₂ (mmHg)', yLabel: 'saturatie (%)', x: [0, 110], y: [0, 105], xTicks: [0, 27, 40, 60, 100], yTicks: [0, 50, 75, 90, 100],
  reeksen: [lijn('normaal (P50 27)', reeks(0, 110, 55, (p) => hill(p))), lijn('rechts: pH↓, PCO₂↑, T↑, DPG↑', reeks(0, 110, 55, (p) => hill(p, 36)), true), lijn('links: pH↑, PCO₂↓, T↓, DPG↓, HbF', reeks(0, 110, 55, (p) => hill(p, 19)), true)],
  merken: [{ x: 44, y: 70, tekst: 'v̄ 75 %' }, { x: 100, y: 80, tekst: 'a 97,5 %' }],
})
const co2curve = g({
  titel: 'CO₂-dissociatiecurve en Haldane-effect', xLabel: 'PCO₂ (mmHg)', yLabel: 'CO₂-content (mL/dL)', x: [15, 70], y: [30, 62], xTicks: [20, 40, 46, 60], yTicks: [30, 40, 48, 52, 60],
  reeksen: [lijn('lage PO₂ (veneus)', reeks(15, 70, 40, (p) => 52 * (p / 46) ** 0.27)), lijn('hoge PO₂ (arterieel)', reeks(15, 70, 40, (p) => 48 * (p / 40) ** 0.27)), lijn('a → v̄', [[40, 48], [46, 52]], true)],
  merken: [{ x: 41, y: 45, tekst: 'a' }, { x: 45, y: 54, tekst: 'v̄', anker: 'end' }],
})

const pvLong = g({
  titel: 'Druk-volumecurve van de long (hysterese)', xLabel: 'transpulmonale druk (cmH₂O)', yLabel: 'volume (% TLC)', x: [0, 30], y: [0, 105], xTicks: [0, 10, 20, 30], yTicks: [0, 50, 100],
  reeksen: [lijn('inademen', reeks(0, 30, 60, (p) => 12 + 88 / (1 + Math.exp(-(p - 13) / 3.2)) - 2)), lijn('uitademen', reeks(0, 30, 60, (p) => 12 + 88 * (1 - Math.exp(-p / 7.5))), true)],
})
const pvCompliantie = g({
  titel: 'Compliantie = helling ΔV/ΔP', xLabel: 'transpulmonale druk (cmH₂O)', yLabel: 'volume (% TLC)', x: [0, 30], y: [0, 120], xTicks: [0, 10, 20, 30], yTicks: [0, 50, 100],
  reeksen: [lijn('emfyseem (hoge C)', reeks(0, 30, 60, (p) => 115 * (1 - Math.exp(-p / 5)))), lijn('normaal', reeks(0, 30, 60, (p) => 100 * (1 - Math.exp(-p / 9)))), lijn('fibrose (lage C)', reeks(0, 30, 60, (p) => 75 * (1 - Math.exp(-p / 18)))), lijn('zelfde volume', [[0, 50], [30, 50]], true)],
})
const pvSysteem = g({
  titel: 'Long, thoraxwand en systeem', xLabel: 'druk (cmH₂O)', yLabel: 'volume (% TLC)', x: [-30, 30], y: [0, 105], xTicks: [-30, -15, 0, 15, 30], yTicks: [25, 40, 100],
  reeksen: [lijn('long', reeks(0, 30, 60, (p) => 100 * (1 - Math.exp(-(p + 1) / 9)))), lijn('thoraxwand', [[-30, 22], [-15, 28], [-5, 40], [0, 57], [5, 68], [10, 78], [20, 92], [28, 100]]), lijn('long + thorax', [[-30, 22], [-20, 25], [-10, 30], [0, 40], [10, 62], [20, 82], [30, 96]]), lijn('druk 0', [[0, 0], [0, 105]], true)],
  merken: [{ x: -2, y: 43, tekst: 'FRC', anker: 'end' }, { x: -20, y: 18, tekst: 'RV' }, { x: 24, y: 101, tekst: 'TLC' }],
})

const pvr = g({
  titel: 'Vaatweerstand en longvolume', xLabel: 'longvolume', yLabel: 'PVR', x: [0, 10], y: [0, 12], xTicks: [0, 4, 10], yTicks: [], xNamen: { 0: 'RV', 4: 'FRC', 10: 'TLC' },
  reeksen: [lijn('totale PVR (U-vorm)', reeks(0, 10, 50, (v) => 7 * Math.exp(-v / 2.5) + 0.7 * Math.exp(v / 4.3) + 0.8)), lijn('extra-alveolair', reeks(0, 10, 50, (v) => 7 * Math.exp(-v / 2.5) + 0.3), true), lijn('alveolair', reeks(0, 10, 50, (v) => 0.7 * Math.exp(v / 4.3)), true)],
})
const hypoxieRespons = g({
  titel: 'Ventilatie tegen PO₂', xLabel: 'PAO₂ (mmHg)', yLabel: 'ventilatie (L/min)', x: [20, 140], y: [0, 60], xTicks: [40, 60, 100, 140], yTicks: [0, 20, 40, 60],
  reeksen: [lijn('PCO₂ 36', reeks(30, 140, 55, (p) => 5 + 250 / (p - 20))), lijn('PCO₂ 44', reeks(30, 140, 55, (p) => 12 + 380 / (p - 20))), lijn('PCO₂ 49', reeks(30, 140, 55, (p) => 20 + 390 / (p - 20)))],
  merken: [{ x: 62, y: 3, tekst: 'knik ±60' }],
})
const co2Respons = g({
  titel: 'Ventilatie tegen PCO₂', xLabel: 'PACO₂ (mmHg)', yLabel: 'ventilatie (L/min)', x: [30, 60], y: [0, 60], xTicks: [30, 40, 50, 60], yTicks: [0, 20, 40, 60],
  reeksen: [lijn('PO₂ 110', [[37, 5], [60, 40]]), lijn('PO₂ 47', [[36, 5], [55, 55]]), lijn('PO₂ 37', [[35, 5], [49, 58]])],
})
const ventPco2 = g({
  titel: 'Alveolaire PO₂ en PCO₂ tegen de ventilatie', xLabel: 'alveolaire ventilatie (L/min)', yLabel: 'mmHg', x: [1.5, 9], y: [0, 165], xTicks: [2.1, 4.2, 8.4], yTicks: [0, 40, 80, 100, 150],
  reeksen: [lijn('PAO₂', reeks(2.1, 9, 60, (v) => 150 - (40 * 4.2) / v / 0.8)), lijn('PACO₂', reeks(2.1, 9, 60, (v) => (40 * 4.2) / v)), lijn('PIO₂ ±150', [[1.5, 150], [9, 150]], true), lijn('normaal 4,2', [[4.2, 0], [4.2, 150]], true)],
})
const o2co2 = g({
  titel: 'O₂-CO₂-diagram (alle V/Q)', xLabel: 'PO₂ (mmHg)', yLabel: 'PCO₂ (mmHg)', x: [20, 165], y: [0, 55], xTicks: [40, 100, 150], yTicks: [0, 20, 40, 50],
  reeksen: [lijn('V/Q-lijn', [[40, 45], [60, 44.5], [75, 43.5], [89, 42], [100, 40], [115, 36], [132, 28], [142, 17], [150, 0]])],
  merken: [{ x: 40, y: 48, tekst: 'v̄: V/Q = 0' }, { x: 148, y: 4, tekst: 'I: V/Q = ∞', anker: 'end' }, { x: 89, y: 36, tekst: 'basis' }, { x: 103, y: 43, tekst: 'normaal', anker: 'start' }, { x: 134, y: 31, tekst: 'apex', anker: 'start' }],
})

const beademing = (titel: string, yLabel: string, reeksen: Curve[]): Grafiek => g({ titel, xLabel: 'tijd (s)', yLabel, x: [0, 3], y: [-1.2, 1.3], xTicks: [0, 1, 2, 3], yTicks: [0], reeksen })
const volumeGestuurd = [
  beademing('Volumegestuurd: flow (constant)', 'flow', [lijn('flow', [[0, 0], [0, 0.8], [1, 0.8], [1, -1], ...reeks(1.02, 3, 40, (t) => -Math.exp(-(t - 1) / 0.35))])]),
  beademing('Volumegestuurd: volume (vast)', 'volume', [lijn('volume', [[0, 0], [1, 1], ...reeks(1.02, 3, 40, (t) => Math.exp(-(t - 1) / 0.35))])]),
  beademing('Volumegestuurd: druk (volgt)', 'druk', [lijn('soepele long', [[0, 0], [0.05, 0.25], [1, 0.7], [1.15, 0.05], [3, 0]]), lijn('stijve long', [[0, 0], [0.05, 0.3], [1, 1.2], [1.15, 0.05], [3, 0]], true)]),
]
const drukGestuurd = [
  beademing('Drukgestuurd: druk (vast)', 'druk', [lijn('druk', [[0, 0], [0.02, 0.8], [1, 0.8], [1.02, 0], [3, 0]])]),
  beademing('Drukgestuurd: flow (decelererend)', 'flow', [lijn('flow', [[0, 0], ...reeks(0.02, 1, 30, (t) => Math.exp(-t / 0.3)), [1.02, -1], ...reeks(1.05, 3, 40, (t) => -Math.exp(-(t - 1) / 0.35))])]),
  beademing('Drukgestuurd: volume (volgt)', 'volume', [lijn('soepele long', [...reeks(0, 1, 30, (t) => 1 - Math.exp(-t / 0.3)), ...reeks(1.02, 3, 40, (t) => Math.exp(-(t - 1) / 0.35))]), lijn('stijve long', [...reeks(0, 1, 30, (t) => 0.55 * (1 - Math.exp(-t / 0.2))), ...reeks(1.02, 3, 40, (t) => 0.55 * Math.exp(-(t - 1) / 0.25))], true)]),
]

const beademingPv = g({
  titel: 'Druk-volumecurve bij beademing (C = ΔV/ΔP)', xLabel: 'druk (cmH₂O)', yLabel: 'volume (% TLC)', x: [0, 30], y: [0, 105], xTicks: [0, 10, 20, 30], yTicks: [0, 50, 100],
  reeksen: [lijn('soepele long, inademen', reeks(0, 30, 60, (p) => 12 + 88 / (1 + Math.exp(-(p - 13) / 3.2)) - 2)), lijn('soepele long, uitademen', reeks(0, 30, 60, (p) => 12 + 88 * (1 - Math.exp(-p / 7.5))), true), lijn('stijve long', reeks(0, 30, 60, (p) => 10 + 50 * (1 - Math.exp(-p / 22))))],
})

/** De namen zijn eigen schema's (ui/Schema.tsx). */
export type Tekening = Grafiek | 'west' | 'westHandstand' | 'compressie' | 'thorax' | 'cascadeOorzaken'
export const TEKENINGEN = {
  cascade: [cascade],
  cascadeOorzaken: ['cascadeOorzaken'],
  thorax: ['thorax'],
  westHandstand: ['westHandstand'],
  cyclus: adem,
  limitatie: [limitatie, o2Ziek, o2Extreem],
  west: ['west'],
  spirogram: [volumes, fev],
  compressie: ['compressie'],
  dissociatie: [dissociatie],
  co2curve: [co2curve],
  pvLong: [pvLong, pvCompliantie],
  pvSysteem: [pvSysteem],
  pvr: [pvr],
  respons: [co2Respons, hypoxieRespons],
  ventPco2: [ventPco2],
  o2co2: [o2co2],
  flowvolume: [fev, flowvolume],
  beademing: [...volumeGestuurd, ...drukGestuurd, beademingPv],
} satisfies Record<string, Tekening[]>
export type TekeningNaam = keyof typeof TEKENINGEN

const PER_VRAAG: Record<string, TekeningNaam[]> = {
  'ad-open-h5-01': ['spirogram'],
  'ad-open-h5-04': ['cascade'],
  'ad-open-h6-02': ['pvLong'],
  'ad-open-h6-05': ['pvSysteem'],
  'ad-open-h7-01': ['cyclus'],
  'ad-open-h7-02': ['thorax', 'cyclus'],
  'ad-open-h7-05': ['compressie'],
  'ad-open-h8-01': ['dissociatie'],
  'ad-open-h8-03': ['co2curve'],
  'ad-open-h9-01': ['limitatie'],
  'ad-open-h10-01': ['west'],
  'ad-open-h10-02': ['pvr'],
  'ad-open-h10-06': ['westHandstand'],
  'ad-open-h11-01': ['cascade'],
  'ad-open-h11-02': ['ventPco2'],
  'ad-open-h11-03': ['o2co2'],
  'ad-open-h12-03': ['respons'],
  'ad-open-h13-01': ['spirogram'],
  'ad-open-h13-03': ['flowvolume'],
  'ad-open-h14-01': ['cascadeOorzaken'],
  'ad-open-h15-01': ['beademing'],
  'OV-OPEN-019': ['cascade'],
  'OV-OPEN-020': ['west'],
  'OV-OPEN-022': ['limitatie'],
  'OV-OPEN-023': ['cyclus'],
  'OV-OPEN-027': ['spirogram'],
  'OV-OPEN-028': ['ventPco2'],
  'OV-OPEN-030': ['o2co2'],
  'OV-OPEN-031': ['dissociatie'],
  'OV-OPEN-032': ['flowvolume'],
  'OV-OPEN-036': ['flowvolume'],
  'OV-OPEN-037': ['spirogram'],
  'OV-OPEN-049': ['spirogram'],
  'OV-OPEN-057': ['compressie'],
}

export const tekeningenVoor = (...ids: string[]): TekeningNaam[] => [...new Set(ids.flatMap((id) => PER_VRAAG[id] ?? []))]
export const VRAGEN_MET_TEKENING = Object.keys(PER_VRAAG)
