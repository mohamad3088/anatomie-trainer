import type { Rng } from '../../lib/questions'

export type Vaardigheid = 'feiten' | 'paden' | 'regulatie' | 'rekenen' | 'grafieken' | 'sequenties' | 'experimenten'

export const VAARDIGHEDEN: Vaardigheid[] = ['feiten', 'paden', 'regulatie', 'rekenen', 'grafieken', 'sequenties', 'experimenten']

export const VAARDIGHEID_LABEL: Record<Vaardigheid, string> = {
  feiten: 'Feiten en begrippen',
  paden: 'Metabole paden',
  regulatie: 'Regulatie',
  rekenen: 'Rekenen',
  grafieken: 'Grafieken en figuren',
  sequenties: 'Sequenties en code',
  experimenten: 'Experimenten',
}

export type Reeks = { naam: string; punten: [number, number][] }

export type Visual =
  | {
      soort: 'grafiek'
      xLabel: string
      yLabel: string
      reeksen: Reeks[]
      /** Tekstlabels op de assen, bv. snijpunten. */
      xMarks?: { x: number; tekst: string }[]
      yMarks?: { y: number; tekst: string }[]
    }
  | { soort: 'codontabel' }
  | { soort: 'figuur'; bestand: string; bron: string }

export type GenOptie = {
  tekst: string
  juist?: boolean
  /** Gerichte uitleg als de gebruiker deze fout kiest. */
  hint?: string
}

export type GenVraag = {
  vraag: string
  sub?: string
  opties: GenOptie[]
  uitleg: string
  visual?: Visual
}

export type Generator = {
  id: string
  titel: string
  vaardigheid: Vaardigheid
  sectie: string
  maak: (rng: Rng) => GenVraag
}

export const kies = <T,>(rng: Rng, lijst: readonly T[]): T => lijst[Math.floor(rng() * lijst.length)]
export const geheel = (rng: Rng, min: number, max: number) => min + Math.floor(rng() * (max - min + 1))

/** Getal in Nederlandse notatie met echt minteken. */
export function fmt(x: number, decimalen = 0): string {
  const afgerond = Number(x.toFixed(decimalen))
  return (Object.is(afgerond, -0) ? 0 : afgerond).toFixed(decimalen).replace('.', ',').replace('-', '−')
}

/**
 * Juist antwoord plus drie afleiders. `fouten` komen uit typische redeneerfouten;
 * dubbels vallen weg en er wordt aangevuld met nabije waarden.
 */
export function getalOpties(
  juist: number,
  fouten: { waarde: number; hint?: string; toon?: string }[],
  opmaak: (n: number) => string,
  stap = 1,
  juistToon?: string,
): GenOptie[] {
  const uit: GenOptie[] = [{ tekst: juistToon ?? opmaak(juist), juist: true }]
  const gezien = new Set([opmaak(juist)])
  const voeg = (waarde: number, hint?: string, toon?: string) => {
    const sleutel = opmaak(waarde)
    if (uit.length >= 4 || gezien.has(sleutel)) return
    gezien.add(sleutel)
    uit.push({ tekst: toon ?? sleutel, hint })
  }
  for (const f of fouten) voeg(f.waarde, f.hint, f.toon)
  for (let i = 1; uit.length < 4 && i < 20; i++) {
    voeg(juist + i * stap)
    voeg(juist - i * stap)
  }
  return uit
}

/** Tekstopties: eerste is juist, dubbels vallen weg. */
export function tekstOpties(juist: string, fouten: (string | GenOptie)[], max = 4): GenOptie[] {
  const uit: GenOptie[] = [{ tekst: juist, juist: true }]
  for (const f of fouten) {
    const o = typeof f === 'string' ? { tekst: f } : f
    if (uit.length < max && !uit.some((x) => x.tekst === o.tekst)) uit.push(o)
  }
  return uit
}
