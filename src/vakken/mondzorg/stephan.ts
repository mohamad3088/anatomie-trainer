// Schematisch model van de Stephan-curve over een hele dag (pagina /pmz/stephan en generator pm:gen:stephan).
// Uit de samenvatting: elke inname = 20 à 30 minuten onder pH 5,5 (H5 · Reken mee met Lucas; Hoeveel of hoe vaak?),
// laagste punt rond pH 5, binnen enkele minuten (H4 · De Stephan-curve), kritische pH glazuur 5,5 en worteldentine
// 6,2–6,7, water en kaas geven geen zuuraanval (H5 · Andere factoren). Een tweede inname terwijl de pH nog laag is,
// verlengt de dip (stacking): de tijd onder 5,5 is de vereniging van de intervallen.
// SCHEMATISCH (teControleren): de factoren voor kleverig (×1,5), 's nachts zonder speeksel (×2, zo komt Lucas' dag uit
// op ± 4 uur zoals in H5) en hyposialie (×1,5) zijn geen getallen uit de samenvatting, alleen de richting ("langer").
import type { Inname, InnameSoort } from './types'

export const KRITISCH_GLAZUUR = 5.5
export const KRITISCH_DENTINE = 6.2
export const RUST_PH = 6.8
export const DAG = 24 * 60

export type Model = { minutenPerInname: number; hyposialie?: boolean }
export const FACTOR = { kleverig: 1.5, nacht: 2, hyposialie: 1.5 } as const
export const MODEL_SCHEMATISCH = 'Schematisch model: de verlenging door kleverig voedsel, de nacht en hyposialie is een schatting (de samenvatting zegt alleen "langer").'

/** Geeft deze inname een zuuraanval? Water en kaas niet. */
export const zuur = (s: InnameSoort) => s !== 'water' && s !== 'kaas'

/** Minuten onder pH 5,5 voor één inname, los van de andere. */
export function duur(i: Inname, m: Model): number {
  if (!zuur(i.soort)) return 0
  let d = m.minutenPerInname
  if (i.soort === 'kleverig') d *= FACTOR.kleverig
  if (i.nacht) d *= FACTOR.nacht
  if (m.hyposialie) d *= FACTOR.hyposialie
  return d
}

/** De intervallen onder pH 5,5, samengevoegd waar ze overlappen (stacking). */
export function intervallen(innames: Inname[], m: Model): [number, number][] {
  const l = innames.filter((i) => zuur(i.soort)).map((i) => [i.tijd, i.tijd + duur(i, m)] as [number, number]).sort((a, b) => a[0] - b[0])
  const uit: [number, number][] = []
  for (const [a, b] of l) {
    const laatste = uit[uit.length - 1]
    if (laatste && a <= laatste[1]) laatste[1] = Math.max(laatste[1], b)
    else uit.push([a, b])
  }
  return uit
}

export const minutenOnder = (innames: Inname[], m: Model) => intervallen(innames, m).reduce((s, [a, b]) => s + (b - a), 0)

/** Aantal aparte zuuraanvallen (innames die in een lopende dip vallen, tellen niet apart). */
export const aanvallen = (innames: Inname[], m: Model) => intervallen(innames, m).length

const DIEPTE: Record<InnameSoort, number> = { suiker: 5.0, kleverig: 4.8, drank: 5.0, maaltijd: 5.1, water: RUST_PH, kaas: RUST_PH }

/** pH van één inname, dt minuten erna (snelle daling in 3 minuten, traag herstel). */
function enkel(dt: number, i: Inname, m: Model): number {
  const d = duur(i, m)
  if (!d || dt < 0) return RUST_PH
  const laag = DIEPTE[i.soort] - (m.hyposialie ? 0.2 : 0)
  if (dt <= 3) return RUST_PH - ((RUST_PH - laag) * dt) / 3
  if (dt <= d) return laag + ((KRITISCH_GLAZUUR - laag) * (dt - 3)) / (d - 3)
  if (dt <= 1.8 * d) return KRITISCH_GLAZUUR + ((RUST_PH - KRITISCH_GLAZUUR) * (dt - d)) / (0.8 * d)
  return RUST_PH
}

/** De curve als punten [minuut, pH]; overlappende dips nemen het minimum (de pH zakt niet verder dan de diepste). */
export function curve(innames: Inname[], m: Model, stap = 2): [number, number][] {
  const pts: [number, number][] = []
  for (let t = 0; t <= DAG; t += stap) {
    let ph = RUST_PH
    for (const i of innames) ph = Math.min(ph, enkel(t - i.tijd, i, m))
    // binnen een samengevoegd interval blijft de pH onder 5,5
    if (ph >= KRITISCH_GLAZUUR && intervallen(innames, m).some(([a, b]) => t > a && t < b)) ph = KRITISCH_GLAZUUR - 0.05
    pts.push([t, ph])
  }
  return pts
}

export const uur = (t: number) => `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(Math.round(t % 60)).padStart(2, '0')}`
export function duurTekst(min: number): string {
  const r = Math.round(min)
  const u = Math.floor(r / 60), mm = r % 60
  return u ? `${u} u${mm ? ` ${mm} min` : ''}` : `${mm} min`
}

/** Lucas' dag uit H5 (7 momenten; 16:30 "(tussendoortje)" telt in de les niet mee). */
export const LUCAS: Inname[] = [
  { tijd: 7 * 60, soort: 'suiker', label: 'melk en koekje' },
  { tijd: 9 * 60 + 30, soort: 'drank', label: 'appelsap' },
  { tijd: 12 * 60, soort: 'maaltijd', label: 'middagmaal' },
  { tijd: 13 * 60, soort: 'suiker', label: 'rozijntjes' },
  { tijd: 15 * 60, soort: 'drank', label: 'fruitsapje' },
  { tijd: 18 * 60, soort: 'maaltijd', label: 'avondmaal' },
  { tijd: 19 * 60 + 30, soort: 'drank', label: 'flesje appelsap in bed', nacht: true },
]

/** n innames gelijk verdeeld tussen 7:00 en 21:00. */
export function verdeeld(n: number, soort: InnameSoort = 'suiker'): Inname[] {
  if (n <= 0) return []
  if (n === 1) return [{ tijd: 12 * 60, soort }]
  return Array.from({ length: n }, (_, k) => ({ tijd: Math.round(7 * 60 + (k * 14 * 60) / (n - 1)), soort }))
}
