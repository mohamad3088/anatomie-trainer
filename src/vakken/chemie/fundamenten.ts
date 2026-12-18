// Wetenschappelijke fundamenten voor tandartsen: één examen met drie onderdelen (chemie, biologie, biofysica),
// elk een derde. Chemie is het enige onderdeel dat nu gebouwd is; biologie en biofysica haken later in
// door hun `vak` in te vullen (een id uit vakken/register.ts).
//
// Slaagregel (opdracht, PROMPT_CHEMIE.md): eindcijfer = gemiddelde van de drie onderdelen; wie op een onderdeel
// minder dan 8/20 haalt, krijgt hoogstens 9/20 als eindcijfer.

export type OnderdeelId = 'chemie' | 'biologie' | 'biofysica'

export type Onderdeel = {
  id: OnderdeelId
  naam: string
  /** gewicht in het eindcijfer (elk een derde) */
  gewicht: number
  /** id van het vak in de trainer; null = (nog) niet gebouwd */
  vak: string | null
  docent?: string
}

export const FUNDAMENTEN = {
  naam: 'Wetenschappelijke fundamenten voor tandartsen',
  opleiding: 'tandheelkunde' as const,
  jaar: '1e bachelor',
  /** het hele examen, alle drie de onderdelen samen */
  duurMinuten: 180,
  minimumPerOnderdeel: 8,
  maximumBijTekort: 9,
  onderdelen: [
    { id: 'chemie', naam: 'Chemie', gewicht: 1 / 3, vak: 'chemie', docent: 'prof. B. Goderis' },
    { id: 'biologie', naam: 'Biologie', gewicht: 1 / 3, vak: null },
    { id: 'biofysica', naam: 'Biofysica', gewicht: 1 / 3, vak: null },
  ] satisfies Onderdeel[],
}

export type Uitslag = {
  /** eindcijfer op 20, afgerond op een tiende */
  eindcijfer: number
  /** het gewogen gemiddelde zonder de begrenzing */
  gemiddelde: number
  /** onderdelen onder het minimum */
  tekort: OnderdeelId[]
  begrensd: boolean
  geslaagd: boolean
}

const rond = (x: number) => Math.round(x * 10) / 10

/**
 * Eindcijfer uit de cijfers per onderdeel (op 20). Gemiddelde volgens de gewichten; ligt een onderdeel onder
 * 8/20, dan is het eindcijfer hoogstens 9/20. Ontbrekende onderdelen mogen niet: geef alle drie de cijfers.
 */
export function eindcijfer(cijfers: Record<OnderdeelId, number>, onderdelen: readonly Onderdeel[] = FUNDAMENTEN.onderdelen): Uitslag {
  for (const o of onderdelen) {
    const c = cijfers[o.id]
    if (typeof c !== 'number' || !Number.isFinite(c) || c < 0 || c > 20) throw new Error(`ongeldig cijfer voor ${o.id}: ${c}`)
  }
  const totaalGewicht = onderdelen.reduce((s, o) => s + o.gewicht, 0)
  const gemiddelde = onderdelen.reduce((s, o) => s + o.gewicht * cijfers[o.id], 0) / totaalGewicht
  const tekort = onderdelen.filter((o) => cijfers[o.id] < FUNDAMENTEN.minimumPerOnderdeel).map((o) => o.id)
  const begrensd = tekort.length > 0 && gemiddelde > FUNDAMENTEN.maximumBijTekort
  const eind = rond(tekort.length ? Math.min(gemiddelde, FUNDAMENTEN.maximumBijTekort) : gemiddelde)
  return { eindcijfer: eind, gemiddelde: rond(gemiddelde), tekort, begrensd, geslaagd: eind >= 10 }
}
