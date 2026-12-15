// Rekenlogica van de intuïtie-widgets (/biostat/intuitie). Puur en getest; de pagina tekent alleen.

/** Standaardnormale verdelingsfunctie (Abramowitz-Stegun 7.1.26 voor erf, fout < 1,5e-7). */
export function phi(x: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2)
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(x * x) / 2)
  return x >= 0 ? (1 + y) / 2 : (1 - y) / 2
}

/** Omgekeerde: z met P(Z ≤ z) = p, door bisectie. */
export function qnorm(p: number): number {
  let lo = -10
  let hi = 10
  for (let i = 0; i < 80; i++) {
    const m = (lo + hi) / 2
    if (phi(m) < p) lo = m
    else hi = m
  }
  return (lo + hi) / 2
}

export const dichtheid = (x: number, gem: number, sd: number) => Math.exp(-0.5 * ((x - gem) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI))

// ---------- 1. Betrouwbaarheidsinterval krimpt met √n ----------
export function biBreedte(n: number, s: number, betrouwbaarheid: number) {
  const z = qnorm(1 - (1 - betrouwbaarheid) / 2)
  const se = s / Math.sqrt(n)
  return { z, se, half: z * se }
}

// ---------- 2. Gepaard of ongepaard ----------
/** Varianties van een verschil en een som van twee metingen met correlatie ρ, en de standaardfout van het gemiddelde verschil. */
export function gepaardOngepaard(s1: number, s2: number, rho: number, n: number) {
  const varVerschil = s1 * s1 + s2 * s2 - 2 * rho * s1 * s2
  const varSom = s1 * s1 + s2 * s2 + 2 * rho * s1 * s2
  const varOnafhankelijk = s1 * s1 + s2 * s2
  return {
    varVerschil,
    varSom,
    varOnafhankelijk,
    seGepaard: Math.sqrt(varVerschil / n),
    seOngepaard: Math.sqrt(varOnafhankelijk / n),
    /** < 1: gepaard is preciezer; 1: geen winst; > 1: gepaard is minder precies */
    verhouding: Math.sqrt(varVerschil / varOnafhankelijk),
  }
}

// ---------- 3. Kaplan-Meier ----------
export type Waarneming = { tijd: number; gebeurtenis: boolean }
export type KmRij = { tijd: number; atRisk: number; gebeurtenissen: number; gecensureerd: number; factor: number; s: number }

/**
 * Kaplan-Meier-tabel. Op een tijdstip met een gebeurtenis telt enkel het aantal gebeurtenissen in de teller;
 * een censurering telt nooit in de teller en haalt de persoon pas na dat tijdstip uit de "at risk".
 */
export function kaplanMeierTabel(w: Waarneming[]): KmRij[] {
  const tijden = [...new Set(w.map((x) => x.tijd))].sort((a, b) => a - b)
  let atRisk = w.length
  let s = 1
  return tijden.map((tijd) => {
    const op = w.filter((x) => x.tijd === tijd)
    const gebeurtenissen = op.filter((x) => x.gebeurtenis).length
    const gecensureerd = op.length - gebeurtenissen
    const factor = atRisk > 0 ? 1 - gebeurtenissen / atRisk : 1
    s *= factor
    const rij = { tijd, atRisk, gebeurtenissen, gecensureerd, factor, s }
    atRisk -= op.length
    return rij
  })
}

/** Punten van de stappencurve vanaf t = 0. */
export function kmCurve(rijen: KmRij[], eind: number): [number, number][] {
  const p: [number, number][] = [[0, 1]]
  let vorig = 1
  for (const r of rijen) {
    if (r.gebeurtenissen === 0) continue
    p.push([r.tijd, vorig], [r.tijd, r.s])
    vorig = r.s
  }
  p.push([eind, vorig])
  return p
}

// ---------- 4. α, β en power ----------
/** Twee groepen van n personen, tweezijdig. De toetsstatistiek is het verschil van de groepsgemiddelden. */
export function powerRekening(effect: number, sd: number, n: number, alfa: number) {
  const se = sd * Math.sqrt(2 / n)
  const zc = qnorm(1 - alfa / 2)
  const kritiek = zc * se
  const power = 1 - phi((kritiek - effect) / se) + phi((-kritiek - effect) / se)
  return { se, kritiek, power, beta: 1 - power }
}
