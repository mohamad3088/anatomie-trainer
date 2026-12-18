// Moleculen (H4): types en afgeleide grootheden. De waarheid staat per atoom in moleculen.ts (uit DATA_moleculen.json);
// hier wordt alles wat een generator vraagt (sterisch getal, hybridisatie, σ/π, sp²-telling) opnieuw uit de structuur berekend,
// en de test vergelijkt dat met de opgeslagen waarden.

export type Hyb = 'sp' | 'sp2' | 'sp3'

export type Atoom = {
  id: string
  el: string
  x: number
  y: number
  /** vrije elektronenparen */
  vp: number
  lading?: number
  hyb?: string
  sg?: number
  impH?: number
}

export type Binding = { van: string; naar: string; orde: number }

export type Molecuul = {
  id: string
  naam: string
  formule: string
  bron: string
  atomen: Atoom[]
  bindingen: Binding[]
  sigma?: number
  pi?: number
  vlak?: boolean
  mesomeer?: boolean
  polair?: boolean
  teControleren?: boolean
  lambda?: number
  kleur?: string
  /** H-atomen niet getekend (β-caroteen): niet bruikbaar voor tel- en hybridisatievragen */
  hImpliciet?: boolean
  grensstructuren?: number
  geometrie?: string
  hBruggen?: string
  opmerking?: string
  twijfel?: string
}

/** Cursusregel (H4 › Het sterisch getal bepaalt de hybridisatie): SG = gebonden atomen + vrije paren. */
export const HYB_VAN_SG: Record<number, Hyb> = { 2: 'sp', 3: 'sp2', 4: 'sp3' }
export const HYB_LABEL: Record<Hyb, string> = { sp: 'sp', sp2: 'sp²', sp3: 'sp³' }
export const GEOMETRIE_VAN_HYB: Record<Hyb, string> = { sp: 'lineair (180°)', sp2: 'trigonaal vlak (120°)', sp3: 'tetraëder (109,5°)' }

export function buren(m: Molecuul, id: string): { atoom: Atoom; orde: number }[] {
  const uit: { atoom: Atoom; orde: number }[] = []
  for (const b of m.bindingen) {
    const ander = b.van === id ? b.naar : b.naar === id ? b.van : null
    if (ander) uit.push({ atoom: m.atomen.find((a) => a.id === ander)!, orde: b.orde })
  }
  return uit
}

/** Sterisch getal volgens de cursusregel (een dubbele of drievoudige binding telt als één domein). */
export function sterischGetal(m: Molecuul, a: Atoom): number {
  return buren(m, a.id).length + a.vp + (a.impH ?? 0)
}

export function hybridisatie(m: Molecuul, a: Atoom): Hyb | null {
  if (a.el === 'H') return null
  return HYB_VAN_SG[sterischGetal(m, a)] ?? null
}

/** Atomen waarvan de hybridisatie in de bron staat (geen H, geen impliciete H). */
export function gehybridiseerd(m: Molecuul): Atoom[] {
  if (m.hImpliciet) return []
  return m.atomen.filter((a) => a.el !== 'H' && buren(m, a.id).length + a.vp >= 2 && hybridisatie(m, a))
}

export const telSigma = (m: Molecuul) => m.bindingen.length
export const telPi = (m: Molecuul) => m.bindingen.reduce((s, b) => s + b.orde - 1, 0)
export const telHyb = (m: Molecuul, h: Hyb) => gehybridiseerd(m).filter((a) => hybridisatie(m, a) === h).length
export const telHybC = (m: Molecuul, h: Hyb) => gehybridiseerd(m).filter((a) => a.el === 'C' && hybridisatie(m, a) === h).length

/** Molecuulformule met subscripten: C2H6 → C₂H₆, CO3 2- → CO₃²⁻ */
export function formule(f: string): string {
  const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' }
  const SUP: Record<string, string> = { '2': '²', '3': '³', '+': '⁺', '-': '⁻' }
  const [kern, lading] = f.split(' ')
  let s = kern.replace(/([A-Za-z)])(\d+)/g, (_, a: string, n: string) => a + n.split('').map((c) => SUB[c]).join(''))
  if (s.endsWith('+')) s = s.slice(0, -1) + '⁺'
  if (lading) s += lading.split('').map((c) => SUP[c] ?? c).join('')
  return s
}
