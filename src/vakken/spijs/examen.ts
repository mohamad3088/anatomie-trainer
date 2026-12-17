// Proefexamen: samenstelling en score (zuivere functies, getest in examen.test.ts).
// Verdeling per hoofdstuk = de SCHATTING uit EXAMENANALYSE_ZL_SPIJS.md (§2.2, afgerond tot 50); minima per
// vaardigheid uit §2.3 (± 15 beeld, minstens 7 NIET, ± 4 getal). Betwiste en nog te controleren vragen en
// "toon antwoord"-kaarten doen nooit mee.
import { shuffle, type Rng } from '../../lib/questions'
import { DOCENTEN, docentVan } from './inhoud'
import type { SpijsSpec } from './kaarten'
import type { Vaardigheid } from './types'

/** vragen per hoofdstuk op 50 (schatting uit de examenanalyse) */
export const VERDELING_50: Record<number, number> = { 1: 3, 2: 1, 3: 2, 4: 1, 5: 2, 6: 2, 7: 1, 8: 4, 9: 2, 10: 2, 11: 0, 12: 1, 13: 3, 14: 0, 15: 3, 16: 3, 17: 2, 18: 3, 19: 2, 20: 4, 21: 1, 22: 2, 23: 2, 24: 4 }
/** minima per vaardigheid op 50 (schatting) */
export const MINIMA_50: Partial<Record<Vaardigheid, number>> = { beeld: 15, niet: 7, getal: 4 }

export type Straf = 0 | 0.25 | 0.3333
export const STRAF_LABEL: Record<string, string> = { '0.3333': '+1 / −1/3 / 0 (giscorrectie)', '0.25': '+1 / −1/4 / 0', '0': '+1 / 0 / 0 (geen giscorrectie)' }

export type ExamenConfig = { vak: 'spijs'; preset: string; aantal: number; minuten: number; straf: Straf; hoofdstukken: number[] | null }
export type Preset = { id: string; naam: string; uitleg: string; aantal: number; minuten: number; hoofdstukken: number[] | null }
const H = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i)
export const PRESETS: Preset[] = [
  { id: 'examen', naam: 'Volledig proefexamen', uitleg: '50 vragen in 3 uur, verdeling per hoofdstuk zoals op het examen (schatting).', aantal: 50, minuten: 180, hoofdstukken: null },
  { id: 'kort', naam: 'Kort', uitleg: '20 vragen in 72 minuten, dezelfde verhouding.', aantal: 20, minuten: 72, hoofdstukken: null },
  { id: 'laleman', naam: 'Laleman (lever)', uitleg: 'H16–H19 en H22: interpreteren en casussen.', aantal: 20, minuten: 72, hoofdstukken: [16, 17, 18, 19, 22] },
  { id: 'dhoore', naam: "D'Hoore (chirurgie)", uitleg: 'H6–H12: beslissen en behandelen.', aantal: 20, minuten: 72, hoofdstukken: H(6, 12) },
  { id: 'beeld', naam: 'Beelden (Konijn, Roskams, De Hertogh)', uitleg: 'H13, H15, H20, H24: herkennen.', aantal: 20, minuten: 72, hoofdstukken: [13, 15, 20, 24] },
  { id: 'tack-topal', naam: 'Tack en Topal', uitleg: 'H1–H5, H21, H23.', aantal: 20, minuten: 72, hoofdstukken: [1, 2, 3, 4, 5, 21, 23] },
]

/** mag een kaart in een proefexamen? (meerkeuze met één zeker antwoord, nagekeken, figuur verklapt niets) */
export const examenWaardig = (s: SpijsSpec, isKaart: (s: SpijsSpec) => boolean) =>
  s.herkomst !== 'concept' && !s.betwist && !s.teControleren && !s.beeldVerklapt && s.nr >= 1 && !isKaart(s)

/** quota per hoofdstuk voor `aantal` vragen (grootste-rest-methode op VERDELING_50, beperkt tot `hoofdstukken`) */
export function quota(aantal: number, hoofdstukken: number[] | null): Map<number, number> {
  const basis = Object.entries(VERDELING_50).map(([h, n]) => [Number(h), n] as [number, number]).filter(([h]) => !hoofdstukken || hoofdstukken.includes(h))
  let som = basis.reduce((a, [, n]) => a + n, 0)
  // een selectie zonder gewicht (bv. alleen H11/H14): gelijk verdelen
  const gewicht = som ? basis : basis.map(([h]) => [h, 1] as [number, number])
  som = gewicht.reduce((a, [, n]) => a + n, 0)
  const ruw = gewicht.map(([h, n]) => ({ h, x: (aantal * n) / som }))
  const uit = new Map(ruw.map((r) => [r.h, Math.floor(r.x)]))
  let rest = aantal - [...uit.values()].reduce((a, b) => a + b, 0)
  for (const r of [...ruw].sort((a, b) => (b.x % 1) - (a.x % 1) || a.h - b.h)) { if (rest <= 0) break; uit.set(r.h, uit.get(r.h)! + 1); rest-- }
  return uit
}

export type Samenstelling = { vragen: SpijsSpec[]; tekort: { h: number; gevraagd: number; gevonden: number }[]; minima: Partial<Record<Vaardigheid, { doel: number; gehaald: number }>> }

/**
 * Kies `aantal` vragen: per hoofdstuk het quotum, binnen een hoofdstuk eerst de vaardigheden die hun minimum nog
 * niet halen, nooit twee keer hetzelfde concept (tenzij het hoofdstuk anders leeg blijft). Een hoofdstuk zonder genoeg
 * vragen: aanvullen bij dezelfde docent, dan uit de rest. Het tekort wordt gemeld.
 */
export function stelSamen(pool: readonly SpijsSpec[], aantal: number, hoofdstukken: number[] | null, rng: Rng): Samenstelling {
  const q = quota(aantal, hoofdstukken)
  const minima = Object.fromEntries(Object.entries(MINIMA_50).map(([v, n]) => [v, Math.round((n! * aantal) / 50)])) as Partial<Record<Vaardigheid, number>>
  const geteld: Partial<Record<Vaardigheid, number>> = {}
  const gekozen: SpijsSpec[] = []
  const ids = new Set<string>()
  const concepten = new Set<string>()
  const binnen = pool.filter((s) => !hoofdstukken || hoofdstukken.includes(s.nr))
  const nodig = (v: Vaardigheid | '') => !!v && (minima[v] ?? 0) > (geteld[v] ?? 0)
  const neem = (s: SpijsSpec) => { gekozen.push(s); ids.add(s.id); concepten.add(s.concept); if (s.vaardigheid) geteld[s.vaardigheid] = (geteld[s.vaardigheid] ?? 0) + 1 }
  /** beste kandidaat: nieuw concept, dan een vaardigheid die nog tekort heeft */
  const kies = (kand: SpijsSpec[]) => {
    const vrij = kand.filter((s) => !ids.has(s.id))
    if (!vrij.length) return null
    const rang = (s: SpijsSpec) => (concepten.has(s.concept) ? 2 : 0) + (nodig(s.vaardigheid) ? 0 : 1)
    const gesorteerd = shuffle(vrij, rng).sort((a, b) => rang(a) - rang(b))
    return gesorteerd[0]
  }
  const tekort: Samenstelling['tekort'] = []
  const perH = new Map<number, SpijsSpec[]>()
  for (const s of binnen) perH.set(s.nr, [...(perH.get(s.nr) ?? []), s])
  for (const [h, n] of [...q].sort((a, b) => a[0] - b[0])) {
    let gevonden = 0
    for (let k = 0; k < n; k++) {
      const s = kies(perH.get(h) ?? [])
      if (!s) break
      neem(s)
      gevonden++
    }
    if (gevonden < n) tekort.push({ h, gevraagd: n, gevonden })
  }
  // aanvullen: eerst dezelfde docent als het hoofdstuk met tekort, dan alles
  for (const t of tekort) {
    const docent = docentVan(t.h)
    for (let k = t.gevonden; k < t.gevraagd && gekozen.length < aantal; k++) {
      const s = kies(binnen.filter((x) => x.docent === docent)) ?? kies([...binnen])
      if (!s) break
      neem(s)
    }
  }
  const uitMinima = Object.fromEntries(Object.entries(minima).map(([v, n]) => [v, { doel: n!, gehaald: geteld[v as Vaardigheid] ?? 0 }])) as Samenstelling['minima']
  return { vragen: shuffle(gekozen, rng), tekort, minima: uitMinima }
}

export type Antwoord = { juist: boolean; blanco: boolean }
/** +1 juist, −straf fout, 0 blanco */
export function score(antw: readonly Antwoord[], straf: number) {
  const juist = antw.filter((a) => !a.blanco && a.juist).length
  const fout = antw.filter((a) => !a.blanco && !a.juist).length
  const blanco = antw.filter((a) => a.blanco).length
  const punten = Math.round((juist - straf * fout) * 100) / 100
  const max = antw.length
  return { juist, fout, blanco, punten, max, op20: max ? Math.max(0, Math.round(((20 * punten) / max) * 10) / 10) : 0, procent: max ? Math.max(0, Math.round((100 * punten) / max)) : 0 }
}

/** verdeling per docent (ter controle en voor het rapport) */
export const perDocent = (specs: readonly SpijsSpec[]) => Object.fromEntries(DOCENTEN.map((d) => [d, specs.filter((s) => s.docent === d).length]).filter(([, n]) => n))
