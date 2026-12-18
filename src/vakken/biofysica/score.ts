// Puntentelling zoals op het examen Biofysica (H0 › Het examen): meerkeuze met argumentatie, zonder giscorrectie.
// Antwoord en redenering tellen elk voor de helft. Een foute keuze met een sluitende redenering krijgt deelpunten,
// een juiste keuze zonder sluitende redenering niet alle punten. Blanco of fout = 0, nooit negatief.
import { beoordeelRang } from './gen/rang'
import type { Blokken, JfVraag, MkVraag, RangVraag, Redenering, Uitslag } from './types'

export const REDENERING_PUNT: Record<Redenering['soort'], number> = { sluitend: 1, onvolledig: 0.5, denkfout: 0 }

export function scoreMk(v: MkVraag, keuze: string | null, redenering: number | null): Uitslag {
  const optie = v.opties.find((o) => o.id === keuze)
  const a = optie?.juist ? 1 : 0
  const fouten: string[] = []
  if (optie?.fout) fouten.push(optie.fout)
  if (!v.redeneringen?.length) return { punten: a, max: 1, juist: a === 1, fouten, gegeven: optie?.tekst }
  const r = redenering === null ? null : v.redeneringen[redenering]
  if (r?.fout) fouten.push(r.fout)
  const rp = r ? REDENERING_PUNT[r.soort] : 0
  const punten = (a + rp) / 2
  return { punten, max: 1, juist: a === 1 && rp === 1, fouten: [...new Set(fouten)], gegeven: optie?.tekst }
}

/** Juist/fout-reeks: elke stelling evenveel; juist = alles juist. */
export function scoreJf(v: JfVraag, antwoorden: (boolean | null)[]): Uitslag {
  let goed = 0
  const fouten: string[] = []
  v.stellingen.forEach((s, i) => {
    if (antwoorden[i] === s.juist) goed++
    else if (antwoorden[i] !== null && s.fout) fouten.push(s.fout)
  })
  return { punten: goed / v.stellingen.length, max: 1, juist: goed === v.stellingen.length, fouten: [...new Set(fouten)], gegeven: antwoorden.map((a) => (a === null ? '-' : a ? 'J' : 'F')).join('') }
}

/** Rangschikken: juist = volgorde en gelijktekens kloppen; anders deelpunten per goed buurpaar. */
export function scoreRang(v: RangVraag, volgorde: string[], gelijk: Set<string>): Uitslag {
  const b = beoordeelRang(v, volgorde, gelijk)
  const paren = Math.max(1, volgorde.length - 1)
  return { punten: b.juist ? 1 : Math.max(0, (paren - b.fouteParen) / paren), max: 1, juist: b.juist, fouten: [], gegeven: volgorde.map((id, i) => (i && gelijk.has(id) ? `=${id}` : id)).join(' ') }
}

/** "Bouw je redenering": de eerste drie blokken moeten wet → toepassing → conclusie zijn; een afleider erin kost een punt. */
export function scoreBouw(b: Blokken, gekozen: string[]): { punten: number; juist: boolean; perPlaats: boolean[] } {
  const doel = [b.wet, b.toepassing, b.conclusie]
  const perPlaats = doel.map((d, i) => gekozen[i] === d)
  const afleiderIn = gekozen.slice(0, 3).some((x) => b.afleiders.includes(x))
  const punten = Math.max(0, perPlaats.filter(Boolean).length - (afleiderIn ? 1 : 0)) / 3
  return { punten, juist: perPlaats.every(Boolean) && gekozen.length === 3, perPlaats }
}

/** FSRS-rating uit een score (1 opnieuw … 4 makkelijk). */
export const ratingVan = (u: Pick<Uitslag, 'punten' | 'max'>): 1 | 2 | 3 | 4 => {
  const f = u.max ? u.punten / u.max : 0
  return f >= 0.999 ? 3 : f >= 0.5 ? 2 : 1
}

/** Meerkeuze waarvan de redenering met blokken gebouwd is: de helft voor het antwoord, de helft voor de bouw. */
export function scoreMkMetBouw(v: MkVraag, keuze: string | null, bouwPunten: number): Uitslag {
  const optie = v.opties.find((o) => o.id === keuze)
  const a = optie?.juist ? 1 : 0
  return { punten: (a + bouwPunten) / 2, max: 1, juist: a === 1 && bouwPunten === 1, fouten: optie?.fout ? [optie.fout] : [], gegeven: optie?.tekst }
}
