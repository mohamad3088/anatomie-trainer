// Stellingenmotor: elke stelling is data. De juiste versie neemt in elk vak het eerste
// alternatief; een foute versie wisselt precies één vak. De waarheid komt dus uit de data.

import { REGULATOREN } from './data/regeling'
import type { Rng } from '../../lib/questions'

export type Stelling = {
  sleutel: string
  sectie: string
  bron: string
  /** Vaste tekststukken; tussen deel i en i+1 zit vak i. */
  delen: string[]
  vakken: string[][]
  tag?: string
}

export function leesStelling(sectie: string, ruw: string): Stelling {
  let tekst = ruw.trim()
  let tag: string | undefined
  const m = tekst.match(/\s#([\w-]+)$/)
  if (m) {
    tag = m[1]
    tekst = tekst.slice(0, m.index).trim()
  }
  const delen: string[] = []
  const vakken: string[][] = []
  let laatste = 0
  // een vak is [a|b|…]; vierkante haken zonder | (bv. [Ca²⁺]) horen bij de tekst
  for (const v of tekst.matchAll(/\[((?:[^[\]|]|\[[^\]|]*\])+(?:\|(?:[^[\]|]|\[[^\]|]*\])+)+)\]/g)) {
    delen.push(tekst.slice(laatste, v.index))
    vakken.push(v[1].split('|'))
    laatste = v.index + v[0].length
  }
  delen.push(tekst.slice(laatste))
  return { sleutel: hash(sectie + '|' + ruw), sectie, bron: ruw, delen, vakken, tag }
}

export function hash(s: string): string {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return (h >>> 0).toString(36)
}

const hoofdletter = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const zin = (s: Stelling, keuzes: number[] = []) => hoofdletter(s.delen.reduce((t, deel, i) => t + deel + (i < s.vakken.length ? s.vakken[i][keuzes[i] ?? 0] : ''), ''))

export const waar = (s: Stelling) => zin(s)

/** Foute versie met precies één gewisseld vak. */
export function onwaar(s: Stelling, rng: Rng): { tekst: string; vak: number; alternatief: number } {
  const vak = Math.floor(rng() * s.vakken.length)
  const alternatief = 1 + Math.floor(rng() * (s.vakken[vak].length - 1))
  const keuzes: number[] = []
  keuzes[vak] = alternatief
  return { tekst: zin(s, keuzes), vak, alternatief }
}

const modules = import.meta.glob<{ default: Record<string, string[]> }>('./data/stellingen-*.ts', { eager: true })

const uitData = Object.values(modules).flatMap((m) => Object.entries(m.default).flatMap(([sectie, lijst]) => lijst.map((r) => leesStelling(sectie, r))))

const uitRegulatie = REGULATOREN.map((r) =>
  leesStelling(r.sectie, `${r.stof} ${r.effect > 0 ? '[activeert|remt]' : '[remt|activeert]'} ${r.doel}. #regeling`),
)

// hetzelfde feit mag maar één keer voorkomen (anders staat het twee keer tussen de opties)
export const STELLINGEN: Stelling[] = [
  ...new Map([...uitData, ...uitRegulatie].filter((s) => s.vakken.length > 0).map((s) => [waar(s).toLowerCase().trim(), s])).values(),
]

export const MISVATTING_LABEL: Record<string, string> = {
  hydrofoob: 'Hydrofoob effect: de entropie van het water omkeren',
  disulfide: 'Rol van disulfidebruggen verkeerd inschatten',
  'entropie-systeem': 'Denkt dat de entropie van het systeem altijd moet stijgen',
  'dG-snelheid': 'Denkt dat ΔG iets zegt over de snelheid',
  'dG0-dG': 'Verwart ΔG°′ met ΔG′',
  'steady-state': 'Verwart steady state met evenwicht',
  'enzym-dG': 'Denkt dat een enzym ΔG of het evenwicht verandert',
  'km-affiniteit': 'Draait het verband tussen Km en affiniteit om',
  'km-enzym': 'Verwart het effect van de enzymconcentratie op Km, Vmax en kcat',
  inhibitie: 'Verwisselt de soorten inhibitie',
  energierijk: 'Verkeerd begrip van “energierijke binding”',
  regeling: 'Verwisselt activator en remmer',
  f26bp: 'Regeling via fructose-2,6-bisfosfaat omgedraaid',
  fermentatie: 'Verwart fermentatie met (anaerobe) ademhaling',
  pdh: 'Regeling van PDH omgedraaid',
  'cac-co2': 'Herkomst van de CO₂ in de citroenzuurcyclus',
  cyanide: 'Werking van remmers van de elektronentransportketen',
  ontkoppelaar: 'Effect van ontkoppelaars',
  shuttle: 'Verwisselt de shuttles',
  ran: 'Ran-GTP-gradiënt omgedraaid',
  proofreading: 'Richting van de proeflees-activiteit',
  herstel: 'Verwisselt de DNA-herstelmechanismen',
}
