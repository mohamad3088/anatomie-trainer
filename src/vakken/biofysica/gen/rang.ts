// Rangschiktrainer: 4–6 configuraties als eigen SVG (ui/Figuur.tsx); je sleept ze in volgorde en markeert gelijke
// waarden met "=". De waarheid komt uit fysica.ts. Gelijke waarden zijn bedoeld (bv. de amplitude doet er niet toe).
// Kaart-id's: bf:rang:<naam> (alleen logs, geen FSRS). Generator toevoegen = object in RANGSCHIK; gen.test.ts draait
// ze over 300 seeds.
import { shuffle, type Rng } from '../../../lib/questions'
import { cirkelOpp, coulomb, decibel, intensiteit, ROLFACTOR, rolSnelheid, snaarSnelheid, staandeFrequentie, stromingsweerstand, type Roller } from '../fysica'
import { getal } from '../getal'
import type { Hfd, RangItem, RangVraag } from '../types'

const kies = <T,>(rng: Rng, a: readonly T[]) => a[Math.floor(rng() * a.length)]
const geheel = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1))
const LET = 'ABCDEF'
/** Gelijk binnen afronding (waarden die fysisch gelijk zijn). */
export const gelijkWaarde = (a: number, b: number) => Math.abs(a - b) <= 1e-6 * Math.max(Math.abs(a), Math.abs(b), 1e-30)

export type RangMaak = Omit<RangVraag, 'sectie' | 'concept'>
export type Rangschik = { id: string; naam: string; hoofdstuk: Hfd; sectieKop: string; maak: (rng: Rng) => RangMaak }

const meta = (id: string, hoofdstuk: Hfd, bron: string) => ({ id: `bf:rang:${id}`, hoofdstuk, vaardigheid: 'rangschikken' as const, vraagsoort: 3, bron })
const qTekst = (q: number) => `${q > 0 ? '+' : '−'}${Math.abs(q) === 1 ? '' : Math.abs(q)}q`

export const RANGSCHIK: Rangschik[] = [
  {
    id: 'staande-golven',
    naam: 'Staande golven op een snaar',
    hoofdstuk: 'H5',
    sectieKop: 'Superpositie, reflectie en staande golven',
    maak: (rng) => {
      // zelfde snaar (μ) en spankracht: zelfde v; f = n v/(2l). De amplitude speelt geen rol (Z2 A5).
      const v = snaarSnelheid(100, 0.01)
      const aantal = geheel(rng, 4, 6)
      const items: RangItem[] = []
      const gezien = new Set<string>()
      while (items.length < aantal) {
        const n = geheel(rng, 1, 4)
        const l = kies(rng, [0.4, 0.6, 0.8, 1.2])
        const A = kies(rng, [0.5, 1, 1.5])
        const sleutel = `${n}-${l}-${A}`
        if (gezien.has(sleutel)) continue
        gezien.add(sleutel)
        items.push({ id: LET[items.length], label: `l = ${getal(l * 100)} cm`, figuur: { soort: 'snaar', n, lengte: l, amplitude: A }, waarde: staandeFrequentie(n, v, l) })
      }
      return {
        ...meta('staande-golven', 'H5', 'Z2 A5; H5 › Superpositie, reflectie en staande golven'),
        vorm: 'rang',
        oudExamen: '2024-2025 januari vraag 5',
        vraag: 'Zelfde snaar en zelfde spankracht; alleen de lengte en de amplitude verschillen. Rangschik de frequenties van groot naar klein.',
        items,
        aflopend: true,
        grootheid: 'frequentie',
        uitleg: 'Gelijke μ en F_T geven dezelfde golfsnelheid v = √(F_T/μ). Tel de buiken n: f_n = n·v/(2l), dus rangschik volgens n/l. De amplitude bepaalt hoe hard, niet hoe snel de snaar trilt.',
      }
    },
  },
  {
    id: 'ladingen-driehoek',
    naam: 'Ladingen op een driehoek',
    hoofdstuk: 'H6',
    sectieKop: 'Herhaling: elektrische kracht, veld en veldlijnen',
    maak: (rng) => {
      // Gelijkzijdige driehoek met zijde 1; kracht op de lading +q bovenaan door de twee ladingen onderaan (vectorsom).
      const aantal = geheel(rng, 4, 5)
      const items: RangItem[] = []
      const gezien = new Set<string>()
      const opties = [-2, -1, 1, 2]
      const top = { x: 0.5, y: Math.sqrt(3) / 2 }
      while (items.length < aantal) {
        const q1 = kies(rng, opties)
        const q2 = kies(rng, opties)
        if (gezien.has(`${q1},${q2}`)) continue
        gezien.add(`${q1},${q2}`)
        const bron = [{ x: 0, y: 0, q: q1 }, { x: 1, y: 0, q: q2 }]
        let Fx = 0
        let Fy = 0
        for (const b of bron) {
          const dx = top.x - b.x
          const dy = top.y - b.y
          const r = Math.hypot(dx, dy)
          const F = coulomb(1, b.q, r) * Math.sign(b.q) // > 0 = afstotend (van b weg)
          Fx += (F * dx) / r
          Fy += (F * dy) / r
        }
        items.push({ id: LET[items.length], label: `${qTekst(q1)} en ${qTekst(q2)}`, figuur: { soort: 'ladingen', ladingen: [...bron, { x: top.x, y: top.y, q: 1 }], punt: top }, waarde: Math.hypot(Fx, Fy) })
      }
      return {
        ...meta('ladingen-driehoek', 'H6', 'oud examen 2024-2025 januari vraag 8; H6 › Herhaling: elektrische kracht, veld en veldlijnen'),
        vorm: 'rang',
        vraag: 'Telkens een lading +q bovenaan een gelijkzijdige driehoek en twee ladingen onderaan. Rangschik de grootte van de nettokracht op de bovenste lading van groot naar klein.',
        items,
        aflopend: true,
        grootheid: 'nettokracht',
        uitleg: 'Teken per lading de kracht (afstoten bij gelijke tekens, aantrekken bij tegengestelde) en tel ze als vectoren op: bij gelijke ladingen heffen de horizontale componenten elkaar op, bij tegengestelde de verticale. Wie de groottes gewoon optelt, rangschikt fout.',
      }
    },
  },
  {
    id: 'compliantie',
    naam: 'Compliantie uit een V–P- of P–V-curve',
    hoofdstuk: 'H3',
    sectieKop: 'Transmurale druk en de wet van Laplace',
    maak: (rng) => {
      // C = ΔV/ΔP. V op de y-as: C = helling. P op de y-as: C = 1/helling (de as is de valkuil, Z2 A7 en A22).
      const vOpY = rng() < 0.5
      const hellingen = shuffle([0.3, 0.6, 1, 1.6, 2.5, 1], rng).slice(0, geheel(rng, 4, 5))
      const items: RangItem[] = hellingen.map((h, i) => ({ id: LET[i], label: `curve ${LET[i]}`, figuur: { soort: 'curve', helling: h, afstandX: vOpY }, waarde: vOpY ? h : 1 / h }))
      return {
        ...meta('compliantie', 'H3', 'Z2 A7 en A22; H3 › Transmurale druk en de wet van Laplace'),
        vorm: 'rang',
        vraag: `Volume-drukcurven van ${items.length} longen (${vOpY ? 'V op de verticale as, P op de horizontale' : 'P op de verticale as, V op de horizontale'}). Rangschik de compliantie van groot naar klein.`,
        items,
        aflopend: true,
        grootheid: 'compliantie',
        uitleg: vOpY ? 'Met V op de y-as is de compliantie C = ΔV/ΔP de helling: de steilste curve is het meest rekbaar.' : 'Met P op de y-as is de helling ΔP/ΔV = 1/C: de vlakste curve heeft de grootste compliantie. Kijk altijd eerst welke grootheid op welke as staat.',
      }
    },
  },
  {
    id: 'buizen',
    naam: 'Stroming in buizen',
    hoofdstuk: 'H4',
    sectieKop: 'Viscositeit en de wet van Hagen-Poiseuille',
    maak: (rng) => {
      const parallel = rng() < 0.5
      const aantal = geheel(rng, 4, 5)
      const diam = shuffle([1, 1.5, 2, 2.5, 3, 2], rng).slice(0, aantal)
      if (parallel) {
        // parallelle buizen met dezelfde lengte en drukval: Q = ΔP/R_s ∝ a⁴ (Poiseuille)
        const items: RangItem[] = diam.map((d, i) => ({ id: LET[i], label: `d = ${getal(d)} mm`, figuur: { soort: 'buis', diameters: [d] }, waarde: 1 / stromingsweerstand(1e-3, 1, d / 2000) }))
        return {
          ...meta('buizen', 'H4', 'Z2 A6 en A18; H4 › Viscositeit en de wet van Hagen-Poiseuille'),
          vorm: 'rang',
          vraag: 'Buizen met dezelfde lengte en dezelfde drukval, gevuld met dezelfde viskeuze vloeistof. Rangschik het debiet van groot naar klein.',
          items,
          aflopend: true,
          grootheid: 'debiet',
          uitleg: 'Poiseuille: Q = ΔP·πa⁴/(8ηL). Bij gelijke ΔP, η en L telt alleen de straal, tot de vierde macht: een tweemaal bredere buis geeft 16 keer meer debiet.',
        }
      }
      // één buis met delen van verschillende diameter in serie: v ∝ 1/A (continuïteit)
      const items: RangItem[] = diam.map((d, i) => ({ id: LET[i], label: `deel ${LET[i]}: d = ${getal(d)} cm`, figuur: { soort: 'buis', diameters: diam, label: LET[i] }, waarde: 1 / cirkelOpp(d / 2) }))
      return {
        ...meta('buizen', 'H4', 'Z2 A12; H4 › Stromende fluïda: continuïteit'),
        vorm: 'rang',
        vraag: 'Eén buis met delen van verschillende diameter, onsamendrukbare vloeistof. Rangschik de stroomsnelheid in de delen van groot naar klein.',
        items,
        aflopend: true,
        grootheid: 'stroomsnelheid',
        uitleg: 'Continuïteit: A₁v₁ = A₂v₂. Het debiet is overal gelijk, dus v ∝ 1/A ∝ 1/d²: in het smalste deel stroomt het snelst. Gelijke diameters geven gelijke snelheden.',
      }
    },
  },
  {
    id: 'rollen',
    naam: 'Rollende voorwerpen op een helling',
    hoofdstuk: 'H2',
    sectieKop: 'Wie is het eerst beneden?',
    maak: (rng) => {
      const pool: Roller[] = ['ring', 'holleCilinder', 'holleBol', 'volleCilinder', 'schijf', 'volleBol', 'blok']
      const gekozen = shuffle(pool, rng).slice(0, geheel(rng, 4, 6))
      const NAAM: Record<Roller, string> = { ring: 'hoepel (ring)', holleCilinder: 'holle cilinder', holleBol: 'holle bol', volleCilinder: 'volle cilinder', schijf: 'schijf', volleBol: 'volle bol', blok: 'blok (glijdt zonder wrijving)' }
      const items: RangItem[] = gekozen.map((r, i) => ({ id: LET[i], label: NAAM[r], figuur: { soort: 'rol', voorwerp: r }, waarde: rolSnelheid(1, ROLFACTOR[r]) }))
      return {
        ...meta('rollen', 'H2', 'Z2 C3; oefeningen les H2; H2 › Rollen zonder slippen'),
        vorm: 'rang',
        vraag: 'Alle voorwerpen starten uit rust op dezelfde hoogte en rollen zonder slippen (of glijden zonder wrijving) naar beneden (massa en straal mogen verschillen). Rangschik de snelheid onderaan van groot naar klein.',
        items,
        aflopend: true,
        grootheid: 'snelheid onderaan',
        uitleg: 'Energiebehoud: mgh = ½mv² + ½Iω² met v = Rω, dus v = √(2gh/(1 + I/mR²)). Massa en straal vallen weg; alleen de vorm (I/mR²) telt. Hoe meer massa ver van de as, hoe meer energie in rotatie en hoe trager. Volle cilinder en schijf zijn even snel, net als hoepel en holle cilinder.',
      }
    },
  },
  {
    id: 'geluidsbronnen',
    naam: 'Geluidsniveau van bronnen',
    hoofdstuk: 'H5',
    sectieKop: 'Geluidsgolven',
    maak: (rng) => {
      const aantal = geheel(rng, 4, 5)
      const items: RangItem[] = []
      const gezien = new Set<string>()
      while (items.length < aantal) {
        const n = kies(rng, [1, 2, 4, 10])
        const R = kies(rng, [1, 2, 4])
        const P = kies(rng, [1e-3, 1e-2])
        const k = `${n}-${R}-${P}`
        if (gezien.has(k)) continue
        gezien.add(k)
        items.push({ id: LET[items.length], label: `${n} × ${getal(P * 1000)} mW op ${R} m`, figuur: { soort: 'bron', aantal: n, afstand: R, vermogen: P }, waarde: decibel((n * P) / (4 * Math.PI * R * R)) || decibel(n * intensiteit(P, R)) })
      }
      return {
        ...meta('geluidsbronnen', 'H5', 'H5 › Geluidsgolven (intensiteit en decibel); werkzitting H5'),
        vorm: 'rang',
        vraag: 'Puntbronnen die gelijkmatig in alle richtingen uitstralen. Rangschik het geluidsniveau (dB) bij de luisteraar van groot naar klein.',
        items,
        aflopend: true,
        grootheid: 'geluidsniveau',
        uitleg: 'Intensiteiten tellen op, decibels niet: n bronnen geven I = n·P/(4πR²). Dubbele afstand = vier keer minder intensiteit = −6 dB; dubbel zoveel bronnen = +3 dB; tienmaal = +10 dB.',
      }
    },
  },
]

/** De juiste volgorde (ids) en welke items gelijk zijn aan hun voorganger. */
export function juisteVolgorde(v: Pick<RangVraag, 'items' | 'aflopend'>): { volgorde: string[]; gelijkNa: Set<string> } {
  const s = [...v.items].sort((a, b) => (v.aflopend ? b.waarde - a.waarde : a.waarde - b.waarde))
  const gelijkNa = new Set<string>()
  for (let i = 1; i < s.length; i++) if (gelijkWaarde(s[i].waarde, s[i - 1].waarde)) gelijkNa.add(s[i].id)
  return { volgorde: s.map((x) => x.id), gelijkNa }
}

/** Juist als de waarden in jouw volgorde (niet-strikt) dalen/stijgen en je "=" precies bij gelijke buren zet. */
export function beoordeelRang(v: Pick<RangVraag, 'items' | 'aflopend'>, volgorde: string[], gelijk: Set<string>): { juist: boolean; fouteParen: number } {
  const w = new Map(v.items.map((x) => [x.id, x.waarde]))
  let fout = 0
  for (let i = 1; i < volgorde.length; i++) {
    const a = w.get(volgorde[i - 1])!
    const b = w.get(volgorde[i])!
    const isGelijk = gelijkWaarde(a, b)
    const richting = isGelijk || (v.aflopend ? a > b : a < b)
    if (!richting || isGelijk !== gelijk.has(volgorde[i])) fout++
  }
  return { juist: fout === 0, fouteParen: fout }
}
