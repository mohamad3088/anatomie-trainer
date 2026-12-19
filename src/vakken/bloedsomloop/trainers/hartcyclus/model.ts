// Model van de linkerhartcyclus (H5–H6, H9): een LV met tijdsafhankelijke elastantie (ESPVR in de systole, EDPVR
// in de diastole), een LA met atriale contractie, een windketel-aorta en passieve kleppen die openen en sluiten
// volgens de drukgradiënt (H5: "kleppen openen en sluiten passief"). Insufficiënties zijn een terugvloei door een
// lekkende klep, stenoses een hoge klepweerstand. Uit de gesimuleerde cyclus volgen het Wiggers-diagram (druk van
// aorta, LV en LA en het LV-volume in de tijd) en de PV-lus (LV-druk tegen LV-volume).
//
// Eenheden: druk mmHg, volume ml, tijd s, debiet ml/s, weerstand mmHg·s/ml, compliantie ml/mmHg.

export type Params = {
  /** hartfrequentie (/min) */
  hr: number
  /** helling van de ESPVR (contractiliteit), mmHg/ml */
  ees: number
  /** volume-asafsnede van ESPVR en EDPVR (ml) */
  v0: number
  /** EDPVR: P = edA · (exp(edK · (V − v0)) − 1) */
  edA: number
  edK: number
  /** vullingsdruk: druk in de longvenen (preload) */
  ppv: number
  /** systemische vaatweerstand (afterload) */
  svr: number
  /** compliantie van de aorta */
  cao: number
  /** weerstand van de open aortaklep en mitralisklep (stenose = hoog) */
  rAv: number
  rMv: number
  /** terugvloei door de gesloten klep (insufficiëntie); null = sluitende klep */
  rAr: number | null
  rMr: number | null
}

/** Normale waarden: HR 75/min, EDV ± 120 ml, ESV ± 50 ml, SV ± 70 ml, aorta ± 120/80, LA ± 8 mmHg (H5–H6). */
export const NORMAAL: Params = {
  hr: 75, ees: 3, v0: 10, edA: 0.3, edK: 0.03, ppv: 11, svr: 1.0, cao: 1.35,
  rAv: 0.004, rMv: 0.012, rAr: null, rMr: null,
}

const R_PV = 0.05 // weerstand van de longvenen naar het LA
const P_VENEUS = 3 // druk aan het einde van de systemische circulatie
const LA_V0 = 10
const LA_PASSIEF = 0.25
const LA_ACTIEF = 0.3
const DT = 0.0002
const SLAGEN = 14
/** het getoonde venster begint zoveel seconden vóór het QRS (vóór de atriale contractie) */
export const vooraf = (periode: number) => Math.min(0.2, rond(0.22 * periode, 3))

/** Duur van de ventriculaire activatie (systole); korter bij een snellere frequentie, maar veel minder dan de diastole (H5). */
export const systoleDuur = (hr: number) => 0.42 * Math.sqrt(60 / hr)

/** Activatie van de LV (0 = volledig ontspannen, 1 = maximaal), t in s na het begin van de systole. */
export function activatie(t: number, hr: number): number {
  const ts = systoleDuur(hr)
  const piek = 0.78 * ts
  if (t < 0) return 0
  if (t < piek) return 0.5 * (1 - Math.cos((Math.PI * t) / piek))
  if (t < ts) return 0.5 * (1 + Math.cos((Math.PI * (t - piek)) / (ts - piek)))
  return 0
}

/** Activatie van het LA: atriale contractie vanaf 0,08 s vóór het QRS, 0,16 s lang (P-golf → atrial kick). */
export function atriaal(tInSlag: number, periode: number): number {
  const start = periode - 0.08
  const duur = 0.16
  let t = tInSlag - start
  if (t < -periode / 2) t += periode
  if (t < 0 || t > duur) return 0
  return Math.sin((Math.PI * t) / duur) ** 2
}

export const edpvr = (p: Params, v: number) => p.edA * (Math.exp(p.edK * (v - p.v0)) - 1)
export const espvr = (p: Params, v: number) => p.ees * (v - p.v0)
export const lvDruk = (p: Params, v: number, e: number) => e * espvr(p, v) + (1 - e) * edpvr(p, v)

export type Gebeurtenissen = {
  /** tijdstip (s, in het getoonde venster) waarop de klep sluit of opent */
  mitralisSluit: number
  aortaOpent: number
  aortaSluit: number
  mitralisOpent: number
}

export type Cyclus = {
  params: Params
  /** tijd (s) vanaf het begin van het venster; het QRS valt op `qrs` */
  t: number[]
  /** tijdstip van het QRS in het venster (s) */
  qrs: number
  plv: number[]
  pao: number[]
  pla: number[]
  vlv: number[]
  /** voorwaarts debiet door aortaklep en mitralisklep (ml/s; negatief = terugvloei) */
  qav: number[]
  qmv: number[]
  periode: number
  ev: Gebeurtenissen
  /** index in de reeksen bij elke gebeurtenis */
  iv: Record<keyof Gebeurtenissen, number>
  m: Metingen
}

export type Metingen = {
  edv: number
  esv: number
  sv: number
  ef: number
  /** voorwaarts slagvolume (naar de aorta, min de terugvloei) */
  svVoorwaarts: number
  co: number
  edp: number
  plvMax: number
  aoSys: number
  aoDia: number
  polsdruk: number
  map: number
  laMax: number
  laGem: number
  /** hoogste LA-druk tijdens de systole (v-golf) */
  laSysMax: number
  /** gemiddelde gradiënt LA − LV terwijl de mitralisklep open is */
  mitraalGradient: number
  /** piek-LV − piek-aorta (gradiënt over de aortaklep) */
  aortaGradient: number
  /** volumeverandering tijdens de "isovolumetrische" contractie (mitralis dicht → aorta open) */
  dvContractie: number
  /** volumeverandering tijdens de "isovolumetrische" relaxatie (aorta dicht → mitralis open) */
  dvRelaxatie: number
  /** duur van de diastole (aorta dicht → mitralis dicht), s */
  diastole: number
  systole: number
  /** hoogste +dp/dt (mmHg/s) */
  dpdtMax: number
}

type Toestand = { vlv: number; vla: number; pao: number }

function stap(p: Params, s: Toestand, t: number, periode: number) {
  const tSlag = ((t % periode) + periode) % periode
  const e = activatie(tSlag, p.hr)
  const ea = atriaal(tSlag, periode)
  const plv = lvDruk(p, s.vlv, e)
  const pla = (LA_PASSIEF + ea * LA_ACTIEF) * (s.vla - LA_V0)
  const qpv = (p.ppv - pla) / R_PV
  const qmv = pla > plv ? (pla - plv) / p.rMv : p.rMr ? (pla - plv) / p.rMr : 0
  const qav = plv > s.pao ? (plv - s.pao) / p.rAv : p.rAr ? (plv - s.pao) / p.rAr : 0
  const qper = (s.pao - P_VENEUS) / p.svr
  return { plv, pla, qpv, qmv, qav, qper }
}

const CACHE = new Map<string, Cyclus>()

/** Simuleert tot een stabiele cyclus en geeft de laatste slag terug (bemonsterd per ms). Resultaat wordt bewaard. */
export function simuleer(p: Params): Cyclus {
  const sleutel = JSON.stringify(p)
  const oud = CACHE.get(sleutel)
  if (oud) return oud
  const periode = 60 / p.hr
  const s: Toestand = { vlv: 110, vla: 60, pao: 85 }
  const start = (SLAGEN - 1) * periode - vooraf(periode)
  const eind = start + periode
  const uit = { t: [] as number[], plv: [] as number[], pao: [] as number[], pla: [] as number[], vlv: [] as number[], qav: [] as number[], qmv: [] as number[] }
  const elk = Math.round(0.001 / DT)
  let n = 0
  for (let t = 0; t < eind + DT / 2; t += DT, n++) {
    const r = stap(p, s, t, periode)
    if (t >= start - DT / 2 && n % elk === 0) {
      uit.t.push(rond(t - start, 4))
      uit.plv.push(r.plv)
      uit.pao.push(s.pao)
      uit.pla.push(r.pla)
      uit.vlv.push(s.vlv)
      uit.qav.push(r.qav)
      uit.qmv.push(r.qmv)
    }
    s.vla += (r.qpv - r.qmv) * DT
    s.vlv += (r.qmv - r.qav) * DT
    s.pao += ((r.qav - r.qper) / p.cao) * DT
  }
  const c = analyseer(p, periode, uit)
  CACHE.set(sleutel, c)
  return c
}

const rond = (x: number, d: number) => Math.round(x * 10 ** d) / 10 ** d
const gem = (a: number[]) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length)

function analyseer(p: Params, periode: number, r: { t: number[]; plv: number[]; pao: number[]; pla: number[]; vlv: number[]; qav: number[]; qmv: number[] }): Cyclus {
  const n = r.t.length
  const qrs = Math.round(vooraf(periode) * 1000)
  // Klepmomenten = de drukkruisingen (voorwaartse flow begint of stopt), gezocht in de verwachte volgorde.
  const zoek = (van: number, test: (i: number) => boolean) => {
    for (let i = Math.max(1, van); i < n; i++) if (test(i)) return i
    return -1
  }
  const mvDicht = (i: number) => r.plv[i] >= r.pla[i]
  const avOpen = (i: number) => r.plv[i] > r.pao[i]
  // aortaklep opent: eerste kruising LV > aorta na het QRS; mitralis sluit: de laatste kruising LV ≥ LA daarvoor
  const iAo = zoek(qrs, (i) => avOpen(i) && !avOpen(i - 1))
  let iMs = -1
  for (let i = iAo; i > 0; i--) if (mvDicht(i) && !mvDicht(i - 1)) { iMs = i; break }
  const iAs = zoek(iAo + 1, (i) => !avOpen(i) && avOpen(i - 1))
  const iMo = zoek(iAs + 1, (i) => !mvDicht(i) && mvDicht(i - 1))
  const iv = { mitralisSluit: iMs, aortaOpent: iAo, aortaSluit: iAs, mitralisOpent: iMo }
  for (const [k, v] of Object.entries(iv)) if (v < 0) throw new Error(`klepmoment ${k} niet gevonden`)
  const ev: Gebeurtenissen = { mitralisSluit: r.t[iMs], aortaOpent: r.t[iAo], aortaSluit: r.t[iAs], mitralisOpent: r.t[iMo] }

  const edv = Math.max(...r.vlv)
  const esv = Math.min(...r.vlv)
  const sv = edv - esv
  const svVoorwaarts = r.qav.reduce((s, q) => s + q * 0.001, 0)
  const aoSys = Math.max(...r.pao)
  const aoDia = Math.min(...r.pao)
  const sys = (i: number) => i >= iMs && i < iMo
  const laSys = r.pla.filter((_, i) => i >= iMs && i < iMo)
  const open: number[] = []
  r.qmv.forEach((q, i) => { if (q > 0 && !sys(i)) open.push(r.pla[i] - r.plv[i]) })
  let dpdt = 0
  for (let i = 1; i < n; i++) dpdt = Math.max(dpdt, (r.plv[i] - r.plv[i - 1]) / 0.001)
  const m: Metingen = {
    edv, esv, sv, ef: sv / edv, svVoorwaarts, co: (svVoorwaarts * p.hr) / 1000,
    edp: r.plv[iMs],
    plvMax: Math.max(...r.plv),
    aoSys, aoDia, polsdruk: aoSys - aoDia, map: gem(r.pao),
    laMax: Math.max(...r.pla), laGem: gem(r.pla), laSysMax: Math.max(...laSys),
    mitraalGradient: gem(open),
    aortaGradient: Math.max(...r.plv) - aoSys,
    dvContractie: r.vlv[iAo] - r.vlv[iMs],
    dvRelaxatie: r.vlv[iMo] - r.vlv[iAs],
    diastole: periode - (r.t[iAs] - r.t[iMs]),
    systole: r.t[iAs] - r.t[iMs],
    dpdtMax: dpdt,
  }
  return { params: p, ...r, qrs: vooraf(periode), periode, ev, iv, m }
}

/** Aortadruk zoals getekend: met de dicrotic notch (incisura) na de sluiting van een sluitende aortaklep (H5). */
export function aortaGetekend(c: Cyclus): number[] {
  if (c.params.rAr) return c.pao
  const ts = c.ev.aortaSluit
  return c.pao.map((x, i) => {
    const s = c.t[i] - ts
    return s > 0 && s < 0.06 ? x + 3.5 * Math.sin((Math.PI * s) / 0.06) : x
  })
}

/** Een PV-lus om te tekenen: volume- en drukreeks en de indices van de vier hoeken (klepmomenten). */
export type Lus = { v: number[]; p: number[]; hoek: { ms: number; ao: number; as: number; mo: number } }

export const lusVan = (c: Cyclus): Lus => ({
  v: c.vlv, p: c.plv, hoek: { ms: c.iv.mitralisSluit, ao: c.iv.aortaOpent, as: c.iv.aortaSluit, mo: c.iv.mitralisOpent },
})

/**
 * Schematische lus voor de rekenvragen (EDV, ESV en drukken gegeven): vulling langs een exponentiële curve,
 * verticale isovolumetrische zijden, een boogvormige ejectie. SV = EDV − ESV per constructie.
 */
export function schemaLus(b: { edv: number; esv: number; edp: number; pDia: number; pMax: number }): Lus {
  const v: number[] = []
  const p: number[] = []
  const N = 40
  const pMin = 3
  const pEs = b.pDia + 0.55 * (b.pMax - b.pDia)
  const k = Math.log((b.edp - pMin + 1)) / (b.edv - b.esv)
  for (let i = 0; i <= N; i++) { const x = b.esv + ((b.edv - b.esv) * i) / N; v.push(x); p.push(pMin - 1 + Math.exp(k * (x - b.esv))) }
  const ms = v.length - 1
  for (let i = 1; i <= N / 2; i++) { v.push(b.edv); p.push(b.edp + ((b.pDia - b.edp) * i) / (N / 2)) }
  const ao = v.length - 1
  for (let i = 1; i <= N; i++) {
    const s = i / N
    v.push(b.edv - (b.edv - b.esv) * (1 - Math.cos(Math.PI * s)) / 2)
    p.push(b.pDia + (pEs - b.pDia) * s + (b.pMax - (b.pDia + pEs) / 2) * Math.sin(Math.PI * s) ** 1.3 * 1.05)
  }
  const as = v.length - 1
  for (let i = 1; i < N / 2; i++) { v.push(b.esv); p.push(pEs + ((pMin - pEs) * i) / (N / 2)) }
  return { v, p, hoek: { ms, ao, as, mo: 0 } }
}

export type FaseNaam = 'atriaal' | 'ivc' | 'ejectie' | 'ivr' | 'snel' | 'diastase'
/** Tijdvakken (s, in het venster) van de fasen; diastase en atriale contractie kunnen aan beide randen liggen. */
export function fasenVan(c: Cyclus): Record<FaseNaam, [number, number][]> {
  const { ev, iv } = c
  const atriumStart = Math.max(0, c.qrs - 0.08)
  // einde van de snelle vulling: driekwart van de passieve vulling (tot de atriale contractie) is binnen
  const vEind = c.vlv[c.vlv.length - 1]
  const doelV = c.vlv[iv.mitralisOpent] + 0.75 * (vEind - c.vlv[iv.mitralisOpent])
  let iSnel = c.t.length - 1
  for (let i = iv.mitralisOpent; i < c.t.length; i++) if (c.vlv[i] >= doelV) { iSnel = i; break }
  const snelEind = c.t[iSnel]
  return {
    atriaal: [[atriumStart, ev.mitralisSluit]],
    ivc: [[ev.mitralisSluit, ev.aortaOpent]],
    ejectie: [[ev.aortaOpent, ev.aortaSluit]],
    ivr: [[ev.aortaSluit, ev.mitralisOpent]],
    snel: [[ev.mitralisOpent, snelEind]],
    diastase: [[snelEind, c.periode], [0, atriumStart]].filter(([a, b]) => b - a > 0.005) as [number, number][],
  }
}
