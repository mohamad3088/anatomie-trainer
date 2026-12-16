// Rekenlogica van de leerhulpen met schuifjes (getest in epidemiologie.test.ts). Geen examenvragen, geen kaarten.
// Bronnen: H8 › De impact van de prevalentie, Lead time, Drie vormen van bias; H2 › Incidentie rate;
// H5 › Hoe herken je confounding in de cijfers?, Misclassificatie.

/** PPV en NPV bij 10.000 mensen (H8: Se en Sp hangen niet af van de prevalentie, PPV en NPV wel). */
export function ppvTabel(P: number, Se: number, Sp: number, N = 10000) {
  const ziek = N * P
  const gezond = N - ziek
  const TP = Se * ziek
  const FN = ziek - TP
  const TN = Sp * gezond
  const FP = gezond - TN
  return { ziek, gezond, TP, FN, TN, FP, ppv: TP + FP ? TP / (TP + FP) : 0, npv: TN + FN ? TN / (TN + FN) : 0 }
}

/** Lead time: screening vindt de ziekte vroeger; het moment van overlijden verandert niet (geen echte winst). */
export function leadTime(o: { begin: number; opspoorbaar: number; symptomen: number; dood: number; screening: number }) {
  const gevonden = o.screening >= o.opspoorbaar && o.screening < o.symptomen
  const diagnose = gevonden ? o.screening : o.symptomen
  return { gevonden, diagnose, overlevingZonder: o.dood - o.symptomen, overlevingMet: o.dood - diagnose, leadTime: o.symptomen - diagnose, levensduurVerandert: false }
}

/** Length time: de kans dat een screening om de k jaar een tumor vindt in zijn opspoorbare (preklinische) fase van d jaar. */
export const kansGevonden = (preklinischJaren: number, intervalJaren: number) => Math.min(1, preklinischJaren / intervalJaren)

/**
 * Confounding-schuif: binnen elk stratum van de confounder Z is de OR vast (`orStratum`). Met `s` (0–1) hangt Z sterker samen
 * met de blootstelling en met de uitkomst. De ruwe OR verschuift; de gestratificeerde blijft.
 */
export function confounding(s: number, orStratum = 2) {
  const controles = 1000
  const cases = 1000
  const strata = [
    { p: 0.2, nCtrl: controles * (0.5 + 0.3 * s), nCase: cases * (0.5 - 0.3 * s) },
    { p: 0.2 + 0.6 * s, nCtrl: controles * (0.5 - 0.3 * s), nCase: cases * (0.5 + 0.3 * s) },
  ].map(({ p, nCtrl, nCase }) => {
    const oddsCtrl = p / (1 - p)
    const oddsCase = orStratum * oddsCtrl
    const pCase = oddsCase / (1 + oddsCase)
    return { a: nCase * pCase, b: nCtrl * p, c: nCase * (1 - pCase), d: nCtrl * (1 - p) }
  })
  const ruw = strata.reduce((t, x) => ({ a: t.a + x.a, b: t.b + x.b, c: t.c + x.c, d: t.d + x.d }), { a: 0, b: 0, c: 0, d: 0 })
  const or = (x: { a: number; b: number; c: number; d: number }) => (x.a * x.d) / (x.b * x.c)
  return { strata, ruw, orRuw: or(ruw), orStrata: strata.map(or) }
}

/**
 * Misclassificatie-schuif: een fractie f van de werkelijk blootgestelden wordt als niet-blootgesteld geregistreerd.
 * Non-differentieel: bij cases en controles even vaak (naar 1 toe). Differentieel: alleen bij de controles
 * (zoals cases die zich hun blootstelling beter herinneren): dan kan de OR ook weg van 1 bewegen.
 */
export function misclassificatie(f: number, differentieel: boolean, echt = { a: 300, b: 100, c: 200, d: 300 }) {
  const fCase = differentieel ? 0 : f
  const fCtrl = f
  const obs = { a: echt.a * (1 - fCase), b: echt.b * (1 - fCtrl), c: echt.c + echt.a * fCase, d: echt.d + echt.b * fCtrl }
  const or = (x: typeof echt) => (x.a * x.d) / (x.b * x.c)
  return { echt, obs, orEcht: or(echt), orGemeten: or(obs) }
}
