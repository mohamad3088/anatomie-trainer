// Antwoordcontrole voor de invulvragen van Filosofie (puur, getest in controleer.test.ts).
// - hoofdletters en accenten tellen niet; koppeltekens, spaties en leestekens evenmin ("anti-natalisme" = "antinatalisme");
// - een lidwoord vooraan mag ("de metafysica"), tenzij het antwoord zelf zo begint;
// - `varianten` uit de bank zijn ook juist (bv. metafysica ↔ ontologie, validisme ↔ ableism);
// - een kleine spelfout (bewerkingsafstand 1 bij 5–7 letters, 2 vanaf 8 letters) is "bijna", maar alleen als de invoer
//   niet even dicht of dichter bij een ander bestaand begrip ligt (dan is het een ander begrip = fout);
// - `streng` (proefexamen, zoals op het echte examen): "bijna" levert 0 punten op. In Oefenen ½ punt met een waarschuwing.

export type Uitslag = 'juist' | 'bijna' | 'fout'
export type Controle = {
  uitslag: Uitslag
  punten: number
  /** de juiste schrijfwijze (het begrip uit de bank) */
  juisteVorm: string
  /** de invoer is (bijna) een ander begrip uit de bank */
  anderBegrip?: string
  leeg: boolean
}

const LIDWOORD = /^(de|het|een|'t)\s+/i

/** Vergelijkingsvorm: kleine letters, zonder accenten, zonder spaties, koppeltekens en leestekens. */
export function normaliseer(t: string): string {
  return t
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[\s\-‐-―_'‘’`"“”.,;:!?()[\]/…]+/g, '')
}

/** Bewerkingsafstand met verwisseling van twee buren (optimal string alignment). */
export function afstand(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 0; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const k = a[i - 1] === b[j - 1] ? 0 : 1
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + k)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
    }
  return d[a.length][b.length]
}

/** Hoeveel spelfouten nog "bijna" zijn, volgens de lengte van het juiste antwoord. */
export const drempel = (lengte: number) => (lengte >= 8 ? 2 : lengte >= 5 ? 1 : 0)

export function controleer(
  invoer: string,
  antwoord: { begrip: string; varianten?: string[] },
  opties: { streng?: boolean; /** alle andere begrippen (en hun varianten) uit de bank */ andere?: string[] } = {},
): Controle {
  const juisteVorm = antwoord.begrip
  const vormen = [antwoord.begrip, ...(antwoord.varianten ?? [])]
  const metLidwoord = vormen.some((v) => LIDWOORD.test(v.trim()))
  const ruw = invoer.trim()
  const zonder = metLidwoord ? ruw : ruw.replace(LIDWOORD, '')
  const x = normaliseer(zonder)
  if (!x) return { uitslag: 'fout', punten: 0, juisteVorm, leeg: true }
  const doelen = vormen.map(normaliseer)
  if (doelen.includes(x)) return { uitslag: 'juist', punten: 1, juisteVorm, leeg: false }

  const eigen = new Set(doelen)
  const andere = (opties.andere ?? []).map((a) => [a, normaliseer(a)] as const).filter(([, n]) => n && !eigen.has(n))
  const exactAnder = andere.find(([, n]) => n === x)
  if (exactAnder) return { uitslag: 'fout', punten: 0, juisteVorm, anderBegrip: exactAnder[0], leeg: false }

  const d = Math.min(...doelen.map((t) => afstand(x, t)))
  const best = doelen.reduce((a, t) => (afstand(x, t) === d ? t : a), doelen[0])
  if (d > 0 && d <= drempel(best.length)) {
    const dichtbij = andere.find(([, n]) => afstand(x, n) <= d)
    if (dichtbij) return { uitslag: 'fout', punten: 0, juisteVorm, anderBegrip: dichtbij[0], leeg: false }
    return { uitslag: 'bijna', punten: opties.streng ? 0 : 0.5, juisteVorm, leeg: false }
  }
  return { uitslag: 'fout', punten: 0, juisteVorm, leeg: false }
}
