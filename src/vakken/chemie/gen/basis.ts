// Hulpmiddelen voor de chemiegeneratoren: toeval (alleen via rng), Nederlandse getallen, numerieke opties die
// ver genoeg uit elkaar liggen, en het opbouwen van de redeneringen (1 sluitend + 3 soorten afleiders).
import { shuffle, type Rng } from '../../../lib/questions'
import type { ChemHoofdstuk, Moeilijkheid, Opgave, Optie, Redenering, Vaardigheid } from '../types'

/** Een generator: `(rng, moeilijkheid) => Opgave`, waarheid in code. Id nooit hernoemen (voortgang). */
export type Generator = {
  id: string
  titel: string
  hoofdstuk: ChemHoofdstuk
  vaardigheid: Vaardigheid
  /** de belangrijkste sectie (de opgave zelf kan een andere sectie van hetzelfde hoofdstuk noemen) */
  sectie: string
  klassieker?: boolean
  maak: (rng: Rng, m: Moeilijkheid) => Opgave
}

export const kies = <T,>(a: readonly T[], rng: Rng): T => a[Math.floor(rng() * a.length)]
export const geheel = (min: number, max: number, rng: Rng) => min + Math.floor(rng() * (max - min + 1))
export const kans = (p: number, rng: Rng) => rng() < p
export const neem = <T,>(a: readonly T[], n: number, rng: Rng): T[] => shuffle([...a], rng).slice(0, n)

// ---------- getallen ----------
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' }
export const macht = (n: number) => String(n).split('').map((c) => SUP[c] ?? c).join('')

/** Wetenschappelijke notatie: 1,6·10⁻¹⁰ */
export function wet(x: number, cijfers = 3): string {
  if (x === 0) return '0'
  const a = Math.abs(x)
  let e = Math.floor(Math.log10(a))
  let m = Number((a / 10 ** e).toPrecision(cijfers))
  if (m >= 10) {
    m /= 10
    e += 1
  }
  const teken = x < 0 ? '−' : ''
  return m === 1 ? `${teken}10${macht(e)}` : `${teken}${String(m).replace('.', ',')}·10${macht(e)}`
}

/** Nederlands getal met hoogstens `cijfers` beduidende cijfers; heel groot of klein → wetenschappelijk. */
export function fmt(x: number, cijfers = 3): string {
  if (!Number.isFinite(x)) return '—'
  if (x === 0) return '0'
  const a = Math.abs(x)
  if (a >= 1e5 || a < 1e-3) return wet(x, cijfers)
  const dec = Math.max(0, cijfers - 1 - Math.floor(Math.log10(a)))
  let s = a.toFixed(Math.min(6, dec))
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '')
  return (x < 0 ? '−' : '') + s.replace('.', ',')
}
/** Een evenwichtsconstante of andere grootheid over veel ordes: gewoon getal tussen 0,01 en 10⁴, anders wetenschappelijk. */
export const kGetal = (x: number, cijfers = 2) => (Math.abs(x) >= 0.01 && Math.abs(x) < 1e4 ? fmt(x, cijfers) : wet(x, cijfers))
/** Een geheel getal met echt minteken (−482). */
export const heel = (x: number) => (x < 0 ? '−' : '') + String(Math.abs(Math.round(x)))
const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' }
/** Formule uit de data (H2O(l), CO2) met subscripts: H₂O(l), CO₂. */
export const formule = (t: string) => t.replace(/([A-Za-z)])(\d+)/g, (_, a: string, n: string) => a + n.split('').map((c) => SUB[c]).join(''))
/** Vast aantal decimalen, met komma: dec(7.4, 2) = "7,40" */
export const dec = (x: number, n: number) => (x < 0 ? '−' : '') + Math.abs(x).toFixed(n).replace('.', ',')
export const metTeken = (x: number, cijfers = 3) => (x > 0 ? '+' : '') + fmt(x, cijfers)
/** 10^-k als 1·10⁻ᵏ of een mantisse: concentratie in mol/L */
export const conc = (c: number) => `${fmt(c, 2)} mol/L`

// ---------- opties ----------
export type Fout = { waarde: number; misvatting: string; waarom: string }

/**
 * Vier numerieke opties (oplopend, zoals op het examen). Een afleider valt weg als hij te dicht bij een al gekozen
 * waarde ligt (`dichtbij`); tekorten worden aangevuld met factorfouten. Geeft null als er geen vier verschillende
 * opties te maken zijn (de generator probeert dan opnieuw).
 */
export function getalOpties(
  juist: number,
  fouten: Fout[],
  toon: (x: number) => string,
  rng: Rng,
  dichtbij: (a: number, b: number) => boolean = (a, b) => Math.abs(a - b) <= 0.08 * Math.max(Math.abs(a), Math.abs(b)),
  waaromJuist?: string,
): Optie[] {
  const uit: (Optie & { w: number })[] = [{ tekst: toon(juist), juist: true, w: juist, ...(waaromJuist ? { waarom: waaromJuist } : {}) }]
  const probeer = (f: Fout) => {
    if (uit.length >= 4 || !Number.isFinite(f.waarde)) return
    if (uit.some((o) => o.tekst === toon(f.waarde) || dichtbij(o.w, f.waarde))) return
    uit.push({ tekst: toon(f.waarde), juist: false, w: f.waarde, waarom: f.waarom, misvatting: f.misvatting })
  }
  fouten.forEach(probeer)
  for (const factor of shuffle([10, 0.1, 2, 0.5, 100, 0.01, 3, 1 / 3], rng))
    probeer({ waarde: juist * factor, misvatting: 'rekenfout-factor', waarom: `Deze waarde is ${factor >= 1 ? factor : '1/' + Math.round(1 / factor)} keer de juiste: een factor of macht van tien is misgelopen.` })
  if (uit.length < 4) throw new Error(`te weinig opties voor ${juist}`)
  return uit.sort((a, b) => a.w - b.w).map(({ w: _w, ...o }) => o)
}

/** Afleiders voor een pH-vraag als de eigen afleiders opraken: verschuif met vaste stappen. */
export function vulPH(fouten: Fout[], juist: number): Fout[] {
  return [...fouten, ...[1, -1, 2, -2, 0.5, -0.5, 3, -3].map((d) => ({ waarde: juist + d, misvatting: 'rekenfout-factor', waarom: `Dat is ${dec(Math.abs(d), 1)} pH-eenheid ${d > 0 ? 'te hoog' : 'te laag'}: één pH-eenheid is een factor 10 in [H₃O⁺]; kijk de macht van tien na.` }))]
}

/** Opties van een pH (of pOH, pI …): minstens `min` uit elkaar, `decimalen` decimalen, tussen −1 en 15. */
export const pHOpties = (juist: number, fouten: Fout[], rng: Rng, min = 0.3, decimalen = 2) =>
  getalOpties(juist, vulPH(fouten, juist).filter((f) => f.waarde > -1 && f.waarde < 15), (x) => dec(x, decimalen), rng, (a, b) => Math.abs(a - b) < min)

/** Tekstopties: de juiste plus afleiders (elk met misvatting en waarom). */
export function tekstOpties(juist: { tekst: string; waarom?: string }, fouten: { tekst: string; misvatting: string; waarom: string }[], n = 4): Optie[] {
  const uniek = fouten.filter((f, i) => f.tekst !== juist.tekst && fouten.findIndex((g) => g.tekst === f.tekst) === i).slice(0, n - 1)
  return [{ tekst: juist.tekst, juist: true, waarom: juist.waarom }, ...uniek.map((f) => ({ tekst: f.tekst, juist: false, waarom: f.waarom, misvatting: f.misvatting }))]
}

// ---------- redeneringen ----------
export type Afleider = { tekst: string; waarom: string }
/** 1 sluitende redenering + het juiste antwoord om de foute reden + fout in de laatste stap (+ verwisseld principe). */
export function redeneringen(sluitend: string, fouteReden: Afleider, laatsteStap: Afleider, verwisseld?: Afleider): Redenering[] {
  return [
    { tekst: sluitend, juist: true },
    { tekst: fouteReden.tekst, juist: false, soort: 'fouteReden', waarom: fouteReden.waarom },
    { tekst: laatsteStap.tekst, juist: false, soort: 'laatsteStap', waarom: laatsteStap.waarom },
    ...(verwisseld ? [{ tekst: verwisseld.tekst, juist: false, soort: 'verwisseld' as const, waarom: verwisseld.waarom }] : []),
  ]
}

export const rubriek = (...punten: string[]) => punten.map((tekst) => ({ tekst }))

/** Probeer een maakfunctie opnieuw als ze botst (bv. te weinig verschillende opties). */
export function metHerkansing<T>(maak: () => T, pogingen = 30): T {
  let laatste: unknown
  for (let i = 0; i < pogingen; i++) {
    try {
      return maak()
    } catch (e) {
      laatste = e
    }
  }
  throw laatste
}
