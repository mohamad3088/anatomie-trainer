// Proefexamen van Filosofie (puur, getest in examen.test.ts). Exact zoals het echte examen (EXAMENANALYSE_FILOSOFIE.md):
//   deel 1: 6 invulvragen × 1 punt (binair, streng: een spelfout = 0)
//   deel 2: 3 essayvragen, samen 8 punten (3 + 3 + 2), zelf scoren met het rooster na het examen
//   deel 3: 6 stellingen × 1 punt (juist/fout én reden; zonder juiste reden 0)
// Verdeling (schatting uit één voorbeeldexamen): essays minstens één uit wetenschap (FI1–FI6) en één uit zorg (FI7–FI11),
// liefst drie verschillende soorten; een hoofdstuk met een essay krijgt geen korte vraag; de 12 korte vragen gewogen naar
// de omvang van het hoofdstuk, nooit twee van hetzelfde type in één hoofdstuk, eerst elk hoofdstuk één keer. Stellingen
// ongeveer half juist, half fout. Nooit `teControleren`. Varianten: willekeurig, per hoofdstuk, of een vaste zitting
// (`vb2026` = voorbeeldexamen van de prof, A1–A15 in volgorde).
import type { Rng } from '../../lib/questions'
import { shuffle } from '../../lib/questions'
import { BEGRIPPEN, ESSAYS, EXAMEN, STELLINGEN, examenItem, type BegripH, type EssayH, type StellingH } from './bank'
import { controleer } from './controleer'

export const HOOFDSTUKKEN_EXAMEN = ['FI1', 'FI2', 'FI3', 'FI4', 'FI5', 'FI6', 'FI7', 'FI8', 'FI9', 'FI10', 'FI11'] as const
export const WETENSCHAP = new Set(['FI1', 'FI2', 'FI3', 'FI4', 'FI5', 'FI6'])
export const ZORG = new Set(['FI7', 'FI8', 'FI9', 'FI10', 'FI11'])
/** woorden per hoofdstuk in de samenvatting (examenanalyse, sectie 4): het gewicht van een hoofdstuk */
export const OMVANG: Record<string, number> = { FI1: 2358, FI2: 3013, FI3: 2433, FI4: 2617, FI5: 2591, FI6: 2640, FI7: 2332, FI8: 1992, FI9: 2397, FI10: 2580, FI11: 3023 }
export const AANTAL = { invul: 6, essay: 3, stelling: 6 } as const
export const ESSAY_PUNTEN = [3, 3, 2] as const
export const MAX = 20

export type Deel = 'invul' | 'essay' | 'stelling'
export const DEEL_LABEL: Record<Deel, string> = { invul: 'Invulvragen', essay: 'Essayvragen', stelling: 'Stellingen' }
export type ExamVraag = {
  deel: Deel
  /** sleutel van het oefenbare item (`kaartId|vorm`) of, bij een essay, `fi:ess:<id>|essay` */
  sleutel: string
  /** kaart waarop de log komt */
  kaartId: string
  hoofdstuk: string
  punten: number
  /** bij een essay */
  essayId?: string
  /** bij een vraag van een zitting: zitting en nummer */
  ex?: { zitting: string; nr: number }
}
export type Variant = 'proef' | 'hoofdstuk' | 'zitting'
export type Samenstelling = { variant: Variant; zitting?: string; vragen: ExamVraag[]; tekort: string[] }

const nr = (h: string) => Number(h.replace('FI', ''))
const perH = <T extends { hoofdstuk: string }>(l: readonly T[]) => {
  const m = new Map<string, T[]>()
  for (const x of l) m.set(x.hoofdstuk, [...(m.get(x.hoofdstuk) ?? []), x])
  return m
}
export const INVUL_POOL = perH(BEGRIPPEN.filter((b) => !b.teControleren))
export const STELLING_POOL = perH(STELLINGEN.filter((s) => !s.teControleren))
export const ESSAY_POOL = perH(ESSAYS.filter((e) => !e.teControleren))

function gewogen<T>(lijst: readonly T[], gewicht: (x: T) => number, rng: Rng): T {
  const tot = lijst.reduce((s, x) => s + gewicht(x), 0)
  let r = rng() * tot
  for (const x of lijst) if ((r -= gewicht(x)) < 0) return x
  return lijst[lijst.length - 1]
}
const w = (h: string) => OMVANG[h] ?? 1

/** Drie essays: één uit wetenschap en één uit zorg (als beide gekozen zijn), liefst drie verschillende soorten. */
export function kiesEssays(hoofdstukken: readonly string[], rng: Rng): EssayH[] {
  const met = hoofdstukken.filter((h) => ESSAY_POOL.get(h)?.length)
  if (!met.length) return []
  const gekozen: string[] = []
  const wet = met.filter((h) => WETENSCHAP.has(h))
  const zorg = met.filter((h) => ZORG.has(h))
  if (wet.length) gekozen.push(gewogen(wet, w, rng))
  if (zorg.length) gekozen.push(gewogen(zorg, w, rng))
  while (gekozen.length < AANTAL.essay) {
    let rest = met.filter((h) => !gekozen.includes(h))
    // te weinig hoofdstukken (per hoofdstuk): een hoofdstuk mag dan twee essays leveren
    if (!rest.length) rest = met.filter((h) => (ESSAY_POOL.get(h)?.length ?? 0) > gekozen.filter((x) => x === h).length)
    if (!rest.length) break
    gekozen.push(gewogen(rest, w, rng))
  }
  // per gekozen hoofdstuk een essay; probeer combinaties tot de soorten verschillen
  let best: EssayH[] = []
  for (let poging = 0; poging < 60; poging++) {
    const uit: EssayH[] = []
    for (const h of gekozen) {
      const kand = (ESSAY_POOL.get(h) ?? []).filter((e) => !uit.includes(e))
      if (kand.length) uit.push(kand[Math.floor(rng() * kand.length)])
    }
    if (new Set(uit.map((e) => e.soort)).size > new Set(best.map((e) => e.soort)).size || !best.length) best = uit
    if (new Set(best.map((e) => e.soort)).size === Math.min(3, best.length)) break
  }
  return best.sort((a, b) => nr(a.hoofdstuk) - nr(b.hoofdstuk))
}

/** Punten van de drie essays (3 + 3 + 2): 2 voor de inzichtsvraag (zoals A9), anders voor het essay met de minste punten in de bank. */
export function essayPunten(essays: readonly Pick<EssayH, 'soort' | 'punten'>[]): number[] {
  if (!essays.length) return []
  let twee = essays.findIndex((e) => e.soort === 'inzicht')
  if (twee < 0) {
    const min = Math.min(...essays.map((e) => e.punten))
    twee = essays.map((e) => e.punten).lastIndexOf(min)
  }
  return essays.map((_, i) => (i === twee ? 2 : 3))
}

/** Een willekeurig proefexamen (alle hoofdstukken) of een examen over een keuze van hoofdstukken. */
export function stelSamen(rng: Rng, hoofdstukken: readonly string[] = HOOFDSTUKKEN_EXAMEN): Samenstelling {
  const toegestaan = HOOFDSTUKKEN_EXAMEN.filter((h) => hoofdstukken.includes(h))
  const essays = kiesEssays(toegestaan, rng)
  const essayH = new Set(essays.map((e) => e.hoofdstuk))
  let kort = toegestaan.filter((h) => !essayH.has(h))
  if (kort.length < 3) kort = [...toegestaan]
  const tel = new Map<string, { invul: number; stelling: number }>(kort.map((h) => [h, { invul: 0, stelling: 0 }]))
  const tags = new Set<string>(essays.flatMap((e) => e.concepten))
  const invul: BegripH[] = []
  const stel: StellingH[] = []
  const tekort: string[] = []
  const vrij = (deel: 'invul' | 'stelling', h: string): (BegripH | StellingH)[] =>
    deel === 'invul' ? (INVUL_POOL.get(h) ?? []).filter((b) => !invul.includes(b)) : (STELLING_POOL.get(h) ?? []).filter((s) => !stel.includes(s))

  for (const deel of ['invul', 'stelling'] as const)
    for (let k = 0; k < AANTAL[deel]; k++) {
      let kand = kort.filter((h) => vrij(deel, h).length)
      if (!kand.length) {
        tekort.push(`${deel} ${k + 1}`)
        continue
      }
      // eerst hoofdstukken zonder vraag van dit type, dan die met de minste vragen in totaal
      const vanType = (h: string) => tel.get(h)![deel]
      const totaal = (h: string) => tel.get(h)!.invul + tel.get(h)!.stelling
      const minT = Math.min(...kand.map(vanType))
      kand = kand.filter((h) => vanType(h) === minT)
      const minTot = Math.min(...kand.map(totaal))
      kand = kand.filter((h) => totaal(h) === minTot)
      const h = gewogen(kand, w, rng)
      tel.get(h)![deel]++
      const pool = shuffle(vrij(deel, h), rng)
      const nieuw = (x: { concepten: string[] }) => !x.concepten.some((t) => tags.has(t))
      let x: BegripH | StellingH
      if (deel === 'invul') {
        const p = pool as BegripH[]
        // de begrippenlijst van de prof is "vooral bedoeld voor de invulvragen"
        x = p.find((b) => b.lijst && nieuw(b)) ?? p.find(nieuw) ?? p.find((b) => b.lijst) ?? p[0]
        invul.push(x as BegripH)
      } else {
        const p = pool as StellingH[]
        const juist = stel.filter((s) => s.juist).length
        const fout = stel.length - juist
        const wil = juist < AANTAL.stelling / 2 && fout < AANTAL.stelling / 2 ? null : juist < fout
        x = p.find((s) => nieuw(s) && (wil === null || s.juist === wil)) ?? p.find((s) => wil === null || s.juist === wil) ?? p.find(nieuw) ?? p[0]
        stel.push(x as StellingH)
      }
      for (const t of x.concepten) tags.add(t)
    }

  const opNr = <T extends { hoofdstuk: string }>(l: T[]) => [...l].sort((a, b) => nr(a.hoofdstuk) - nr(b.hoofdstuk))
  const punten = essayPunten(essays)
  const vragen: ExamVraag[] = [
    ...opNr(invul).map((b) => ({ deel: 'invul' as const, sleutel: `fi:beg:${b.id}|invul`, kaartId: `fi:beg:${b.id}`, hoofdstuk: b.hoofdstuk, punten: 1 })),
    ...essays.map((e, i) => ({ deel: 'essay' as const, sleutel: `fi:ess:${e.id}|essay`, kaartId: `fi:ess:${e.id}`, hoofdstuk: e.hoofdstuk, punten: punten[i], essayId: e.id })),
    ...opNr(stel).map((s) => ({ deel: 'stelling' as const, sleutel: `fi:stel:${s.id}|stelling`, kaartId: `fi:stel:${s.id}`, hoofdstuk: s.hoofdstuk, punten: 1 })),
  ]
  for (let i = essays.length; i < AANTAL.essay; i++) tekort.push(`essay ${i + 1}`)
  return { variant: toegestaan.length === HOOFDSTUKKEN_EXAMEN.length ? 'proef' : 'hoofdstuk', vragen, tekort }
}

/** De vragen van een zitting (bv. `vb2026`) in de volgorde van het examen. Wat niet aan de bank te koppelen is, komt in `tekort`. */
export function zittingExamen(zitting: string): Samenstelling {
  const vragen: ExamVraag[] = []
  const tekort: string[] = []
  const lijst = EXAMEN.vragen.filter((v) => v.zitting === zitting).sort((a, b) => a.nr - b.nr)
  for (const v of lijst) {
    const x = examenItem(v)
    const kaart = `fi:ex:${v.zitting}-${v.nr}`
    if (!x) {
      tekort.push(`${v.zitting} vraag ${v.nr}`)
      continue
    }
    if (x.vorm === 'essay') vragen.push({ deel: 'essay', sleutel: `${kaart}|essay`, kaartId: `fi:ess:${x.essay.id}`, hoofdstuk: v.hoofdstuk, punten: v.punten ?? x.essay.punten, essayId: x.essay.id, ex: { zitting: v.zitting, nr: v.nr } })
    else vragen.push({ deel: x.vorm, sleutel: `${kaart}|${x.vorm}`, kaartId: kaart, hoofdstuk: v.hoofdstuk, punten: 1, ex: { zitting: v.zitting, nr: v.nr } })
  }
  const deel: Record<Deel, number> = { invul: 0, essay: 1, stelling: 2 }
  // de volgorde van het examen: invul, essays, stellingen (binnen een deel het nummer van de zitting)
  vragen.sort((a, b) => deel[a.deel] - deel[b.deel] || (a.ex?.nr ?? 0) - (b.ex?.nr ?? 0))
  return { variant: 'zitting', zitting, vragen, tekort }
}

// ---------------------------------------------------------------- puntentelling
/** Invul: 1 of 0, streng (een spelfout is een ander begrip = 0; varianten uit de bank zijn juist). */
export const puntInvul = (invoer: string, antwoord: { begrip: string; varianten?: string[] }) => (controleer(invoer, antwoord, { streng: true }).uitslag === 'juist' ? 1 : 0)

/** Antwoord op een stelling in het examen: het oordeel, het aangeklikte woord (bij fout) en de gekozen optie (reden of verbetering). */
export type StellingAntwoord = { oordeel: boolean | null; woord: string | null; woordRaak: boolean; optie: string | null; optieJuist: boolean }
export const leegStelling = (): StellingAntwoord => ({ oordeel: null, woord: null, woordRaak: false, optie: null, optieJuist: false })
/** Stelling: 1 punt alleen als het oordeel klopt én de tweede stap (juist: de reden; fout: het foute woord + wat er moet staan). */
export function puntStelling(juist: boolean, a: StellingAntwoord): 0 | 1 {
  if (a.oordeel !== juist || !a.optieJuist) return 0
  if (!juist && !a.woordRaak) return 0
  return 1
}

/** Essay: roosterfractie × punten van de vraag, afgerond op 0,05. */
export const puntEssay = (fractie: number, punten: number) => Math.round(Math.max(0, Math.min(1, fractie)) * punten * 20) / 20

/** Totaal op 20 met de punten per deel en per hoofdstuk. */
export function score(vragen: readonly ExamVraag[], punten: readonly number[]) {
  const perDeel: Record<Deel, { punten: number; max: number }> = { invul: { punten: 0, max: 0 }, essay: { punten: 0, max: 0 }, stelling: { punten: 0, max: 0 } }
  const perHoofdstuk: Record<string, { punten: number; max: number }> = {}
  vragen.forEach((v, i) => {
    const p = punten[i] ?? 0
    perDeel[v.deel].punten += p
    perDeel[v.deel].max += v.punten
    const h = (perHoofdstuk[v.hoofdstuk] ??= { punten: 0, max: 0 })
    h.punten += p
    h.max += v.punten
  })
  const max = vragen.reduce((s, v) => s + v.punten, 0)
  const tot = Math.round(punten.reduce((s, p) => s + p, 0) * 100) / 100
  const op20 = max ? Math.round((tot / max) * MAX * 100) / 100 : 0
  return { punten: tot, max, op20, procent: max ? Math.round((100 * tot) / max) : 0, perDeel, perHoofdstuk }
}
