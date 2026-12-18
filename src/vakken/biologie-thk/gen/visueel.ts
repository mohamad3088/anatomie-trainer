// Beschrijving van een figuur als data (geen React): grafieken als punten, moleculen, embryostadia en het hart.
// ui/Visueel.tsx tekent ze als SVG. Alle curves zijn schematisch: alleen de vorm en de waarden die in de
// samenvatting staan (rust −70 mV, drempel −55 mV, 300/600/1200 mOsm, verzadiging ±97% in de long en ±75% in rust).
export type Punt = [number, number]
export type Lijn = { punten: Punt[]; label?: string; stip?: boolean; kleur?: 0 | 1 | 2 | 3 }
export type As = { label: string; min: number; max: number; ticks?: { v: number; t: string }[] }
export type Paneel = {
  titel?: string
  x: As
  y: As
  lijnen: Lijn[]
  /** horizontale hulplijnen (drempel, rust, isotoon) */
  hlijnen?: { y: number; label: string }[]
  /** verticale merktekens (maaltijd, eerste en tweede contact) */
  vlijnen?: { x: number; label: string }[]
}
export type MoleculeId = 'steroid' | 'schildklier' | 'aminozuur' | 'nucleotide' | 'monosacharide' | 'triglyceride' | 'fosfolipide'
export type Stadium = 'zygote' | 'twee' | 'vier' | 'acht' | 'morula' | 'blastocyst'
export type Visueel =
  | { soort: 'grafiek'; panelen: Paneel[]; onderschrift?: string }
  | { soort: 'molecule'; id: MoleculeId }
  | { soort: 'embryo'; stadium: Stadium; nadruk?: 'icm' | 'trofoblast' }
  | { soort: 'hart'; nadruk?: 'mitralis' }

/** Vloeiende kromme door sleutelpunten (cosinus-interpolatie), n punten per segment. */
export function vloeiend(sleutels: Punt[], n = 8): Punt[] {
  const uit: Punt[] = []
  for (let i = 0; i < sleutels.length - 1; i++) {
    const [x0, y0] = sleutels[i]
    const [x1, y1] = sleutels[i + 1]
    for (let k = 0; k < n; k++) {
      const t = k / n
      const s = (1 - Math.cos(Math.PI * t)) / 2
      uit.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * s])
    }
  }
  uit.push(sleutels[sleutels.length - 1])
  return uit
}

// ---------- actiepotentiaal (H4 4.5) ----------
export type ApVariant = 'normaal' | 'nablok' | 'naopen' | 'natraag' | 'kblok'
const AP: Record<ApVariant, Punt[]> = {
  // rust −70, prikkel op t=1, drempel −55, piek +40, undershoot −80, terug naar rust
  normaal: [[0, -70], [1, -70], [1.4, -55], [1.8, 40], [2.9, -80], [4.5, -70], [8, -70]],
  // geen stijgende fase: alleen een graduele depolarisatie die terugzakt
  nablok: [[0, -70], [1, -70], [1.4, -58], [2.6, -70], [8, -70]],
  // Na⁺ blijft open: geen repolarisatie
  naopen: [[0, -70], [1, -70], [1.4, -55], [1.8, 40], [2.6, 25], [8, 25]],
  // Na⁺ sluit vertraagd: piek duurt langer, repolarisatie start later (met undershoot)
  natraag: [[0, -70], [1, -70], [1.4, -55], [1.8, 40], [3.4, 38], [4.5, -80], [6, -70], [8, -70]],
  // K⁺ geblokkeerd: zeer trage repolarisatie, geen undershoot
  kblok: [[0, -70], [1, -70], [1.4, -55], [1.8, 40], [7, -68], [8, -70]],
}
export const apLijn = (v: ApVariant, extra: Partial<Lijn> = {}): Lijn => ({ punten: vloeiend(AP[v]), ...extra })
export const AP_X: As = { label: 'tijd (ms)', min: 0, max: 8, ticks: [0, 2, 4, 6, 8].map((v) => ({ v, t: String(v) })) }
export const AP_Y: As = { label: 'membraanpotentiaal (mV)', min: -90, max: 50, ticks: [-70, -55, 0, 40].map((v) => ({ v, t: String(v) })) }
export const apPaneel = (lijnen: Lijn[], titel?: string): Paneel => ({ titel, x: AP_X, y: AP_Y, lijnen, hlijnen: [{ y: -55, label: 'drempel' }] })

// ---------- O₂-dissociatie (H8 8.5) ----------
/** Verzadiging (%) volgens een Hill-kromme; p50 25 geeft ±97% bij 100 mmHg en ±75% bij 40 mmHg (samenvatting). */
export const verzadiging = (po2: number, p50: number) => 100 / (1 + (p50 / Math.max(po2, 0.01)) ** 2.7)
export const o2Lijn = (p50: number, extra: Partial<Lijn> = {}): Lijn => ({ punten: Array.from({ length: 51 }, (_, i) => [i * 2.4, verzadiging(i * 2.4, p50)] as Punt), ...extra })
export const O2_X: As = { label: 'PO₂ (mmHg)', min: 0, max: 120, ticks: [0, 20, 40, 60, 80, 100, 120].map((v) => ({ v, t: String(v) })) }
export const O2_Y: As = { label: 'verzadiging Hb (%)', min: 0, max: 100, ticks: [0, 50, 100].map((v) => ({ v, t: String(v) })) }
export const P50_NORMAAL = 26
/** Verschuiving van de p50 door pH, CO₂ en temperatuur (schematisch: alleen de richting komt uit de bron). */
export const p50Van = ({ ph, co2, temp }: { ph: number; co2: number; temp: number }) => P50_NORMAAL + (7.4 - ph) * 40 + (co2 - 40) * 0.15 + (temp - 37) * 1.4

// ---------- insuline en glucagon (H6) ----------
const MAALTIJD_X: As = { label: 'tijd (uur)', min: 0, max: 5, ticks: [0, 1, 2, 3, 4, 5].map((v) => ({ v, t: String(v) })) }
const leeg = (label: string): As => ({ label, min: 0, max: 100 })
export type Stof = 'glucose' | 'insuline' | 'glucagon'
const MAAL: Record<Stof, Punt[]> = {
  glucose: [[0, 35], [1, 35], [1.7, 80], [2.8, 45], [4, 35], [5, 35]],
  insuline: [[0, 15], [1, 15], [1.9, 90], [3, 35], [4.2, 15], [5, 15]],
  glucagon: [[0, 70], [1, 70], [1.9, 30], [3.2, 55], [4.3, 70], [5, 70]],
}
export const maaltijdPaneel = (stof: Stof, titel: string): Paneel => ({ titel, x: MAALTIJD_X, y: leeg('plasmaconcentratie'), lijnen: [{ punten: vloeiend(MAAL[stof]) }], vlijnen: [{ x: 1, label: 'maaltijd' }] })

// ---------- primaire en secundaire respons (H10) ----------
const IG_X: As = { label: 'tijd (dagen)', min: 0, max: 70, ticks: [0, 10, 20, 30, 40, 50, 60, 70].map((v) => ({ v, t: String(v) })) }
const IG: Record<'igm' | 'igg', Punt[]> = {
  igm: [[0, 0], [5, 0], [11, 14], [18, 4], [35, 1], [40, 1], [44, 12], [52, 4], [70, 2]],
  igg: [[0, 0], [8, 0], [15, 9], [24, 5], [35, 3], [40, 3], [44, 70], [52, 92], [70, 60]],
}
export const igPaneel = (labels: { igm: string; igg: string }): Paneel => ({
  x: IG_X, y: { label: 'antilichamen in het serum', min: 0, max: 100 },
  lijnen: [{ punten: vloeiend(IG.igm), label: labels.igm, kleur: 1 }, { punten: vloeiend(IG.igg), label: labels.igg, kleur: 0, stip: true }],
  vlijnen: [{ x: 0, label: '1e contact' }, { x: 40, label: '2e contact' }],
})

// ---------- osmolariteit van het filtraat langs het nefron (H7) ----------
export const NEFRON_DELEN = ['kapsel van Bowman', 'proximale tubulus', 'dalende tak', 'onderaan de lus', 'stijgende tak', 'distale tubulus', 'verzamelbuis']
const OSMO_X: As = { label: '', min: 0, max: 6, ticks: NEFRON_DELEN.map((t, v) => ({ v, t: ['Bowman', 'proximaal', 'dalend', 'lus', 'stijgend', 'distaal', 'verzamel'][v] ?? t })) }
const OSMO_Y: As = { label: 'osmolariteit filtraat (mOsm)', min: 0, max: 2000, ticks: [300, 600, 1200].map((v) => ({ v, t: String(v) })) }
export const osmoLijn = (lang: boolean, extra: Partial<Lijn> = {}): Lijn => ({
  punten: vloeiend(lang ? [[0, 300], [1, 300], [2, 1000], [3, 1800], [4, 900], [5, 150], [6, 1800]] : [[0, 300], [1, 300], [2, 700], [3, 1200], [4, 600], [5, 150], [6, 1200]]),
  ...extra,
})
export const osmoPaneel = (lijnen: Lijn[]): Paneel => ({ x: OSMO_X, y: OSMO_Y, lijnen, hlijnen: [{ y: 300, label: 'isotoon' }] })

// ---------- treinen van actiepotentialen (H4 Kenmerken, H5 5.2) ----------
export type Spoor = 'zwak' | 'sterk' | 'hoger' | 'blijvend'
export function spoorLijn(s: Spoor): Lijn {
  const piek = s === 'hoger' ? 75 : 40
  const tijden = s === 'zwak' ? [2, 7, 12, 17] : s === 'blijvend' ? [2] : [1, 3.5, 6, 8.5, 11, 13.5, 16, 18.5]
  if (s === 'blijvend') return { punten: vloeiend([[0, -70], [2, -70], [2.4, 40], [3, 25], [20, 25]], 6) }
  const sleutels: Punt[] = [[0, -70]]
  for (const t of tijden) sleutels.push([t, -70], [t + 0.35, piek], [t + 0.9, -78], [t + 1.4, -70])
  sleutels.push([20, -70])
  return { punten: vloeiend(sleutels, 4) }
}
export const spoorPaneel = (s: Spoor, titel: string): Paneel => ({ titel, x: { label: 'tijd', min: 0, max: 20 }, y: { label: 'mV', min: -90, max: 90, ticks: [{ v: -70, t: '−70' }, { v: 0, t: '0' }] }, lijnen: [spoorLijn(s)] })
