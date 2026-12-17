// Puntentelling zonder giscorrectie: casusvragen, roosters (bouwstenen) en stellingen. Puur, getest in score.test.ts.
import type { Bouwsteen } from './bank'
import type { CasusVraag } from './schema'

const SUB: Record<string, string> = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '≥': '>=', '≤': '<=' }
/** Tekst normaliseren voor de trefwoorden: kleine letters, zonder accenten, subscripts als cijfers, koppeltekens en schuine strepen als spatie. */
export const normTekst = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[₀-₉≥≤]/g, (c) => SUB[c])
    .replace(/[⁺⁻]/g, '')
    .toLowerCase()
    .replace(/[-‐–_/]/g, ' ')
    .replace(/\s+/g, ' ')

/** Komt het trefwoord voor? Ook zonder spaties ("tidal volume" = "tidalvolume") en als stam (meervoud, -e/-en/-s). */
function bevat(t: string, tKaal: string, woord: string): boolean {
  const w = normTekst(woord).trim()
  if (!w) return false
  if (t.includes(w) || tKaal.includes(w.replace(/ /g, ''))) return true
  const stam = w.replace(/(en|e|s|n)$/, '')
  return stam.length >= 5 && stam !== w && t.includes(stam)
}

/** Raakt de tekst deze bouwsteen? Elke groep (EN) moet minstens één trefwoord (OF) bevatten. Zonder trefwoorden: nooit. */
export function raakt(tekst: string, trefwoorden: string[][]): boolean {
  if (!trefwoorden.length || !tekst.trim()) return false
  const t = normTekst(tekst)
  const tKaal = t.replace(/ /g, '')
  return trefwoorden.every((groep) => groep.some((w) => bevat(t, tKaal, w)))
}

/** Indexen van de bouwstenen die de tekst raakt (voorvinken; de student bevestigt zelf). */
export const voorgevinkt = (tekst: string, bouwstenen: Bouwsteen[]) => bouwstenen.flatMap((b, i) => (raakt(tekst, b.trefwoorden) ? [i] : []))

/** Fractie (0–1) van het rooster: som van de aangevinkte gewichten gedeeld door het totaal. */
export function roosterFractie(bouwstenen: Bouwsteen[], aan: number[]): number {
  const totaal = bouwstenen.reduce((s, b) => s + b.gewicht, 0)
  if (!totaal) return 0
  const uniek = [...new Set(aan)].filter((i) => i >= 0 && i < bouwstenen.length)
  return uniek.reduce((s, i) => s + bouwstenen[i].gewicht, 0) / totaal
}

export type Beleid = 'stoppen' | 'doorgeven' | 'aanpassen' | 'stressdosis' | 'stoppen-overbruggen'
export const BELEID_LABEL: Record<Beleid, string> = { stoppen: 'Stoppen (onderbreken)', doorgeven: 'Doorgeven', aanpassen: 'Aanpassen (dosis)', stressdosis: 'Stressdosis', 'stoppen-overbruggen': 'Stoppen en overbruggen' }

/** Antwoord op een casusvraag, per vorm. */
export type CasusAntwoord =
  | { vorm: 'mkv' | 'classificeer'; keuze: number | null }
  | { vorm: 'medicatiebeleid'; beleid: (Beleid | null)[]; dagen?: string[]; reden?: string[] }
  | { vorm: 'rangschik'; volgorde: string[] }
  | { vorm: 'sorteer'; bakken: (string | null)[] }
  | { vorm: 'bloedgas'; keuzes: (number | null)[] }
  | { vorm: 'kortopen'; tekst: string; aan: number[] }
  | { vorm: 'getal'; waarde: string }

export function leegAntwoord(v: CasusVraag, schud: <T>(a: T[]) => T[] = (a) => a): CasusAntwoord {
  switch (v.vorm) {
    case 'mkv':
    case 'classificeer':
      return { vorm: v.vorm, keuze: null }
    case 'medicatiebeleid':
      return { vorm: 'medicatiebeleid', beleid: v.middelen.map(() => null) }
    case 'rangschik':
      return { vorm: 'rangschik', volgorde: schud([...v.items]) }
    case 'sorteer':
      return { vorm: 'sorteer', bakken: v.items.map(() => null) }
    case 'bloedgas':
      return { vorm: 'bloedgas', keuzes: v.stappen.map(() => null) }
    case 'kortopen':
      return { vorm: 'kortopen', tekst: '', aan: [] }
    case 'getal':
      return { vorm: 'getal', waarde: '' }
  }
}

/** Getal uit invoer met komma of punt. */
export const leesGetal = (t: string) => {
  const n = Number(t.trim().replace(',', '.'))
  return t.trim() && Number.isFinite(n) ? n : null
}

/** Fractie juist (0–1) voor een casusvraag. Leeg = 0 (geen giscorrectie, geen strafpunt). `aanvaardbaar` telt als juist. */
export function scoreCasus(v: CasusVraag, a: CasusAntwoord): number {
  switch (v.vorm) {
    case 'mkv':
      return a.vorm === 'mkv' && a.keuze === v.juist ? 1 : 0
    case 'classificeer': {
      if (a.vorm !== 'classificeer' || a.keuze === null) return 0
      return a.keuze === v.juist || (v.aanvaardbaar ?? []).includes(a.keuze) ? 1 : 0
    }
    case 'medicatiebeleid':
      return a.vorm === 'medicatiebeleid' ? v.middelen.filter((m, i) => a.beleid[i] === m.beleid).length / v.middelen.length : 0
    case 'rangschik':
      return a.vorm === 'rangschik' ? v.items.filter((x, i) => a.volgorde[i] === x).length / v.items.length : 0
    case 'sorteer':
      return a.vorm === 'sorteer' ? v.items.filter((x, i) => a.bakken[i] === x.bak).length / v.items.length : 0
    case 'bloedgas':
      return a.vorm === 'bloedgas' ? v.stappen.filter((s, i) => a.keuzes[i] === s.juist).length / v.stappen.length : 0
    case 'kortopen':
      return a.vorm === 'kortopen' ? roosterFractie(v.bouwstenen as Bouwsteen[], a.aan) : 0
    case 'getal': {
      const n = a.vorm === 'getal' ? leesGetal(a.waarde) : null
      return n !== null && Math.abs(n - v.antwoord) <= v.marge + 1e-9 ? 1 : 0
    }
  }
}

/** Stelling: de helft voor juist/fout; bij een foute stelling de andere helft voor de verbetering. Een juiste stelling: alles voor juist/fout. */
export function scoreStelling(juist: boolean, a: { jf: boolean | null; verbeteringOk: boolean }): number {
  if (a.jf === null || a.jf !== juist) return 0
  return juist ? 1 : a.verbeteringOk ? 1 : 0.5
}
