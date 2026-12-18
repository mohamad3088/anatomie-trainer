// Puntentelling van een chemievraag (puur, getest in chemie.test.ts). Antwoord en verantwoording worden apart
// bijgehouden; de FSRS-kwaliteit is het minimum van beide. "Goed gegokt, fout geredeneerd" = antwoord juist,
// verantwoording onvoldoende.
import type { Opgave, RubriekPunt, Uitkomst, VerantwoordingsVorm } from './types'

/** Antwoord: alle juiste opties en geen enkele foute (bij "meerdere juist" dus alles of niets). */
export function scoreAntwoord(opgave: Pick<Opgave, 'opties'>, gekozen: readonly number[]): number {
  const juist = opgave.opties.flatMap((o, i) => (o.juist ? [i] : []))
  const set = new Set(gekozen)
  return set.size === juist.length && juist.every((i) => set.has(i)) ? 1 : 0
}

/** Kies de juiste redenering: 1 of 0. */
export const scoreKies = (opgave: Pick<Opgave, 'redeneringen'>, gekozen: number | null) => (gekozen !== null && opgave.redeneringen[gekozen]?.juist ? 1 : 0)

/**
 * Volgorde van de redeneerstappen. Telt de opeenvolgende paren die in de juiste volgorde staan (a vlak voor b),
 * zodat één verschoven stap niet alles fout maakt. 1 = helemaal juist.
 */
export function scoreVolgorde(juist: readonly string[], gegeven: readonly string[]): number {
  if (juist.length !== gegeven.length || new Set(gegeven).size !== gegeven.length || !gegeven.every((s) => juist.includes(s))) return 0
  if (juist.length < 2) return 1
  const plaats = new Map(gegeven.map((s, i) => [s, i]))
  let goed = 0
  for (let i = 0; i + 1 < juist.length; i++) if (plaats.get(juist[i + 1])! === plaats.get(juist[i])! + 1) goed++
  return goed / (juist.length - 1)
}
export const volgordeJuist = (juist: readonly string[], gegeven: readonly string[]) => scoreVolgorde(juist, gegeven) === 1

/** Rubriek (zelf aangevinkt of door Claude voorgesteld): gewogen fractie. */
export function scoreRubriek(rubriek: readonly RubriekPunt[], aangevinkt: readonly boolean[]): number {
  const totaal = rubriek.reduce((s, p) => s + (p.gewicht ?? 1), 0)
  if (!totaal) return 0
  return rubriek.reduce((s, p, i) => s + (aangevinkt[i] ? p.gewicht ?? 1 : 0), 0) / totaal
}

/** De score waarmee de kaart gepland wordt: het minimum van antwoord en verantwoording. */
export const kwaliteit = (u: Pick<Uitkomst, 'antwoord' | 'verantwoording'>) => Math.min(u.antwoord, u.verantwoording)

/** FSRS-rating uit de kwaliteit: alles juist = Goed (3), minstens de helft = Moeilijk (2), anders Opnieuw (1). */
export function rating(u: Pick<Uitkomst, 'antwoord' | 'verantwoording'>): 1 | 2 | 3 {
  const k = kwaliteit(u)
  return k >= 1 ? 3 : k >= 0.5 ? 2 : 1
}

/** Antwoord juist maar de verantwoording niet (minder dan de helft): goed gegokt, fout geredeneerd. */
export const goedGegokt = (u: Pick<Uitkomst, 'antwoord' | 'verantwoording'>) => u.antwoord === 1 && u.verantwoording < 0.5

// ---------- welke verantwoordingsvorm ----------
export const VORMEN: VerantwoordingsVorm[] = ['kies', 'volgorde', 'typ']

/** Welke vormen kan deze opgave aan? */
export function mogelijkeVormen(o: Pick<Opgave, 'redeneringen' | 'stappen' | 'rubriek'>): VerantwoordingsVorm[] {
  return VORMEN.filter((v) =>
    v === 'kies' ? o.redeneringen.length >= 3 && o.redeneringen.filter((r) => r.juist).length === 1
      : v === 'volgorde' ? o.stappen.length >= 3 && new Set(o.stappen).size === o.stappen.length
        : o.rubriek.length > 0,
  )
}

/** Afwisselend: de n-de keer dat je deze kaart ziet, krijg je de volgende vorm (met een vaste verschuiving per kaart). */
export function kiesVorm(o: Pick<Opgave, 'redeneringen' | 'stappen' | 'rubriek'>, kaartId: string, keer: number): VerantwoordingsVorm {
  const mogelijk = mogelijkeVormen(o)
  if (!mogelijk.length) return 'typ'
  let h = 0
  for (const c of kaartId) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return mogelijk[(h + keer) % mogelijk.length]
}

// ---------- loggen ----------
/** In `LogRec.gegeven`: "chem|a=1|v=0.5|vorm=kies" (het rapport leest dit terug), met "|mis=id,id" als je een foute optie met een benoemde misvatting koos. */
export const gegevenVan = (u: Uitkomst) => `chem|a=${u.antwoord}|v=${Math.round(u.verantwoording * 100) / 100}|vorm=${u.vorm}${u.mis?.length ? `|mis=${u.mis.join(',')}` : ''}`

export function leesGegeven(g: string | undefined): Uitkomst | null {
  const m = /^chem\|a=([\d.]+)\|v=([\d.]+)\|vorm=(kies|volgorde|typ)(?:\|mis=([^|]*))?$/.exec(g ?? '')
  if (!m) return null
  const u: Uitkomst = { antwoord: Number(m[1]), verantwoording: Number(m[2]), vorm: m[3] as VerantwoordingsVorm }
  const mis = (m[4] ?? '').split(',').filter(Boolean)
  return mis.length ? { ...u, mis } : u
}

/** De misvattingen van de gekozen foute opties (geen dubbels). */
export const misvattingenVan = (opgave: Pick<Opgave, 'opties'>, gekozen: readonly number[]) =>
  [...new Set(gekozen.flatMap((i) => (opgave.opties[i] && !opgave.opties[i].juist && opgave.opties[i].misvatting ? [opgave.opties[i].misvatting!] : [])))]
