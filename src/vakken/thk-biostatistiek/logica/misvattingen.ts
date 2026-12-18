// Misvattingen (H4–H7): stellingen uit de stellingenpools (data/stellingen.json) over p-waarde, significant tegenover
// relevant, "je bewijst nooit iets", BI-interpretatie, SD tegenover SE en invloedrijke observaties in een 2 × 2-tabel.
// Twee vormen: "klopt dit?" (één stelling, juist of fout) en "welke is fout?" (1 fout + 3 juist, nooit twee bijna-
// spiegelstellingen samen). Getest in logica.test.ts.
import { isSpiegel } from '../kaarten'
import type { StellingPool } from '../schema'
import { schudMet } from './basis'

export type Thema = { id: string; naam: string; pools: string[] }
export const THEMAS: Thema[] = [
  { id: 'p', naam: 'De p-waarde', pools: ['h4-st-pwaarde', 'h5-st-pwaarde'] },
  { id: 'bewijs', naam: 'Je bewijst nooit iets', pools: ['h4-st-geenbewijs', 'h6-st-bewijs', 'h6-st-equivalentie'] },
  { id: 'relevant', naam: 'Significant tegenover relevant', pools: ['h6-st-relevantie', 'h11-st-significant'] },
  { id: 'bi', naam: 'Het betrouwbaarheidsinterval', pools: ['h5-st-bi-interpretatie', 'h5-st-dualiteit'] },
  { id: 'fouten', naam: 'Type I- en type II-fout, meervoudig toetsen', pools: ['h6-st-typefouten', 'h6-st-alfa', 'h6-st-meervoudig'] },
  { id: 'sdse', naam: 'Standaardafwijking tegenover standaardfout', pools: ['h5-st-sd-se'] },
  { id: 'invloed', naam: 'Kruistabellen: toetskeuze en invloedrijke observaties', pools: ['h7-st-cmh-toetskeuze'] },
]

/** Stellingen over invloedrijke observaties in een kruistabel: het antwoord steunt op een niet-bevestigde
 *  reconstructie (Z3 › Beslissingen die ik zelf nam). Krijgen het label "antwoord onzeker". */
export const isOnzeker = (tekst: string) => /invloedrijk/i.test(tekst) && /(2 × 2|kruistabel)/i.test(tekst)

export type Stelling = { pool: string; tekst: string; juist: boolean; waarom?: string; sectie: string; kop: string; hoofdstuk: number; onzeker: boolean; teControleren: boolean }
export function stellingenVan(pools: StellingPool[]): Stelling[] {
  return pools.flatMap((p) => [
    ...p.juist.map((t) => ({ pool: p.id, tekst: t, juist: true, sectie: p.sectie, kop: p.kop, hoofdstuk: p.hoofdstuk, onzeker: isOnzeker(t), teControleren: !!p.teControleren })),
    ...p.fout.map((f) => ({ pool: p.id, tekst: f.tekst, juist: false, waarom: f.waarom, sectie: p.sectie, kop: p.kop, hoofdstuk: p.hoofdstuk, onzeker: isOnzeker(f.tekst), teControleren: !!p.teControleren })),
  ])
}

/** Een reeks "klopt dit?": geschud, en twee opeenvolgende stellingen zijn nooit bijna elkaars spiegel. */
export function juistFoutReeks(alle: Stelling[], rng: () => number, aantal = 15): Stelling[] {
  const rest = schudMet(alle, rng)
  const uit: Stelling[] = []
  while (uit.length < aantal && rest.length) {
    const vorige = uit[uit.length - 1]
    let i = rest.findIndex((s) => !vorige || !isSpiegel(s.tekst, vorige.tekst))
    if (i < 0) i = 0
    uit.push(rest.splice(i, 1)[0])
  }
  return uit
}

export type WelkeFout = { pool: StellingPool; fout: { tekst: string; waarom: string }; juist: string[] }
/** "Welke is fout?": 1 foute en 3 juiste stellingen uit dezelfde pool, geen twee bijna-spiegels samen (null als dat niet lukt). */
export function welkeFout(pool: StellingPool, rng: () => number): WelkeFout | null {
  for (let poging = 0; poging < 60; poging++) {
    const fout = pool.fout[Math.floor(rng() * pool.fout.length)]
    const juist = schudMet(pool.juist, rng).slice(0, 3)
    const teksten = [fout.tekst, ...juist]
    if (teksten.every((a, i) => teksten.every((b, j) => j <= i || !isSpiegel(a, b)))) return { pool, fout, juist }
  }
  return null
}
