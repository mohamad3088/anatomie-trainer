// Generatoren van de trainer 'functiecurves'. Elke generator: (rng, moeilijkheid) => Opgave, kaart-id bl:gen:<naam>.
// De waarheid komt uit model.ts (snijpunt van de curves) en data/ (interventies en begrippen met hun sectie).
import { eis, kies, mc, metHerkansing, nl, schud } from '../basis'
import type { Beeld, Generator, MCAntwoord, Moeilijkheid, Opgave, Rng } from '../types'
import { kaartId } from '../types'
import { BEGRIPPEN } from './data/begrippen'
import { INTERVENTIE, INTERVENTIES, type Interventie } from './data/interventies'
import {
  CARDIAAL, COMBO_NORMAAL, NORMAAL, VASCULAIR, handtekening, snijpunt, toestandVan, verandering,
  type CardiaalStand, type Combo, type Punt, type Richting, type VasculairStand,
} from './model'

const TRAINER = 'functiecurves' as const
const LETTERS = ['A', 'B', 'C', 'D', 'E']
const hoofd = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// --------------------------------------------------------------------------------------------------------------
// Beeld: de curves en de gelabelde punten (serialiseerbaar). Getekend door ui/Functiegrafiek.tsx.

export type FcPunt = { label: string; rap: number; co: number; controle: boolean }
export type FcBeeld = Beeld & {
  soort: 'functiecurves'
  /** contractiliteit per getekende cardiale curve */
  cardiaal: number[]
  /** [MSFP, RVR] per getekende vasculaire curve */
  vasculair: number[][]
  punten: FcPunt[]
  xMax: number
  yMax: number
}

/** Plotmaten in pixels (zelfde als de tekening) voor de afstandscontrole tussen punten. */
export const PLOT = { xMin: -2, breedte: 300, hoogte: 210 }
export function pixelAfstand(a: Punt, b: Punt, xMax: number, yMax: number) {
  const dx = ((a.rap - b.rap) / (xMax - PLOT.xMin)) * PLOT.breedte
  const dy = ((a.co - b.co) / yMax) * PLOT.hoogte
  return Math.hypot(dx, dy)
}
export const MIN_AFSTAND = { label: 26, ander: 14 }

const richtingTekst = (r: Richting) => (r === 'gelijk' ? 'blijft ± gelijk' : r)

// --------------------------------------------------------------------------------------------------------------
// Benoemde fout voor een punt (of een beschrijving) dat bij een andere combinatie van curves hoort.

function foutVoorCombo(d: Combo, k: Combo, I: Interventie, punt = true): string {
  if (handtekening(d) === handtekening(COMBO_NORMAAL)) return `${punt ? 'Dat is de controle (het oude snijpunt): bij' : 'Bij'} ${I.naam} verschuift wel een curve. ${hoofd(I.cardiaal !== 'normaal' ? I.cardiaalWaarom : I.vasculairWaarom)}.`
  const delen: string[] = []
  const dc = CARDIAAL[d.cardiaal].richting
  const kc = CARDIAAL[k.cardiaal].richting
  if (dc !== kc) {
    if (kc === 0) delen.push(`Bij ${I.naam} verschuift de cardiale curve niet. ${hoofd(I.cardiaalWaarom)}.`)
    else if (dc === 0) delen.push(`Je vergat de cardiale curve. ${hoofd(I.cardiaalWaarom)}.`)
    else delen.push(`De cardiale curve gaat de verkeerde kant op. ${hoofd(I.cardiaalWaarom)}.`)
  }
  const dv = VASCULAIR[d.vasculair]
  const kv = VASCULAIR[k.vasculair]
  if (dv.schuif !== kv.schuif || dv.draai !== kv.draai) {
    if (kv.schuif === 0 && kv.draai === 0) delen.push(`Bij ${I.naam} verschuift de vasculaire curve niet. ${hoofd(I.vasculairWaarom)}.`)
    else if (dv.schuif === 0 && dv.draai === 0) delen.push(`Je vergat de vasculaire curve. ${hoofd(I.vasculairWaarom)}.`)
    else if (dv.schuif === kv.schuif) {
      if (kv.draai === 0) delen.push(`Een rotatie (arteriolaire tonus) hoort hier niet bij. ${hoofd(I.vasculairWaarom)}.`)
      else if (dv.draai === 0) delen.push(`Je vergat de rotatie van de vasculaire curve. ${hoofd(I.vasculairWaarom)}.`)
      else delen.push(`De vasculaire curve draait de verkeerde kant op. ${hoofd(I.vasculairWaarom)}.`)
    } else if (kv.schuif !== 0 && dv.schuif === 0) delen.push(`Rotatie in plaats van parallelle verschuiving. ${hoofd(I.vasculairWaarom)}.`)
    else if (kv.schuif === 0 && dv.schuif !== 0) delen.push(`Parallelle verschuiving in plaats van rotatie. ${hoofd(I.vasculairWaarom)}.`)
    else delen.push(`De vasculaire curve verschuift de verkeerde kant op. ${hoofd(I.vasculairWaarom)}.`)
  }
  return delen.join(' ')
}

/** Beschrijving van een verschuiving zonder grootte (twee combo's met dezelfde handtekening krijgen dezelfde tekst). */
export function beschrijf(k: Combo): string {
  const c = CARDIAAL[k.cardiaal].richting
  const v = VASCULAIR[k.vasculair]
  const delen: string[] = []
  if (c > 0) delen.push('cardiale curve omhoog')
  if (c < 0) delen.push('cardiale curve omlaag')
  if (v.schuif > 0 && v.draai > 0) delen.push('vasculaire curve naar rechts en steiler')
  else if (v.schuif > 0) delen.push('vasculaire curve parallel naar rechts')
  else if (v.schuif < 0) delen.push('vasculaire curve parallel naar links')
  else if (v.draai > 0) delen.push('vasculaire curve draait omhoog (MSFP gelijk)')
  else if (v.draai < 0) delen.push('vasculaire curve draait omlaag (MSFP gelijk)')
  return delen.length ? hoofd(delen.join(' en ')) : 'Geen van beide curves verschuift'
}

function uitlegVoor(I: Interventie, p: Punt, label?: string): string {
  const waar = label ? `Het nieuwe snijpunt (punt ${label})` : 'Het nieuwe snijpunt'
  return `${hoofd(I.cardiaalWaarom)}; ${I.vasculairWaarom}. ${waar} ligt in dit model bij CO ≈ ${nl(p.co, 1)} l/min en RAP ≈ ${nl(p.rap, 1)} mmHg (controle: 5 l/min bij 2 mmHg).${I.noot ? `\n\n${I.noot}` : ''}`
}

const poolVoor = (m: Moeilijkheid, ids?: string[]) => (ids?.length ? ids.map((id) => INTERVENTIE[id]).filter(Boolean) : INTERVENTIES.filter((i) => i.niveau <= m))

// --------------------------------------------------------------------------------------------------------------
// 1. Naar welk gelabeld punt schuift het snijpunt?

const CARD_STANDEN = Object.keys(CARDIAAL) as CardiaalStand[]
const VAS_STANDEN = Object.keys(VASCULAIR) as VasculairStand[]
const vasSig = (v: VasculairStand) => `${VASCULAIR[v].schuif}|${VASCULAIR[v].draai}`

export function maakSnijpunt(rng: Rng, m: Moeilijkheid, ids?: string[]): Opgave {
  const pool = poolVoor(m, ids)
  return metHerkansing(() => {
    const I = kies(pool, rng)
    const k: Combo = { cardiaal: I.cardiaal, vasculair: I.vasculair }
    const extraCard = CARD_STANDEN.filter((c) => CARDIAAL[c].richting !== 0 && CARDIAAL[c].richting !== CARDIAAL[k.cardiaal].richting)
    const extraVas = VAS_STANDEN.filter((v) => v !== 'normaal' && vasSig(v) !== vasSig(k.vasculair))
    // basis: één extra curve; examen: één extra van elke soort
    const welke = m === 3 ? ['c', 'v'] : m === 2 ? (rng() < 0.5 ? ['c', 'v'] : [kies(['c', 'v'], rng)]) : [kies(['c', 'v'], rng)]
    const kaarten = [...new Set<CardiaalStand>(['normaal', k.cardiaal, ...(welke.includes('c') ? [kies(extraCard, rng)] : [])])]
    const vaten = [...new Set<VasculairStand>(['normaal', k.vasculair, ...(welke.includes('v') ? [kies(extraVas, rng)] : [])])]
    const raster = kaarten.flatMap((c) => vaten.map((v) => ({ combo: { cardiaal: c, vasculair: v } as Combo, p: snijpunt(toestandVan({ cardiaal: c, vasculair: v })) })))
    const isK = (x: Combo) => x.cardiaal === k.cardiaal && x.vasculair === k.vasculair
    const isN = (x: Combo) => x.cardiaal === 'normaal' && x.vasculair === 'normaal'
    const juist = raster.find((r) => isK(r.combo))!
    const controle = raster.find((r) => isN(r.combo))!
    const aantalAfleiders = m === 3 ? 3 : 2
    const kandidaten = schud(raster.filter((r) => !isK(r.combo) && !isN(r.combo) && handtekening(r.combo) !== handtekening(k)), rng)
    const yMax = Math.min(14, Math.max(8, Math.ceil(Math.max(...raster.map((r) => r.p.co)) + 1.5)))
    const xMax = Math.max(10, Math.ceil(Math.max(...vaten.map((v) => VASCULAIR[v].msfp)) + 1))
    const gekozen = [juist, controle]
    for (const r of kandidaten) {
      if (gekozen.length >= aantalAfleiders + 2) break
      if (r.p.co > yMax - 0.3) continue
      if (gekozen.every((g) => pixelAfstand(g.p, r.p, xMax, yMax) >= MIN_AFSTAND.label)) gekozen.push(r)
    }
    eis(gekozen.length === aantalAfleiders + 2)
    eis(pixelAfstand(juist.p, controle.p, xMax, yMax) >= MIN_AFSTAND.label)
    // een gelabeld punt mag niet samenvallen met een ongelabelde kruising
    for (const g of gekozen) for (const r of raster) if (!gekozen.includes(r)) eis(pixelAfstand(g.p, r.p, xMax, yMax) >= MIN_AFSTAND.ander)
    const volgorde = [...gekozen].sort((a, b) => a.p.rap - b.p.rap || a.p.co - b.p.co)
    const label = (r: (typeof raster)[number]) => LETTERS[volgorde.indexOf(r)]
    const punten: FcPunt[] = volgorde.map((r) => ({ label: label(r), rap: Math.round(r.p.rap * 1000) / 1000, co: Math.round(r.p.co * 1000) / 1000, controle: r === controle }))
    const beeld: FcBeeld = {
      soort: 'functiecurves',
      cardiaal: kaarten.map((c) => CARDIAAL[c].c),
      vasculair: vaten.map((v) => [VASCULAIR[v].msfp, VASCULAIR[v].rvr]),
      punten, xMax, yMax,
    }
    const antwoord: MCAntwoord = {
      vorm: 'mc',
      opties: volgorde.map((r) => (r === juist ? { tekst: `Punt ${label(r)}` } : { tekst: `Punt ${label(r)}`, fout: foutVoorCombo(r.combo, k, I) })),
      juist: volgorde.indexOf(juist),
    }
    return {
      id: kaartId('fc-snijpunt'), trainer: TRAINER, concept: 'functiecurve-snijpunt',
      vraag: `${I.situatie}\n\nPunt ${label(controle)} is de controle (steady state: CO ≈ 5 l/min bij RAP ≈ 2 mmHg). Naar welk punt schuift het snijpunt van de cardiale en de vasculaire functiecurve?`,
      beeld, uitleg: uitlegVoor(I, juist.p, label(juist)), sectie: I.sectie, vaardigheid: 'grafiek', moeilijkheid: m, ...antwoord,
    }
  })
}

// --------------------------------------------------------------------------------------------------------------
// 2. Wat gebeurt er met CO en RAP?

const RICHTINGEN: Richting[] = ['stijgt', 'daalt', 'gelijk']
const comboTekst = (co: Richting, rap: Richting) => `CO ${richtingTekst(co)}, RAP ${richtingTekst(rap)}`
const omgekeerd = (r: Richting): Richting => (r === 'stijgt' ? 'daalt' : r === 'daalt' ? 'stijgt' : 'stijgt')

export function maakCoRap(rng: Rng, m: Moeilijkheid, ids?: string[]): Opgave {
  const pool = poolVoor(m, ids).filter((i) => i.verwacht)
  return metHerkansing(() => {
    const I = kies(pool, rng)
    const k: Combo = { cardiaal: I.cardiaal, vasculair: I.vasculair }
    // examenniveau: HFrEF na maanden ook vergeleken met de acute fase (gedeeltelijk gecompenseerde CO)
    const tegenAcuut = I.id === 'hfref-maanden' && m === 3 && rng() < 0.5
    const van = tegenAcuut ? toestandVan({ cardiaal: 'lager', vasculair: 'normaal' }) : NORMAAL
    const juist = tegenAcuut ? verandering(van, toestandVan(k)) : I.verwacht!
    const p = snijpunt(toestandVan(k))
    const reden = tegenAcuut
      ? 'De vochtretentie schuift de vasculaire curve naar rechts op de lage, vlakke cardiale curve: de CO herstelt gedeeltelijk, maar de RAP stijgt fors.'
      : `${hoofd(I.cardiaalWaarom)}; ${I.vasculairWaarom}.`
    const fout = (co: Richting, rap: Richting) => {
      const delen: string[] = []
      if (co !== juist.co) delen.push(`de CO ${richtingTekst(juist.co)} (niet: ${richtingTekst(co)})`)
      if (rap !== juist.rap) delen.push(`de RAP ${richtingTekst(juist.rap)} (niet: ${richtingTekst(rap)})`)
      return `${hoofd(delen.join(' en '))}. ${reden}`
    }
    const alle = RICHTINGEN.flatMap((co) => RICHTINGEN.map((rap) => ({ co, rap }))).filter((x) => x.co !== juist.co || x.rap !== juist.rap)
    const eerst = [
      { co: juist.co, rap: omgekeerd(juist.rap) },
      { co: omgekeerd(juist.co), rap: juist.rap },
      { co: omgekeerd(juist.co), rap: omgekeerd(juist.rap) },
    ]
    const volgorde = [...schud(eerst, rng), ...schud(alle, rng)].filter((x) => x.co !== juist.co || x.rap !== juist.rap)
    // HFrEF na maanden tegenover normaal: "CO blijft ± gelijk" is verdedigbaar (Z2: "(bijna) normaal"), dus geen afleider
    const bruikbaar = volgorde.filter((x) => !(I.id === 'hfref-maanden' && !tegenAcuut && x.co === 'gelijk' && x.rap === 'stijgt'))
    const antwoord = mc(comboTekst(juist.co, juist.rap), bruikbaar.map((x) => ({ tekst: comboTekst(x.co, x.rap), fout: fout(x.co, x.rap) })), rng)
    const beeld: FcBeeld | undefined = m === 1
      ? { soort: 'functiecurves', cardiaal: [1], vasculair: [[NORMAAL.msfp, NORMAAL.rvr]], punten: [{ label: 'A', rap: 2, co: 5, controle: true }], xMax: 10, yMax: 8 }
      : undefined
    const vraag = tegenAcuut
      ? `${I.situatie}\n\nWat is er gebeurd met de CO en de RAP vergeleken met de acute fase van het hartfalen (vóór de vochtretentie)?`
      : `${I.situatie}\n\nWat gebeurt er met de cardiac output (CO) en de rechteratriumdruk (RAP) in de nieuwe steady state, vergeleken met de controle?`
    return {
      id: kaartId('fc-co-rap'), trainer: TRAINER, concept: 'functiecurve-co-rap',
      vraag, ...(beeld ? { beeld } : {}),
      uitleg: tegenAcuut ? `${reden} In dit model: CO ≈ ${nl(snijpunt(van).co, 1)} → ${nl(p.co, 1)} l/min, RAP ≈ ${nl(snijpunt(van).rap, 1)} → ${nl(p.rap, 1)} mmHg.${I.noot ? `\n\n${I.noot}` : ''}` : uitlegVoor(I, p),
      sectie: I.sectie, vaardigheid: 'redeneren', moeilijkheid: m, ...antwoord,
    }
  })
}

// --------------------------------------------------------------------------------------------------------------
// 3. Welke curve verschuift, en hoe?

const CANON_CARD: CardiaalStand[] = ['normaal', 'hoger', 'lager']
const CANON_VAS: VasculairStand[] = ['normaal', 'rechts', 'links', 'omhoog', 'omlaag', 'rechtsSteil']

export function maakVerschuiving(rng: Rng, m: Moeilijkheid, ids?: string[]): Opgave {
  const pool = poolVoor(m, ids)
  return metHerkansing(() => {
    const I = kies(pool, rng)
    const k: Combo = { cardiaal: I.cardiaal, vasculair: I.vasculair }
    const zelfde = (d: Combo) => handtekening(d) === handtekening(k)
    const rest = CANON_CARD.flatMap((c) => CANON_VAS.map((v) => ({ cardiaal: c, vasculair: v }) as Combo)).filter((d) => !zelfde(d))
    // eerst de verwarbare: één curve juist, de andere fout of vergeten
    const dichtbij = rest.filter((d) => CARDIAAL[d.cardiaal].richting === CARDIAAL[k.cardiaal].richting || vasSig(d.vasculair) === vasSig(k.vasculair))
    const lijst = [...schud(dichtbij, rng).slice(0, 2), ...schud(rest, rng)]
    const antwoord = mc(beschrijf(k), lijst.map((d) => ({ tekst: beschrijf(d), fout: foutVoorCombo(d, k, I, false) })), rng)
    return {
      id: kaartId('fc-verschuiving'), trainer: TRAINER, concept: 'functiecurve-verschuiving',
      vraag: `${I.situatie}\n\nWelke verschuiving van de cardiale en de vasculaire functiecurve past hierbij?`,
      uitleg: uitlegVoor(I, snijpunt(toestandVan(k))), sectie: I.sectie, vaardigheid: 'redeneren', moeilijkheid: m, ...antwoord,
    }
  })
}

// --------------------------------------------------------------------------------------------------------------
// 4. Begrippen: assen, normaalwaarden, MSFP, plateau, helling, Starling bij longoedeem.

export function maakBegrip(rng: Rng, m: Moeilijkheid, ids?: string[]): Opgave {
  const pool = ids?.length ? BEGRIPPEN.filter((b) => ids.includes(b.id)) : BEGRIPPEN.filter((b) => b.niveau <= m)
  return metHerkansing(() => {
    const b = kies(pool, rng)
    const antwoord = mc(b.juist, schud(b.fouten, rng), rng)
    return {
      id: kaartId('fc-begrippen'), trainer: TRAINER, concept: 'functiecurve-begrippen',
      vraag: b.vraag, uitleg: b.uitleg, sectie: b.sectie, vaardigheid: 'feit', moeilijkheid: m, ...antwoord,
    }
  })
}

export const GENERATOREN: Generator[] = [
  { naam: 'fc-snijpunt', trainer: TRAINER, concept: 'functiecurve-snijpunt', titel: 'Naar welk punt schuift het snijpunt?', sectie: 'bl7-cardiale-en-vasculaire-functiecurve-samen', maak: (rng, m) => maakSnijpunt(rng, m) },
  { naam: 'fc-co-rap', trainer: TRAINER, concept: 'functiecurve-co-rap', titel: 'Wat gebeurt er met CO en RAP?', sectie: 'bl7-cardiale-en-vasculaire-functiecurve-samen', maak: (rng, m) => maakCoRap(rng, m) },
  { naam: 'fc-verschuiving', trainer: TRAINER, concept: 'functiecurve-verschuiving', titel: 'Welke curve verschuift?', sectie: 'bl7-cardiale-en-vasculaire-functiecurve-samen', maak: (rng, m) => maakVerschuiving(rng, m) },
  { naam: 'fc-begrippen', trainer: TRAINER, concept: 'functiecurve-begrippen', titel: 'Assen, normaalwaarden en begrippen', sectie: 'bl7-de-vasculaire-functiecurve', maak: (rng, m) => maakBegrip(rng, m) },
]

// --------------------------------------------------------------------------------------------------------------
// ?instelling=<waarde> (van "maak een vergelijkbare vraag" bij oude examens)

export type Instelling = { generatoren: Generator[]; tekenen?: boolean }
const GROEPEN: Record<string, string[]> = {
  hfref: ['hfref-acuut', 'hfref-maanden', 'myocardinfarct'],
  hartfalen: ['hfref-acuut', 'hfref-maanden', 'myocardinfarct'],
  infarct: ['myocardinfarct'],
  bloeding: ['bloeding'],
  transfusie: ['transfusie'],
  inspanning: ['inspanning', 'koud-zwemmen'],
  orthostase: ['rechtstaan', 'liggen'],
  inotropie: ['positief-inotroop', 'negatief-inotroop'],
  venen: ['venoconstrictie', 'venodilatatie'],
  arteriolen: ['arteriolaire-dilatatie', 'arteriolaire-constrictie'],
}
const metPool = (g: Generator, maak: (rng: Rng, m: Moeilijkheid, ids?: string[]) => Opgave, ids: string[]): Generator => ({ ...g, maak: (rng, m) => maak(rng, m, ids) })

/** Aanvaarde waarden: zie AANVAARDE_INSTELLINGEN. Onbekend of leeg = alle generatoren. */
export function instelling(waarde: string | null | undefined): Instelling {
  const w = (waarde ?? '').trim().toLowerCase()
  const [snij, corap, versch, begrip] = GENERATOREN
  if (w === 'tekenen' || w === 'teken' || w === 'open') return { generatoren: GENERATOREN, tekenen: true }
  if (w === 'snijpunt' || w === 'punt') return { generatoren: [snij] }
  if (w === 'co-rap') return { generatoren: [corap] }
  if (w === 'verschuiving') return { generatoren: [versch] }
  if (w === 'begrippen' || w === 'starling') return { generatoren: [w === 'starling' ? metPool(begrip, maakBegrip, ['starling-longoedeem']) : begrip] }
  const ids = GROEPEN[w] ?? (INTERVENTIE[w] ? [w] : null)
  if (!ids) return { generatoren: GENERATOREN }
  const gens = [metPool(snij, maakSnijpunt, ids), metPool(versch, maakVerschuiving, ids)]
  if (ids.some((id) => INTERVENTIE[id].verwacht)) gens.splice(1, 0, metPool(corap, maakCoRap, ids.filter((id) => INTERVENTIE[id].verwacht)))
  return { generatoren: gens }
}
export const AANVAARDE_INSTELLINGEN = ['tekenen', 'snijpunt', 'co-rap', 'verschuiving', 'begrippen', 'starling', ...Object.keys(GROEPEN), ...INTERVENTIES.map((i) => i.id)]
