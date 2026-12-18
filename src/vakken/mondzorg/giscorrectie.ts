// Giscorrectie en "Durf ik?": puur rekenwerk, getest in giscorrectie.test.ts.
// Examen (H0): juist +1, blanco 0, fout −⅓ (bij 4 opties). Rekenvoorbeelden: 14/6/0 → 12/20, 14/2/4 → 13,3/20.

export type Zekerheid = 'zeker' | 'twijfel' | 'gok'
export const ZEKERHEDEN: Zekerheid[] = ['zeker', 'twijfel', 'gok']
export const ZEKERHEID_LABEL: Record<Zekerheid, string> = { zeker: 'Zeker', twijfel: 'Twijfel', gok: 'Gok' }
export const STRAF = 1 / 3

/** Score met giscorrectie, en omgerekend op 20. */
export function score(juist: number, fout: number, blanco: number, straf = STRAF) {
  const n = juist + fout + blanco
  const punten = juist - fout * straf
  return { punten, opTwintig: n ? (20 * punten) / n : 0 }
}

/** Afgerond op 1 decimaal met komma, zoals in de cursus (13,3). */
export const komma = (x: number) => (Math.round(x * 10) / 10).toLocaleString('nl-BE', { maximumFractionDigits: 1 })

/** Neutrale straf: gokken tussen n opties levert gemiddeld 0 op. */
export const neutraleStraf = (opties: number) => 1 / Math.max(1, opties - 1)

/**
 * Verwachte punten als je invult na `geschrapt` opties met zekerheid te schrappen (de rest is gokken).
 * Standaard de neutrale straf voor `opties`: dan is blind gokken precies 0 en loont invullen vanaf 1 geschrapte optie.
 */
export function verwachting(opties: number, geschrapt = 0, straf = neutraleStraf(opties)) {
  const p = 1 / Math.max(1, opties - geschrapt)
  return p - (1 - p) * straf
}

/** Verwachte punten bij invullen met een trefkans p. */
export const winst = (p: number, straf = STRAF) => p - (1 - p) * straf
/** Vanaf welke trefkans invullen loont: p > straf / (1 + straf) (bij −⅓: 25 %). */
export const drempel = (straf = STRAF) => straf / (1 + straf)

export type Antwoord = { zekerheid?: Zekerheid; blanco: boolean; juist: boolean }
export type PerZekerheid = { zekerheid: Zekerheid; juist: number; fout: number; blanco: number; trefkans: number | null; loont: boolean | null }

/** Per zekerheidsniveau: trefkans (van de ingevulde) en of invullen bij deze straf loont. */
export function perZekerheid(a: Antwoord[], straf = STRAF): PerZekerheid[] {
  return ZEKERHEDEN.map((z) => {
    const l = a.filter((x) => x.zekerheid === z)
    const juist = l.filter((x) => !x.blanco && x.juist).length
    const fout = l.filter((x) => !x.blanco && !x.juist).length
    const blanco = l.filter((x) => x.blanco).length
    const trefkans = juist + fout ? juist / (juist + fout) : null
    return { zekerheid: z, juist, fout, blanco, trefkans, loont: trefkans === null ? null : winst(trefkans, straf) > 0 }
  })
}

/**
 * "X punten verloren door twijfelgevallen in te vullen": de strafpunten van foute antwoorden waar je twijfelde of gokte.
 * "Y punten laten liggen door blanco": per blanco vraag de verwachte winst als je had ingevuld, met je eigen trefkans
 * op dat zekerheidsniveau (alleen als die winst positief is).
 */
export function analyse(a: Antwoord[], straf = STRAF) {
  const niveaus = perZekerheid(a, straf)
  const twijfel = a.filter((x) => !x.blanco && (x.zekerheid === 'twijfel' || x.zekerheid === 'gok'))
  const verloren = twijfel.filter((x) => !x.juist).length * straf
  const netto = twijfel.reduce((s, x) => s + (x.juist ? 1 : -straf), 0)
  let laten = 0
  for (const x of a.filter((y) => y.blanco)) {
    const p = niveaus.find((n) => n.zekerheid === (x.zekerheid ?? 'gok'))?.trefkans ?? null
    if (p !== null) laten += Math.max(0, winst(p, straf))
  }
  return { niveaus, verloren, netto, laten }
}
