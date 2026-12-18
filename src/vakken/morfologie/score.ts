// Puntentelling van het examen (samenvatting H0 › "Hoe is het examen?"): 18 meerkeuzevragen met giscorrectie op 12/20
// en twee open (teken)vragen op 4/20 elk. Puur.
// Giscorrectie: juist +1, fout −1/(k−1) met k = aantal opties van die vraag, blanco 0. Het MC-deel wordt omgerekend
// naar 12 en kan niet onder 0 zakken (aanname: het examen geeft geen negatief deelcijfer; staat niet in de bronnen).
// Open vraag: de som van de afgevinkte gewichten van de checklist (gewichten tellen op tot 4) = punten op 4.

export type McAntwoord = { antwoord: 'juist' | 'fout' | 'blanco'; opties: number }
export type OpenAntwoord = { afgevinkt: number[]; max?: number }

export const MC_PUNTEN = 12
export const OPEN_PUNTEN = 4
export const MC_AANTAL = 18

/** Ruwe giscorrectiescore van één vraag. */
export function mcPunt(a: McAntwoord): number {
  if (a.antwoord === 'juist') return 1
  if (a.antwoord === 'blanco') return 0
  if (a.opties < 2) throw new Error('een meerkeuzevraag heeft minstens 2 opties')
  return -1 / (a.opties - 1)
}

/** MC-deel op `punten` (standaard 12): ruwe som / aantal vragen × punten, minstens 0. */
export function mcScore(antwoorden: McAntwoord[], punten = MC_PUNTEN): { ruw: number; score: number } {
  const ruw = antwoorden.reduce((s, a) => s + mcPunt(a), 0)
  const score = antwoorden.length ? Math.max(0, (ruw / antwoorden.length) * punten) : 0
  return { ruw, score }
}

/** Open vraag: afgevinkte gewichten (samen hoogstens `max`, standaard 4), herschaald naar `punten`. */
export function openScore(o: OpenAntwoord, punten = OPEN_PUNTEN): number {
  const max = o.max ?? OPEN_PUNTEN
  const som = o.afgevinkt.reduce((s, g) => s + g, 0)
  return (Math.min(max, Math.max(0, som)) / max) * punten
}

/** Totaal op 20: MC (12) + open vragen (4 elk). */
export function examenScore(mc: McAntwoord[], open: OpenAntwoord[]): { mc: number; open: number[]; totaal: number; ruw: number } {
  const m = mcScore(mc)
  const o = open.map((x) => openScore(x))
  return { mc: m.score, open: o, totaal: m.score + o.reduce((s, x) => s + x, 0), ruw: m.ruw }
}

/** Afronden zoals op een rapport: op 0,1. */
export const rond = (x: number) => Math.round(x * 10) / 10
