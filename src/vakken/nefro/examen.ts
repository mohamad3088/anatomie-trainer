// Proefexamen volgens EXAMENANALYSE.md: 1 open tekenvraag, 15 juist/fout met giscorrectie, 5 beeldvragen,
// 1 grote casus van 5 vragen en 9 kleine casussen/meerkeuzevragen (deze drie zonder giscorrectie).
import { shuffle, type Rng } from '../../lib/questions'
import { VRAGEN } from './kaarten'
import type { BronVraag } from './types'

export type Deel = 'open' | 'juistfout' | 'beeld' | 'groot' | 'klein'
export const DELEN: Deel[] = ['open', 'juistfout', 'beeld', 'groot', 'klein']
export const DEEL_LABEL: Record<Deel, string> = { open: 'Open tekenvraag', juistfout: 'Juist of fout', beeld: 'Beeldvragen', groot: 'Grote casus', klein: 'Kleine casussen en meerkeuze' }
export const AANTAL: Record<Deel, number> = { open: 1, juistfout: 15, beeld: 5, groot: 5, klein: 9 }

/** Punten op 20 per deel; de grote en kleine casussen tellen samen. */
export const VERDELINGEN = {
  '2026': { open: 1, juistfout: 5, beeld: 2, casus: 12 },
  '2025': { open: 2, juistfout: 5, beeld: 2, casus: 11 },
} as const
export type Verdeling = keyof typeof VERDELINGEN

export type NefroExamenConfig = { vak: 'nefro'; verdeling: Verdeling; duurMin: number; hoofdstukken: number[] }
export type ExamenItem = { deel: Deel; vraag: BronVraag }
const ZUURBASE = 10

// vragen per hoofdstuk H1–H12 op het huidige examen (EXAMENANALYSE.md §3): juist/fout en kleine casus
const GEWICHT: Record<'juistfout' | 'beeld' | 'klein', number[]> = {
  juistfout: [11, 2, 4, 4, 0, 6, 2, 5, 10, 6, 14, 0],
  beeld: [20, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  klein: [0, 2, 2, 1, 0, 3, 6, 4, 6, 4, 8, 3],
}

/** Trek `n` vragen zonder terugleggen; het hoofdstuk weegt zoals op het echte examen (nooit helemaal nul). */
function trek(pool: BronVraag[], n: number, gewicht: number[], rng: Rng, sleutel: (v: BronVraag) => string = (v) => v.id): BronVraag[] {
  const uit: BronVraag[] = []
  let rest = [...pool]
  while (uit.length < n && rest.length) {
    const perH = new Map<number, number>()
    for (const v of rest) perH.set(v.hoofdstuk, (perH.get(v.hoofdstuk) ?? 0) + 1)
    const w = rest.map((v) => ((gewicht[v.hoofdstuk - 1] || 0.5) / perH.get(v.hoofdstuk)!))
    let r = rng() * w.reduce((a, b) => a + b, 0)
    let i = 0
    while (i < rest.length - 1 && (r -= w[i]) > 0) i++
    const v = rest[i]
    uit.push(v)
    rest = rest.filter((x) => sleutel(x) !== sleutel(v))
  }
  return uit
}

export function bouwNefroExamen(cfg: NefroExamenConfig, rng: Rng): ExamenItem[] {
  const mag = VRAGEN.filter((v) => cfg.hoofdstukken.includes(v.hoofdstuk))
  const los = mag.filter((v) => !v.casusId)
  const items = (deel: Deel, l: BronVraag[]) => l.map((vraag) => ({ deel, vraag }))

  const open = shuffle(mag.filter((v) => v.type === 'open'), rng).slice(0, AANTAL.open)
  const jf = trek(los.filter((v) => v.type === 'juistfout'), AANTAL.juistfout, GEWICHT.juistfout, rng)
  // niet twee keer dezelfde figuur
  const beeld = trek(los.filter((v) => v.type === 'beeld'), AANTAL.beeld, GEWICHT.beeld, rng, (v) => v.figuur ?? v.id)

  const casussen = new Map<string, BronVraag[]>()
  for (const v of mag) if (v.casusId) casussen.set(v.casusId, [...(casussen.get(v.casusId) ?? []), v])
  // de grote casus op het examen begint bij de zuur-basestoornis (EXAMENANALYSE.md): alleen H10, met minstens 5 meerkeuzevragen
  const kandidaten = [...casussen.values()].filter((c) => c[0].hoofdstuk === ZUURBASE && c.filter((v) => v.type === 'mc').length >= AANTAL.groot)
  const grote = shuffle(kandidaten, rng)[0]?.filter((v) => v.type === 'mc').slice(0, AANTAL.groot) ?? []

  // kleine casussen: telkens de eerste vraag van een andere casus, aangevuld met losse meerkeuze- en rekenvragen
  const eersten = [...casussen].filter(([id]) => id !== grote[0]?.casusId).map(([, c]) => c[0])
  const uitCasus = trek(eersten, 6, GEWICHT.klein, rng)
  const losseMc = trek(los.filter((v) => v.type === 'mc' || v.type === 'reken'), AANTAL.klein - uitCasus.length, GEWICHT.klein, rng)

  return [...items('open', open), ...items('juistfout', jf), ...items('beeld', beeld), ...items('groot', grote), ...items('klein', shuffle([...uitCasus, ...losseMc], rng))]
}

export type Antwoord = { deel: Deel; juist: boolean; blanco: boolean; /** open vraag: aandeel van het modelantwoord (0–1) */ aandeel?: number }
export type Score = { open: number; juistfout: number; beeld: number; casus: number; totaal: number; max: Record<'open' | 'juistfout' | 'beeld' | 'casus', number> }

const rond = (x: number) => Math.round(x * 100) / 100

/** Juist/fout: +1 juist, −1 fout, blanco 0, onder nul wordt 0. De rest zonder giscorrectie. */
export function score(antw: Antwoord[], verdeling: Verdeling): Score {
  const v = VERDELINGEN[verdeling]
  const van = (...d: Deel[]) => antw.filter((a) => d.includes(a.deel))
  const fractie = (l: Antwoord[]) => (l.length ? l.filter((a) => a.juist).length / l.length : 0)
  const jf = van('juistfout')
  const netto = jf.reduce((n, a) => n + (a.blanco ? 0 : a.juist ? 1 : -1), 0)
  // een deel zonder vragen (beperkte hoofdstukkeuze) telt niet mee in het maximum
  const max = { open: van('open').length ? v.open : 0, juistfout: jf.length ? v.juistfout : 0, beeld: van('beeld').length ? v.beeld : 0, casus: van('groot', 'klein').length ? v.casus : 0 }
  const open = (van('open')[0]?.aandeel ?? 0) * max.open
  const juistfout = jf.length ? (Math.max(0, netto) / jf.length) * max.juistfout : 0
  const beeld = fractie(van('beeld')) * max.beeld
  const casus = fractie(van('groot', 'klein')) * max.casus
  const som = max.open + max.juistfout + max.beeld + max.casus
  return { open: rond(open), juistfout: rond(juistfout), beeld: rond(beeld), casus: rond(casus), totaal: som ? Math.round(((open + juistfout + beeld + casus) / som) * 200) / 10 : 0, max }
}

export const DEELPUNTEN_UITLEG: Record<Deel, string> = {
  open: 'zelf nakijken na het indienen',
  juistfout: 'juist +1 · fout −1 · blanco 0',
  beeld: 'geen giscorrectie: niets openlaten',
  groot: 'geen giscorrectie: niets openlaten',
  klein: 'geen giscorrectie: niets openlaten',
}
