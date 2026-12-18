// Gedeelde hulpjes voor de generatoren van Preventieve mondzorg: alleen `rng` voor toeval.
import { shuffle, type Rng } from '../../../lib/questions'
import type { PmzVisual } from '../types'

export type GenOptie = { tekst: string; juist?: boolean; waarom?: string }

export type Opgave = {
  vraag: string
  /** uitleg bij het juiste antwoord */
  uitleg: string
  /** precies 5 verschillende opties, precies 1 juist; elke foute optie heeft een `waarom` */
  opties: GenOptie[]
  /** 1–2 concepttags (voor FSRS per concept) */
  concepten: string[]
  sectie: string
  bron: string
  visual?: PmzVisual
  teControleren?: string
  /** gegevens waarmee de test de uitkomst onafhankelijk narekent */
  meta?: Record<string, unknown>
}

export type Generator = {
  /** `pm:gen:<naam>` of `pm:zp:<vorm>`: nooit hernoemen */
  id: string
  titel: string
  hoofdstuk: number
  /** standaardsectie (de opgave zelf kan een preciezere geven) */
  sectie: string
  /** alle concepttags die deze generator kan geven */
  concepten: string[]
  maak: (rng: Rng) => Opgave
}

export const pick = <T,>(l: readonly T[], rng: Rng): T => l[Math.floor(rng() * l.length)]
export const int = (a: number, b: number, rng: Rng) => a + Math.floor(rng() * (b - a + 1))
export const kans = (p: number, rng: Rng) => rng() < p
/** Nederlands getal: komma, overbodige nullen weg, duizendtallen met een punt. */
export function getal(x: number, d = 2): string {
  const [geheel, deel] = x.toFixed(d).split('.')
  const g = geheel.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  const rest = (deel ?? '').replace(/0+$/, '')
  return rest ? `${g},${rest}` : g
}

/** 1 juiste + de eerste 4 verschillende foute opties, geschud. Te weinig = fout (de herkansing probeert opnieuw). */
export function vijf(juist: GenOptie, fouten: GenOptie[], rng: Rng): GenOptie[] {
  const gezien = new Set([juist.tekst])
  const uniek = fouten.filter((f) => !gezien.has(f.tekst) && (gezien.add(f.tekst), true)).slice(0, 4)
  if (uniek.length < 4) throw new Error(`te weinig verschillende foute opties bij "${juist.tekst}"`)
  if (uniek.some((f) => !f.waarom)) throw new Error('een foute optie zonder waarom')
  return shuffle([{ ...juist, juist: true }, ...uniek.map((f) => ({ ...f, juist: false }))], rng)
}

/** Botsende getallen of te weinig afleiders: probeer opnieuw met nieuwe getallen (zoals bij oncologie). */
export const metHerkansing = (g: Generator): Generator => ({
  ...g,
  maak: (rng) => {
    for (let i = 0; i < 60; i++) {
      try {
        return g.maak(rng)
      } catch {
        // nieuwe getallen
      }
    }
    return g.maak(rng)
  },
})
