// Fasediagrammen van zuivere stoffen (H5 › 5.6): water en CO₂, druk tegen temperatuur.
// Vaste punten uit de bron (DATA_fasediagrammen.json fd-water, fd-co2): tripelpunt water 0,01 °C / 4,58 Torr, kookpunt 100 °C
// bij 760 Torr, Everest 69 °C bij 246 Torr, 78 °C bij 330 Torr, kritisch punt 374 °C / 218 atm (monitoraat), dampspanning
// bij kamertemperatuur ± 20 Torr; CO₂: tripelpunt −57 °C / 5,2 atm, sublimatie bij 1 atm −78 °C.
// Tussen die punten is de vorm SCHEMATISCH (log-lineair): de generatoren vragen alleen naar de volgorde van de overgangen
// en naar de vaste punten, nooit naar een tussenliggende waarde.

export type Fase = 'vast' | 'vloeistof' | 'gas' | 'superkritisch'
export const FASE_NAAM: Record<Fase, string> = { vast: 'vast', vloeistof: 'vloeibaar', gas: 'gas', superkritisch: 'superkritische vloeistof' }

/** Naam van de overgang van fase a naar fase b. */
export function overgang(a: Fase, b: Fase): string {
  const k = `${a}>${b}`
  const N: Record<string, string> = {
    'vast>vloeistof': 'smelten',
    'vloeistof>vast': 'kristallisatie (stollen)',
    'vloeistof>gas': 'koken (verdampen)',
    'gas>vloeistof': 'condensatie',
    'vast>gas': 'sublimatie',
    'gas>vast': 'rijping (depositie)',
  }
  return N[k] ?? `${FASE_NAAM[a]} → ${FASE_NAAM[b]}`
}

export type Zuiver = {
  id: 'water' | 'co2'
  naam: string
  /** druk in Torr (water) of atm (CO₂) */
  eenheid: 'Torr' | 'atm'
  tripel: { T: number; p: number }
  kritisch?: { T: number; p: number }
  /** helling van de vast–vloeistoflijn */
  helling: 'negatief' | 'positief'
  /** druk van 1 atm in de eenheid van het diagram */
  atm: number
  bron: string
  sectie: string
  /** fase bij (T in °C, p in de eenheid) */
  fase: (T: number, p: number) => Fase
  /** dampspanning (vloeistof–gas) bij T, schematisch tussen de vaste punten */
  pDamp: (T: number) => number
  /** temperatuur op de vast–vloeistoflijn bij druk p */
  TSmelt: (p: number) => number
  /** temperatuur op de vast–gaslijn bij druk p (onder het tripelpunt) */
  TSub: (p: number) => number
  /** druk op de vast–gaslijn bij T (onder het tripelpunt) */
  pSub: (T: number) => number
}

function logInterp(punten: [number, number][], T: number): number {
  const ps = punten
  if (T <= ps[0][0]) {
    const [t0, p0] = ps[0]
    const [t1, p1] = ps[1]
    const k = Math.log(p1 / p0) / (t1 - t0)
    return p0 * Math.exp(k * (T - t0))
  }
  for (let i = 1; i < ps.length; i++) {
    const [t0, p0] = ps[i - 1]
    const [t1, p1] = ps[i]
    if (T <= t1) return Math.exp(Math.log(p0) + ((Math.log(p1) - Math.log(p0)) * (T - t0)) / (t1 - t0))
  }
  const [t0, p0] = ps[ps.length - 2]
  const [t1, p1] = ps[ps.length - 1]
  return p1 * Math.exp((Math.log(p1 / p0) / (t1 - t0)) * (T - t1))
}

// ---------------- water (Torr) ----------------
const W_DAMP: [number, number][] = [[0.01, 4.58], [69, 246], [78, 330], [100, 760], [374, 218 * 760]]
const W_TRIPEL = { T: 0.01, p: 4.58 }
/** schematische sublimatielijn: daalt van het tripelpunt naar lagere T (steiler dan de damplijn) */
const wSub = (T: number) => 4.58 * Math.exp(0.09 * (T - 0.01))
const wTSub = (p: number) => 0.01 + Math.log(p / 4.58) / 0.09
/** smeltlijn met negatieve helling: 0,01 °C bij 4,58 Torr, 0 °C bij 760 Torr (lineair doorgetrokken) */
const wTSmelt = (p: number) => 0.01 - (0.01 * (p - 4.58)) / (760 - 4.58)

export const WATER: Zuiver = {
  id: 'water',
  naam: 'water',
  eenheid: 'Torr',
  tripel: W_TRIPEL,
  kritisch: { T: 374, p: 218 * 760 },
  helling: 'negatief',
  atm: 760,
  bron: 'Samenvatting H5, 5.6 Fasediagrammen van zuivere stoffen (dia H5_s54–s56) en 5.5 Dampspanning, "Koken"; monitoraat fasediagram water',
  sectie: 'ch5-5-6-fasediagrammen-zuivere',
  pDamp: (T) => logInterp(W_DAMP, T),
  TSmelt: wTSmelt,
  TSub: wTSub,
  pSub: wSub,
  fase: (T, p) => {
    if (p < W_TRIPEL.p) return T < wTSub(p) ? 'vast' : 'gas'
    if (T < wTSmelt(p)) return 'vast'
    if (T >= 374 && p >= 218 * 760) return 'superkritisch'
    if (T < 374 && p > logInterp(W_DAMP, T)) return 'vloeistof'
    return 'gas'
  },
}

// ---------------- CO₂ (atm) ----------------
const C_TRIPEL = { T: -57, p: 5.2 }
/** sublimatielijn door het tripelpunt en (−78 °C, 1 atm) */
const cK = Math.log(5.2 / 1) / (-57 - -78)
const cSub = (T: number) => 5.2 * Math.exp(cK * (T + 57))
const cTSub = (p: number) => -57 + Math.log(p / 5.2) / cK
/** schematische damplijn (stijgt vanaf het tripelpunt) en smeltlijn met positieve helling */
const cDamp = (T: number) => 5.2 * Math.exp(0.03 * (T + 57))
const cTSmelt = (p: number) => -57 + 0.02 * (p - 5.2)

export const CO2: Zuiver = {
  id: 'co2',
  naam: 'CO₂',
  eenheid: 'atm',
  tripel: C_TRIPEL,
  helling: 'positief',
  atm: 1,
  bron: 'Samenvatting H5, 5.6 Fasediagrammen van zuivere stoffen (dia H5_s55–s56)',
  sectie: 'ch5-5-6-fasediagrammen-zuivere',
  pDamp: cDamp,
  TSmelt: cTSmelt,
  TSub: cTSub,
  pSub: cSub,
  fase: (T, p) => {
    if (p < C_TRIPEL.p) return T < cTSub(p) ? 'vast' : 'gas'
    if (T < cTSmelt(p)) return 'vast'
    return p > cDamp(T) ? 'vloeistof' : 'gas'
  },
}
export const ZUIVER: Record<'water' | 'co2', Zuiver> = { water: WATER, co2: CO2 }

/** Een pad in het p–T-diagram: isobaar (T verandert) of isotherm (p verandert). */
export type Pad = { stof: 'water' | 'co2'; soort: 'isobaar' | 'isotherm'; T0: number; T1: number; p0: number; p1: number }

/** De fasen die je langs het pad doorloopt (logaritmisch bemonsterd voor de druk). */
export function fasenLangs(pad: Pad, n = 4000): Fase[] {
  const z = ZUIVER[pad.stof]
  const uit: Fase[] = []
  for (let i = 0; i <= n; i++) {
    const f = i / n
    const T = pad.T0 + (pad.T1 - pad.T0) * f
    const p = Math.exp(Math.log(pad.p0) + (Math.log(pad.p1) - Math.log(pad.p0)) * f)
    const fa = z.fase(T, p)
    if (uit[uit.length - 1] !== fa) uit.push(fa)
  }
  return uit
}

export const overgangen = (fasen: Fase[]) => fasen.slice(1).map((b, i) => overgang(fasen[i], b))
