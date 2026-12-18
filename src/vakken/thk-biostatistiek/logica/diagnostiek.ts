// Diagnostiek en screening (H12): de 2 × 2-tabel, de maten, voorkans → nakans via odds en het Fagan-nomogram.
// Formules exact zoals in H12 › De maten. Let op: PPV = TP / (TP + FP) (de lesgever zei in het transcript
// "TP / (TP + FN)", een bronfout die Z3 meldt; de dia en H12 gebruiken TP / (TP + FP)).

export type Vierveld = { TP: number; FP: number; FN: number; TN: number }

/** De 2 × 2-tabel bij een gegeven sensitiviteit, specificiteit, prevalentie en aantal (niet afgerond). */
export function tabel(sens: number, spec: number, prev: number, N: number): Vierveld {
  const ziek = prev * N
  const gezond = N - ziek
  return { TP: sens * ziek, FN: (1 - sens) * ziek, TN: spec * gezond, FP: (1 - spec) * gezond }
}
/** Afgeronde tabel (hele personen) waarvan de randtotalen kloppen. */
export function tabelHeel(sens: number, spec: number, prev: number, N: number): Vierveld {
  const ziek = Math.round(prev * N)
  const gezond = N - ziek
  const TP = Math.round(sens * ziek)
  const TN = Math.round(spec * gezond)
  return { TP, FN: ziek - TP, TN, FP: gezond - TN }
}

const deel = (a: number, b: number) => (b === 0 ? NaN : a / b)

export type Maten = { prevalentie: number; sens: number; spec: number; ppv: number; npv: number; lrPlus: number; lrMin: number; totaal: number }
/** Alle maten uit H12 › De maten. */
export function maten({ TP, FP, FN, TN }: Vierveld): Maten {
  const totaal = TP + FP + FN + TN
  const sens = deel(TP, TP + FN)
  const spec = deel(TN, TN + FP)
  return {
    totaal,
    prevalentie: deel(TP + FN, totaal),
    sens,
    spec,
    ppv: deel(TP, TP + FP),
    npv: deel(TN, TN + FN),
    lrPlus: deel(sens, 1 - spec),
    lrMin: deel(1 - sens, spec),
  }
}

/** PPV en NPV rechtstreeks uit sensitiviteit, specificiteit en prevalentie. */
export function predictief(sens: number, spec: number, prev: number) {
  const t = tabel(sens, spec, prev, 1)
  return { ppv: deel(t.TP, t.TP + t.FP), npv: deel(t.TN, t.TN + t.FN) }
}
/** Punten voor het grafiekje PPV en NPV tegen de prevalentie (logaritmische as van `van` tot `tot`). */
export function curve(sens: number, spec: number, van = 0.001, tot = 0.9, stappen = 80) {
  return Array.from({ length: stappen + 1 }, (_, i) => {
    const prev = van * (tot / van) ** (i / stappen)
    return { prev, ...predictief(sens, spec, prev) }
  })
}

export const odds = (p: number) => p / (1 - p)
export const kansUitOdds = (o: number) => o / (1 + o)
/** Nakans = odds(voorkans) × LR, terug naar een kans (H12 › Voorkans, nakans en likelihood ratios). */
export const nakans = (voorkans: number, lr: number) => kansUitOdds(odds(voorkans) * lr)

/** Interpretatie van een LR volgens de tabel in H12. */
export function lrUitleg(lr: number): string {
  if (lr >= 1) {
    if (lr > 10) return 'grote, vaak beslissende verandering van voor- naar nakans'
    if (lr >= 5) return 'matige verandering'
    if (lr >= 2) return 'kleine, maar soms toch belangrijke verandering'
    return 'heel kleine en zelden belangrijke verandering'
  }
  if (lr < 0.1) return 'grote, vaak beslissende verandering van voor- naar nakans'
  if (lr <= 0.2) return 'matige verandering'
  if (lr <= 0.5) return 'kleine, maar soms toch belangrijke verandering'
  return 'heel kleine en zelden belangrijke verandering'
}

// ---------------------------------------------------------------- Fagan-nomogram
// Drie verticale assen. Met u = ln(odds): links y = a·u(voorkans) (hogere voorkans lager), rechts y = −a·u(nakans)
// (hogere nakans hoger), in het midden y = −(a/2)·ln(LR). Een rechte lijn door voorkans en LR snijdt de rechteras
// dan precies in u(nakans) = u(voorkans) + ln(LR): dat is "nakans-odds = voorkans-odds × LR".
export const logit = (p: number) => Math.log(p / (1 - p))
export const faganLinks = (voorkans: number, a: number) => a * logit(voorkans)
export const faganMidden = (lr: number, a: number) => -(a / 2) * Math.log(lr)
export const faganRechts = (nakansWaarde: number, a: number) => -a * logit(nakansWaarde)
/** Nakans afgelezen uit de lijn door (links, midden): het snijpunt met de rechteras, terugvertaald naar een kans. */
export function faganAflezen(voorkans: number, lr: number, a = 1) {
  const yL = faganLinks(voorkans, a)
  const yM = faganMidden(lr, a)
  const yR = 2 * yM - yL
  return kansUitOdds(Math.exp(-yR / a))
}

/** Het voorbeeld uit H12 › Tien mannen staan terecht. */
export const RECHTBANK: Vierveld = { TP: 2, FP: 3, FN: 1, TN: 4 }
