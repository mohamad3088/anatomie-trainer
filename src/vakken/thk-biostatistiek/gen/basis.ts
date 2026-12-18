// Gemeenschappelijke hulpjes voor de generatoren (fase 3b): toeval, getallen in het Nederlands, opties en de opgave.
// Niets importeren uit andere vakmappen. De waarheid zit altijd in code: elke juiste optie volgt uit een berekening
// of een regel uit de samenvatting, nooit uit een taalmodel.
import { sectieTitel } from '../inhoud'
import { blokVan, type Generator, type Opgave, type OpgaveOptie, type Vaardigheid } from '../types'

export type Rng = () => number

export const kies = <T,>(a: readonly T[], rng: Rng): T => a[Math.floor(rng() * a.length)]
export const geheel = (min: number, max: number, rng: Rng) => min + Math.floor(rng() * (max - min + 1))
export const tussen = (min: number, max: number, rng: Rng) => min + rng() * (max - min)
export const kans = (p: number, rng: Rng) => rng() < p
export function schud<T>(a: readonly T[], rng: Rng): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}
export const neem = <T,>(a: readonly T[], n: number, rng: Rng) => schud(a, rng).slice(0, n)
export const rond = (x: number, d = 2) => Math.round(x * 10 ** d) / 10 ** d
/** Normaal verdeeld getal (Box-Muller). */
export const normaal = (rng: Rng) => Math.sqrt(-2 * Math.log(1 - rng())) * Math.cos(2 * Math.PI * rng())

/** Herhaal tot `ok` (zo vermijden we randgevallen zoals p vlak bij 0,05). */
export function tot<D>(maak: () => D, ok: (d: D) => boolean, max = 2000): D {
  for (let i = 0; i < max; i++) {
    let d: D
    try {
      d = maak()
    } catch {
      continue // te weinig verschillende afleiders e.d.: nieuwe poging
    }
    if (ok(d)) return d
  }
  throw new Error('geen geldige variant gevonden')
}

// ---------------------------------------------------------------- getallen
/** Vast aantal decimalen, decimale komma, echt minteken. */
export const dec = (x: number, d = 3) => {
  const s = Math.abs(x).toFixed(d)
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s.replace('.', ',')
}
/** Zonder overbodige nullen (12,50 → 12,5). */
export const nl = (x: number, d = 2) => {
  const s = String(Number(Math.abs(x).toFixed(d)))
  return (x < 0 && Number(s) !== 0 ? '−' : '') + s.replace('.', ',')
}
/** Groot getal met spatie als duizendtalscheiding (10 712). */
export const duizend = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
/** Een getal in KaTeX: komma als {,}, minteken als -. */
export const tex = (s: string) => s.replace(/,/g, '{,}').replace(/−/g, '-').replace(/ /g, '\\,')
/** Percentage met d decimalen (0,123 → "12,3 %", met een harde spatie). */
export const pct = (x: number, d = 0) => `${nl(x * 100, d)}\u00a0%`
/** p-waarde zoals SPSS ("Sig."): 3 decimalen, "<0,001" voor zeer kleine waarden. */
export const sig = (p: number) => (p < 0.0005 ? '<0,001' : dec(p, 3))
/** Terug naar een getal (voor tests die op de afgedrukte waarde steunen). */
export const lees = (s: string) => (s.trim().startsWith('<') ? 0 : Number(s.trim().replace('−', '-').replace(/\s/g, '').replace(',', '.')))
/** p-waarden vlak bij 0,05 geven onduidelijke vragen: vermijden. */
export const helder = (p: number) => p < 0.025 || p > 0.1

// ---------------------------------------------------------------- opties
export type Kandidaat = { tekst: string; waarom: string; sleutel?: string }

/** Het juiste antwoord plus de eerste drie afleiders die verschillen (van het juiste en van elkaar). */
export function vier(juist: { tekst: string; sleutel?: string }, fouten: Kandidaat[]): OpgaveOptie[] {
  const gezien = new Set([juist.tekst])
  const uit: OpgaveOptie[] = [{ tekst: juist.tekst, juist: true, sleutel: juist.sleutel }]
  for (const f of fouten) {
    if (uit.length >= 4) break
    if (gezien.has(f.tekst)) continue
    gezien.add(f.tekst)
    uit.push({ tekst: f.tekst, juist: false, waarom: f.waarom, sleutel: f.sleutel })
  }
  if (uit.length < 4) throw new Error(`te weinig afleiders voor ${juist.tekst}`)
  return uit
}
/** Numerieke opties oplopend (vaste volgorde). */
export const oplopend = (o: OpgaveOptie[], waarde: (x: OpgaveOptie) => number) => [...o].sort((a, b) => waarde(a) - waarde(b))

// ---------------------------------------------------------------- opgave
export type Meta = Omit<Generator, 'maak'>

/** Een generator met vaste metagegevens. */
export function generator(m: Meta, maak: (rng: Rng, m: Meta) => Deel): Generator {
  return { ...m, maak: (rng) => opgave(m, maak(rng, m)) }
}

/** Wat een generator per opgave invult; de rest komt uit de metagegevens. */
export type Deel = {
  variant: string
  stam: string
  opties: OpgaveOptie[]
  uitleg: string
  visual?: Opgave['visual']
  vasteVolgorde?: boolean
  label?: string
  /** andere sectie dan die van de generator (moet bestaan) */
  sectie?: string
  concepten?: string[]
  vaardigheid?: Vaardigheid
}

export function opgave(m: Meta, d: Deel): Opgave {
  const sectie = d.sectie ?? m.sectie
  return {
    id: `tbs:gen:${m.id}`,
    variant: d.variant,
    hoofdstuk: m.hoofdstuk,
    blok: m.blok ?? blokVan(m.hoofdstuk),
    vaardigheid: d.vaardigheid ?? m.vaardigheid,
    stam: d.stam,
    visual: d.visual,
    opties: d.opties,
    vasteVolgorde: d.vasteVolgorde,
    uitleg: d.uitleg,
    sectie,
    kop: sectieTitel(sectie),
    concepten: d.concepten ?? m.concepten,
    taal: 'nl',
    label: d.label ?? m.naam,
  }
}
