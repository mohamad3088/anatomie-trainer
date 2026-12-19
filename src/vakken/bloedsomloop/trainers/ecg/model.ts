// Het ECG-model van de trainer: afleidingen van het frontale vlak, projectie van de hartvector, sectoren van de as,
// en slagen (P, QRS, ST, T) waaruit de tekening en de juiste antwoorden volgen. Alles in ms en mV.
// Bron: samenvatting H4 (nomenclatuur, kalibratie, elementaire begrippen, ECG-practicum, ritmestoornissen, ischemie).
import { mulberry32 } from '../basis'
import type { Beeld } from '../types'

// ---------------------------------------------------------------- afleidingen en hartas

export const LEDEN = ['I', 'II', 'III', 'aVR', 'aVL', 'aVF'] as const
export type Lid = (typeof LEDEN)[number]

/**
 * Hoek van de positieve pool in het frontale assenstelsel (H4: I naar 0°, aVF naar +90°, II loodrecht op −30°;
 * de rest volgens het assenstelsel van het frontale vlak, figuur HA3_p070). Positieve hoeken wijzen naar onder.
 */
export const HOEK: Record<Lid, number> = { I: 0, II: 60, III: 120, aVR: -150, aVL: -30, aVF: 90 }

export const rad = (d: number) => (d * Math.PI) / 180

/** Hoek naar (−180°, +180°]. */
export function normHoek(a: number): number {
  let x = ((((a + 180) % 360) + 360) % 360) - 180
  if (Math.abs(x + 180) < 1e-9) x = 180
  return Math.round(x * 1e9) / 1e9 + 0
}

/** Netto QRS-uitslag (mV) in een afleiding: de projectie van een vector met grootte M en richting `as`. */
export const projectie = (as: number, lid: Lid, M = 1) => M * Math.cos(rad(as - HOEK[lid]))

/** De as uit de netto uitslag in I en aVF (geometrische methode): atan2(aVF, I). */
export const asUitIenAVF = (i: number, avf: number) => normHoek((Math.atan2(avf, i) * 180) / Math.PI)

export type Sector = 'normaal' | 'links' | 'rechts' | 'extreem'
/** H4 › stap 3: normaal −30° tot +90°, LAD −30° tot −90°, RAD +90° tot 180°, extreme as 180° tot −90°. */
export function sector(a: number): Sector {
  const x = normHoek(a)
  if (x >= -30 && x <= 90) return 'normaal'
  if (x >= -90 && x < -30) return 'links'
  if (x > 90 && x <= 180) return 'rechts'
  return 'extreem'
}
export const SECTOR_NAAM: Record<Sector, string> = {
  normaal: 'Normale as (−30° tot +90°)',
  links: 'Linkerasdeviatie (−30° tot −90°)',
  rechts: 'Rechterasdeviatie (+90° tot 180°)',
  extreem: 'Extreme as (180° tot −90°)',
}
/** Afstand tot de dichtstbijzijnde sectorgrens (−90°, −30°, +90°, 180°). */
export function afstandTotGrens(a: number): number {
  return Math.min(...[-90, -30, 90, 180].map((g) => Math.abs(normHoek(a - g))))
}

/** Afleidingen met een netto positief QRS bij deze as, in de standaardvolgorde. */
export const positieveLeden = (as: number) => LEDEN.filter((l) => projectie(as, l) > 1e-9)
/** De afleiding loodrecht op de as (netto 0), of undefined. */
export const isoLid = (as: number) => LEDEN.find((l) => Math.abs(projectie(as, l)) < 1e-9)

/** Hoek als tekst: +60°, −30°, 0°. */
export const graden = (a: number) => `${a > 0 ? '+' : a < 0 ? '−' : ''}${Math.abs(Math.round(a))}°`

// ---------------------------------------------------------------- slagen en sporen

/**
 * Eén slag in één afleiding (tijden in ms vanaf het begin van de strook, spanning in mV; 0 = iso-elektrische lijn).
 * P: halve sinus van p tot p+pd met top pa. QRS: lineair tussen de knopen k = [ms na q, mV]; de laatste knoop is het
 * J-punt (einde QRS) op hoogte st. ST-segment op hoogte st tot ts. T: van ts tot te, van st terug naar 0 plus een halve
 * sinus met top ta. Een slag kan alleen een P hebben (niet doorgeleid) of alleen een QRS (ventriculair).
 */
export type Slag = {
  p?: number; pd?: number; pa?: number
  q?: number; k?: [number, number][]; st?: number
  ts?: number; te?: number; ta?: number
}
/** Fibrillatiegolven: deterministisch uit een zaad. */
export type Ruis = { soort: 'vkf' | 'vf'; zaad: number }
export type Spoor = { naam: string; slagen: Slag[]; ruis?: Ruis }

export const qrsDuur = (s: Slag) => (s.k?.length ? s.k[s.k.length - 1][0] : 0)

function lineair(k: [number, number][], x: number): number {
  for (let i = 1; i < k.length; i++) {
    if (x <= k[i][0]) {
      const [x0, y0] = k[i - 1]
      const [x1, y1] = k[i]
      return x1 === x0 ? y1 : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)
    }
  }
  return k[k.length - 1][1]
}

export function spanningSlag(s: Slag, t: number): number {
  let v = 0
  if (s.p !== undefined && s.pd && t > s.p && t < s.p + s.pd) v += (s.pa ?? 0) * Math.sin((Math.PI * (t - s.p)) / s.pd)
  if (s.q !== undefined && s.k?.length) {
    const d = qrsDuur(s)
    const st = s.st ?? 0
    if (t >= s.q && t <= s.q + d) v += lineair(s.k, t - s.q)
    else if (t > s.q + d) {
      const ts = s.ts ?? s.q + d
      const te = s.te ?? ts
      if (t <= ts) v += st
      else if (t < te) {
        const x = (t - ts) / (te - ts)
        v += st * (1 - x) + (s.ta ?? 0) * Math.sin(Math.PI * x)
      }
    }
  }
  return v
}

/** Fibrillatiegolven: VKF fijne golfjes (± 0,05 mV), VF grote chaotische golven zonder QRS. */
export function ruis(r: Ruis, t: number): number {
  const rng = mulberry32(r.zaad)
  const n = 5
  let v = 0
  for (let i = 0; i < n; i++) {
    const f = r.soort === 'vkf' ? 5 + 4 * rng() : 3.5 + 3 * rng()
    const fase = 2 * Math.PI * rng()
    const a = r.soort === 'vkf' ? 0.012 + 0.012 * rng() : 0.08 + 0.12 * rng()
    v += a * Math.sin((2 * Math.PI * f * t) / 1000 + fase)
  }
  if (r.soort === 'vf') v *= 0.75 + 0.45 * Math.sin((2 * Math.PI * t) / 2300 + r.zaad)
  return v
}

export const spanning = (sp: Spoor, t: number) => sp.slagen.reduce((s, sl) => s + spanningSlag(sl, t), 0) + (sp.ruis ? ruis(sp.ruis, t) : 0)

/** Breekpunten van een spoor (voor een scherpe tekening op de knopen). */
export function breekpunten(sp: Spoor): number[] {
  const r: number[] = []
  for (const s of sp.slagen) {
    if (s.p !== undefined && s.pd) r.push(s.p, s.p + s.pd)
    if (s.q !== undefined && s.k) {
      for (const [x] of s.k) r.push(s.q + x)
      if (s.ts !== undefined) r.push(s.ts)
      if (s.te !== undefined) r.push(s.te)
    }
  }
  return r
}

/** Monsters (t, v) van van tot tot, om de `stap` ms plus de breekpunten. */
export function monsters(sp: Spoor, van: number, tot: number, stap = 4): [number, number][] {
  const ts = new Set<number>()
  for (let t = van; t <= tot + 1e-9; t += stap) ts.add(Math.round(t * 100) / 100)
  for (const b of breekpunten(sp)) if (b >= van && b <= tot) { ts.add(b); ts.add(b - 0.01); ts.add(b + 0.01) }
  return [...ts].filter((t) => t >= van && t <= tot).sort((a, b) => a - b).map((t) => [t, spanning(sp, t)])
}

// ---------------------------------------------------------------- slagen bouwen

export type NormaalOpties = {
  q: number; pr?: number; pd?: number; pa?: number; qrs?: number
  R?: number; S?: number; Q?: number; qt?: number; tDuur?: number; ta?: number; st?: number; geenP?: boolean
}

/** Een slag met P, smal QRS (q-R-S), ST en T; PR = q − p, QRS-duur = qrs, QT = te − q. */
export function slag(o: NormaalOpties): Slag {
  const d = o.qrs ?? 90
  const R = o.R ?? 1.2
  const S = o.S ?? 0.25
  const Q = o.Q ?? 0
  const qt = o.qt ?? 400
  const st = o.st ?? 0
  const tDuur = Math.min(o.tDuur ?? 160, qt - d - 20)
  const k: [number, number][] = Q > 0
    ? [[0, 0], [0.15 * d, -Q], [0.45 * d, R], [0.75 * d, -S], [d, st]]
    : [[0, 0], [0.4 * d, R], [0.75 * d, -S], [d, st]]
  const s: Slag = { q: o.q, k, st, ts: o.q + qt - tDuur, te: o.q + qt, ta: o.ta ?? 0.3 }
  if (!o.geenP) Object.assign(s, { p: o.q - (o.pr ?? 160), pd: o.pd ?? 100, pa: o.pa ?? 0.15 })
  return s
}

/** Een slag in een extremiteitsafleiding bij een gegeven as (QRS-vector M mV, T in dezelfde richting, P-as +60°). */
export function slagLid(as: number, lid: Lid, q: number, M = 1.5): Slag {
  const c = Math.cos(rad(as - HOEK[lid]))
  const R = (M * (1 + c)) / 2
  const S = (M * (1 - c)) / 2
  const d = 90
  return {
    p: q - 160, pd: 100, pa: 0.15 * Math.cos(rad(60 - HOEK[lid])),
    q, k: [[0, 0], [0.4 * d, R], [0.75 * d, -S], [d, 0]], st: 0,
    ts: q + 220, te: q + 380, ta: 0.25 * M * c,
  }
}

/** Netto QRS-uitslag van een slag: hoogste top + diepste dal (R − S). */
export function netto(s: Slag): number {
  const ys = (s.k ?? []).map(([, y]) => y)
  return Math.max(0, ...ys) + Math.min(0, ...ys)
}

/** Breed, afwijkend QRS (ventriculaire oorsprong of bundeltakblok), T tegengesteld. */
export function bredeSlag(q: number, d: number, R: number, S: number, qt: number, ta: number): Slag {
  return { q, k: [[0, 0], [0.35 * d, R], [0.8 * d, -S], [d, 0]], st: 0, ts: q + qt - Math.min(200, qt - d - 20), te: q + qt, ta }
}

/** Bazett (H4): QTc = QT / √RR, RR in seconden. */
export const bazett = (qtMs: number, rrMs: number) => qtMs / Math.sqrt(rrMs / 1000)
/** QT bij een gegeven QTc en RR (omgekeerde Bazett). */
export const qtUitQtc = (qtcMs: number, rrMs: number) => qtcMs * Math.sqrt(rrMs / 1000)

/** Papier: 1 mm duurt 40 ms bij 25 mm/s en 20 ms bij 50 mm/s; een groot hokje (5 mm) 200 of 100 ms. */
export const msPerMm = (snelheid: number) => 1000 / snelheid
export const msPerGrootHokje = (snelheid: number) => 5000 / snelheid

// ---------------------------------------------------------------- beeld

/** Een rij of cel op het papier. `van`/`tot` in ms van het spoor. */
export type Paneel = { spoor: Spoor; van: number; tot: number; label?: string; notitie?: string }
/** Een aanduiding onder de strook (aanklikvraag of uitleg). */
export type Aanduiding = { id: string; van: number; tot: number; label: string }

export type EcgBeeld = {
  soort: 'ecg'
  snelheid: 25 | 50
  /** panelen per rij */
  kolommen: number
  /** hoogte van een rij in mm (veelvoud van 10) */
  rijHoogte: number
  panelen: Paneel[]
  aanduidingen?: Aanduiding[]
  /** schaal van de tekening (px per mm, minimum) */
  ijk?: boolean
}
export type HexBeeld = { soort: 'hexaxiaal'; as: number | null; toonAs: boolean }

/** Als JSON (zonder undefined-velden en −0), zodat een opgave door JSON.stringify kan. */
export const alsJson = <T,>(x: T) => JSON.parse(JSON.stringify(x)) as Beeld
