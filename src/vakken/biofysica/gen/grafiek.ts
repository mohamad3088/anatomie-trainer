// Grafiek-lezer: generatoren waarin de assen de valkuil zijn (EXAMENANALYSE_BIOFYSICA.md › vraagsoort 6). Elke grafiek is
// een eigen SVG (Plot in ui/Figuur.tsx); de waarheid volgt uit de getekende getallen. Kaart-id's bf:gen:gr-<naam>.
import { shuffle, type Rng } from '../../../lib/questions'
import { getal } from '../getal'
import type { Hfd, MkVraag, Optie, Plot } from '../types'

export type GrafiekMaak = Omit<MkVraag, 'sectie' | 'concept'>
export type GrafiekGen = { id: string; naam: string; hoofdstuk: Hfd; sectieKop: string; maak: (rng: Rng) => GrafiekMaak }

const kies = <T,>(rng: Rng, a: readonly T[]) => a[Math.floor(rng() * a.length)]
const LETTERS = 'abcdef'
const lijn = (f: (x: number) => number, a: number, b: number, n = 60): [number, number][] => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, f(x)] })
const opties = (rng: Rng, lijst: Omit<Optie, 'id'>[]): Optie[] => shuffle(lijst, rng).map((o, i) => ({ ...o, id: LETTERS[i] }))
const meta = (id: string, hoofdstuk: Hfd, bron: string) => ({ id: `bf:gen:gr-${id}`, hoofdstuk, vaardigheid: 'grafiek' as const, vraagsoort: 6, bron, vorm: 'mk' as const })

export const GRAFIEK_GENERATOREN: GrafiekGen[] = [
  {
    id: 'compliantie',
    naam: 'Compliantie: welke as?',
    hoofdstuk: 'H3',
    sectieKop: 'Transmurale druk en de wet van Laplace',
    maak: (rng) => {
      const vOpY = rng() < 0.5
      // twee rechte curven door de oorsprong: ΔV/ΔP = C_A en C_B (L/kPa)
      const CA = kies(rng, [0.1, 0.2, 0.3])
      let CB = kies(rng, [0.1, 0.2, 0.3, 0.4, 0.5])
      if (CB === CA) CB = CA + 0.2
      const Pmax = 4
      const punten = (C: number): [number, number][] => lijn((p) => C * p, 0, Pmax, 2).map(([p, v]) => (vOpY ? [p, v] : [v, p]))
      const vmax = Math.max(CA, CB) * Pmax
      const plot: Plot = {
        soort: 'plot',
        x: vOpY ? { label: 'transmurale druk P (kPa)', min: 0, max: Pmax } : { label: 'volume V (L)', min: 0, max: vmax },
        y: vOpY ? { label: 'volume V (L)', min: 0, max: vmax } : { label: 'transmurale druk P (kPa)', min: 0, max: Pmax },
        lijnen: [{ punten: punten(CA), label: 'A' }, { punten: punten(CB), label: 'B', stippel: true }],
      }
      const groot = CA > CB ? 'A' : 'B'
      const klein = groot === 'A' ? 'B' : 'A'
      return {
        ...meta('compliantie', 'H3', 'Z2 A7 en A22; H3 › Transmurale druk en de wet van Laplace'),
        oudExamen: '2023-2024 vraag 8 (compliantie, assen)',
        vraag: 'Twee longen A en B. Welke heeft de grootste compliantie?',
        figuur: plot,
        opties: opties(rng, [
          { tekst: `Long ${groot}`, juist: true, waarom: vOpY ? `V staat op de y-as: C = ΔV/ΔP is de helling, en ${groot} is het steilst.` : `P staat op de y-as: de helling is ΔP/ΔV = 1/C, dus de vlakste curve (${groot}) heeft de grootste C.` },
          { tekst: `Long ${klein}`, juist: false, waarom: vOpY ? 'Met V op de y-as is de steilste curve het meest rekbaar.' : 'Je las de steilste curve als de meest rekbare, maar hier staat P op de y-as: de helling is 1/C.', fout: vOpY ? undefined : 'compliantie-as-verwisseld' },
          { tekst: 'Even groot: beide curven gaan door de oorsprong', juist: false, waarom: 'Door de oorsprong gaan zegt niets over de helling.' },
        ]),
        valkuil: 'Welke grootheid staat op de verticale as?',
      }
    },
  },
  {
    id: 'golf',
    naam: 'Golf in x of in t',
    hoofdstuk: 'H5',
    sectieKop: 'Wat is een golf?',
    maak: (rng) => {
      const inX = rng() < 0.5
      const per = kies(rng, [0.5, 1, 2, 4])
      const A = kies(rng, [1, 2, 3])
      const plot: Plot = {
        soort: 'plot',
        x: inX ? { label: 'positie x (m)', min: 0, max: 2 * per } : { label: 'tijd t (s)', min: 0, max: 2 * per },
        y: { label: 'uitwijking y (cm)', min: -A - 0.5, max: A + 0.5 },
        lijnen: [{ punten: lijn((x) => A * Math.sin((2 * Math.PI * x) / per), 0, 2 * per, 120) }],
      }
      const juist = inX ? `λ = ${getal(per)} m` : `T = ${getal(per)} s`
      const andereAs = inX ? `T = ${getal(per)} s` : `λ = ${getal(per)} m`
      return {
        ...meta('golf', 'H5', 'H5 › Wat is een golf?; GRAFIEKEN golf-x en golf-t'),
        vraag: `Een harmonische golf. Wat lees je af uit deze grafiek?`,
        figuur: plot,
        opties: opties(rng, [
          { tekst: juist, juist: true, waarom: inX ? 'Een momentopname y(x): de afstand tussen twee toppen is de golflengte.' : 'De beweging van één punt y(t): de tijd tussen twee toppen is de periode.' },
          { tekst: andereAs, juist: false, waarom: inX ? 'Op de x-as staat een positie, geen tijd: dit is een momentopname, de periode lees je hier niet af.' : 'Op de x-as staat de tijd: dit is de trilling van één punt, de golflengte lees je hier niet af.', fout: 'plaats-tijd-as-verward' },
          { tekst: inX ? `λ = ${getal(per / 2)} m` : `T = ${getal(per / 2)} s`, juist: false, waarom: 'Dat is de afstand van een top tot een dal: een halve golf.' },
          { tekst: `A = ${getal(2 * A)} cm`, juist: false, waarom: 'De amplitude is de afstand van evenwicht tot top, niet van dal tot top.' },
        ]),
        valkuil: 'Staat er x of t op de horizontale as?',
      }
    },
  },
  {
    id: 'potentiaal-veld',
    naam: 'Potentiaal in een uniform veld',
    hoofdstuk: 'H6',
    sectieKop: 'Elektrische potentiële energie en potentiaal',
    maak: (rng) => {
      const V0 = kies(rng, [10, 20, 30, 40])
      const d = kies(rng, [0.1, 0.2, 0.5])
      const E = V0 / d
      const plot: Plot = { soort: 'plot', x: { label: 'positie x (m)', min: 0, max: d }, y: { label: 'potentiaal V (V)', min: 0, max: V0 * 1.1 }, lijnen: [{ punten: [[0, V0], [d, 0]] }] }
      return {
        ...meta('potentiaal-veld', 'H6', 'Z2 A16; H6 › Elektrische potentiële energie en potentiaal'),
        vraag: 'De potentiaal tussen twee platen van een condensator (uniform veld). Hoe groot is het elektrisch veld en in welke zin wijst het?',
        figuur: plot,
        opties: opties(rng, [
          { tekst: `${getal(E)} V/m, in de +x-zin`, juist: true, waarom: 'E = −ΔV/Δx: de potentiaal daalt in de +x-zin, het veld wijst van hoge naar lage potentiaal.' },
          { tekst: `${getal(E)} V/m, in de −x-zin`, juist: false, waarom: 'Het veld wijst naar dalende potentiaal, niet naar stijgende.', fout: 'tekenfout-potentiaal' },
          { tekst: `${getal(V0 * d)} V/m, in de +x-zin`, juist: false, waarom: 'E is ΔV gedeeld door de afstand, niet vermenigvuldigd.' },
          { tekst: '0 V/m: de potentiaal is nul aan de rechterplaat', juist: false, waarom: 'Het veld volgt uit de helling van V(x), niet uit de waarde van V.' },
        ]),
        valkuil: 'Het veld is de (negatieve) helling, niet de waarde van V.',
      }
    },
  },
  {
    id: 'spanning-rek',
    naam: 'Stijfheid uit een spanning-rekdiagram',
    hoofdstuk: 'H3',
    sectieKop: 'De wet van Hooke en het spanning-vervormingsdiagram',
    maak: (rng) => {
      const rekOpY = rng() < 0.4
      const EA = kies(rng, [20, 40, 80])
      const EB = kies(rng, [20, 40, 80].filter((x) => x !== EA))
      const max = 0.01
      const pts = (E: number): [number, number][] => [[0, 0], rekOpY ? [E * max * 1000, max] : [max, E * max * 1000]]
      const smax = Math.max(EA, EB) * max * 1000
      const plot: Plot = {
        soort: 'plot',
        x: rekOpY ? { label: 'spanning σ (MPa)', min: 0, max: smax } : { label: 'relatieve vervorming ε', min: 0, max: max },
        y: rekOpY ? { label: 'relatieve vervorming ε', min: 0, max: max } : { label: 'spanning σ (MPa)', min: 0, max: smax },
        lijnen: [{ punten: pts(EA), label: 'A' }, { punten: pts(EB), label: 'B', stippel: true }],
      }
      const stijf = EA > EB ? 'A' : 'B'
      return {
        ...meta('spanning-rek', 'H3', 'H3 › Spanning en vervorming; GRAFIEKEN spanning-vervorming'),
        vraag: 'Twee materialen A en B in het elastische gebied. Welk materiaal heeft de grootste modulus van Young?',
        figuur: plot,
        opties: opties(rng, [
          { tekst: `Materiaal ${stijf}`, juist: true, waarom: rekOpY ? 'Hier staat ε op de y-as: de helling is 1/E, dus de vlakste lijn is het stijfst.' : 'E = σ/ε is de helling met σ op de y-as: de steilste lijn is het stijfst.' },
          { tekst: `Materiaal ${stijf === 'A' ? 'B' : 'A'}`, juist: false, waarom: rekOpY ? 'Je nam de steilste lijn, maar met ε op de y-as is de helling 1/E.' : 'De minst steile lijn vervormt het meest per MPa: minder stijf.' },
          { tekst: 'Niet te bepalen zonder de breukspanning', juist: false, waarom: 'De modulus is de helling in het elastische gebied; de breukspanning heb je daarvoor niet nodig.' },
        ]),
        valkuil: 'Welke grootheid staat op de y-as?',
      }
    },
  },
]
