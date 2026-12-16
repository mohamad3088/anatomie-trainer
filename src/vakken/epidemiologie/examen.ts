// Proefexamen zoals het echte (OPDRACHT_OEFENEN.md): 20 meerkeuzevragen met 4 opties, 3 uur, giscorrectie.
// 14 theorie (minstens 2 rekenen, 1 grafiek, 2 Hill, 3 design, 3 bias/confounding) + 1 artikel met 6 vragen.
// Onzekere oude vragen tellen niet mee. Het strafpunt is onbekend: instelbaar, standaard −1/3, blanco 0.
import type { Rng } from '../../lib/questions'
import { BANK } from './bouw'
import type { Vaardigheid } from './concepten'
import { BRON_BIJ_KAART, VRAAG_SPECS, type EpSpec } from './kaarten'
import type { Artikel } from './schema'

export const THEORIE = 14
export const ARTIKELVRAGEN = 6
// volgorde = meest beperkt eerst (design zit bijna alleen in H4, bias vooral in H5)
export const MINIMA: Partial<Record<Vaardigheid, number>> = { design: 3, bias: 3, hill: 2, rekenen: 2, grafiek: 1 }
/** Verdeling van de 14 theorievragen per hoofdstuk (EXAMENANALYSE_EPIDEMIOLOGIE.md §9); H8 krijgt wat overblijft. */
export const PER_HOOFDSTUK: Record<number, number> = { 1: 2, 2: 2, 3: 3, 4: 3, 5: 3, 7: 1 }

export type EpiExamenConfig = { vak: 'epidemiologie'; duurMin: number; straf: number; metArtikel: boolean }
export type ExamenItem = { deel: 'theorie' | 'artikel'; kaartId: string }
export type ExamenArtikel = { id: string; titel: string; ids: string[]; artikel: Artikel | null }
export type ExamenPlan = { items: ExamenItem[]; artikel: ExamenArtikel | null; tekort: string[] }

/** Artikels die in het proefexamen kunnen: de oefenartikels (niet "te controleren", ≥ 6 vragen) en het examenartikel 2026. */
export function examenArtikels(): ExamenArtikel[] {
  const uit: ExamenArtikel[] = BANK.artikels
    .filter((a) => !a.teControleren && a.vragen.filter((q) => !q.teControleren).length >= ARTIKELVRAGEN)
    .map((a) => ({ id: a.id, titel: a.titel, artikel: a, ids: a.vragen.filter((q) => !q.teControleren).slice(0, ARTIKELVRAGEN).map((q) => `ep:art:${a.id.replace(/^ep-art-/, '')}:${q.id.replace(new RegExp(`^${a.id}-`), '')}`) }))
  const a26 = BANK.artikel2026
  if (a26) {
    const ids = a26.vragen.map((v) => `ep:ex:${v.replace(/^ep-ex-/, '')}`).filter((id) => { const s = VRAAG_SPECS.find((x) => x.id === id); return s && !s.onzeker && !s.teControleren })
    if (ids.length >= ARTIKELVRAGEN) uit.push({ id: a26.id, titel: a26.titel, artikel: null, ids: ids.slice(0, ARTIKELVRAGEN) })
  }
  return uit
}

/** Vaker gevraagd = meer kans: klassiekers en oude vragen wegen zwaarder dan generatoren. */
export function gewicht(s: EpSpec): number {
  const b = BRON_BIJ_KAART.get(s.id)
  // Toledo-quizvragen (deel D) kwamen in 2026 massaal terug
  if (b?.k === 'oud') return 2 + Math.min(4, b.v.klassieker ?? 1) + (b.v.deel === 'D' ? 2 : 0)
  if (b?.k === 'bank' || b?.k === 'sj') return 2
  return 1
}

function trek(pool: EpSpec[], n: number, rng: Rng, al: EpSpec[]): EpSpec[] {
  const uit: EpSpec[] = []
  let rest = pool.filter((s) => !al.includes(s))
  while (uit.length < n && rest.length) {
    let r = rng() * rest.reduce((a, s) => a + gewicht(s), 0)
    let i = 0
    while (i < rest.length - 1 && (r -= gewicht(rest[i])) > 0) i++
    uit.push(rest[i])
    rest = rest.filter((_, k) => k !== i)
  }
  return uit
}

export function bouwExamen(cfg: Pick<EpiExamenConfig, 'metArtikel'>, rng: Rng): ExamenPlan {
  const a26 = new Set((BANK.artikel2026?.vragen ?? []).map((v) => `ep:ex:${v.replace(/^ep-ex-/, '')}`))
  const bruikbaar = VRAAG_SPECS.filter((s) => !s.onzeker && !s.teControleren && s.herkomst !== 'art' && !a26.has(s.id))
  const tekort: string[] = []
  const artikels = examenArtikels()
  const artikel = cfg.metArtikel && artikels.length ? artikels[Math.floor(rng() * artikels.length)] : null
  if (cfg.metArtikel && !artikel) tekort.push('Er is nog geen artikel met minstens 6 vragen: de 6 artikelvragen worden theorievragen.')
  const nTheorie = artikel ? THEORIE : THEORIE + ARTIKELVRAGEN
  // quota per hoofdstuk (H8 krijgt "0-1": de helft van de keren één plaats, afgenomen van H1; H4 houdt er 3 voor de designvragen)
  const quota = new Map<number, number>()
  for (const [h, n] of Object.entries(PER_HOOFDSTUK)) quota.set(Number(h), Math.round((n * nTheorie) / THEORIE))
  quota.set(8, 0)
  if (rng() < 0.5) {
    quota.set(1, quota.get(1)! - 1)
    quota.set(8, 1)
  }
  let som = [...quota.values()].reduce((x, y) => x + y, 0)
  for (const h of [8, 4, 5, 3]) {
    if (som === nTheorie) break
    const d = Math.max(-quota.get(h)!, nTheorie - som)
    quota.set(h, quota.get(h)! + d)
    som += d
  }
  const gekozen: EpSpec[] = []
  const neemEen = (pool: EpSpec[]) => {
    const t = trek(pool.filter((x) => (quota.get(x.nr) ?? 0) > 0), 1, rng, gekozen)[0]
    if (!t) return false
    gekozen.push(t)
    quota.set(t.nr, quota.get(t.nr)! - 1)
    return true
  }
  // eerst de minima per vaardigheid, binnen de quota per hoofdstuk
  for (const [v, n] of Object.entries(MINIMA) as [Vaardigheid, number][]) {
    let k = 0
    while (k < n && neemEen(bruikbaar.filter((s) => s.vaardigheid === v))) k++
    if (k < n) tekort.push(`Te weinig vragen voor ${v}: ${k} van ${n}.`)
  }
  // daarna elk hoofdstuk tot zijn quotum
  while (gekozen.length < nTheorie && neemEen(bruikbaar)) {
    /* aanvullen */
  }
  for (const [h, n] of quota) if (n > 0) tekort.push(`Te weinig vragen voor H${h}: ${n} plaats(en) aangevuld uit andere hoofdstukken.`)
  gekozen.push(...trek(bruikbaar, nTheorie - gekozen.length, rng, gekozen))
  // een kleine bank: generatoren mogen een tweede keer (met andere getallen)
  const gens = bruikbaar.filter((s) => s.herkomst === 'gen')
  while (gekozen.length < nTheorie && gens.length) gekozen.push(gens[Math.floor(rng() * gens.length)])
  const theorie = shuffleMet(gekozen, rng).map((s) => ({ deel: 'theorie' as const, kaartId: s.id }))
  // de vragen van het examenartikel horen niet nog eens bij de theorie
  const art = artikel ? artikel.ids.map((kaartId) => ({ deel: 'artikel' as const, kaartId })) : []
  return { items: [...theorie, ...art], artikel, tekort }
}
function shuffleMet<T>(a: T[], rng: Rng): T[] {
  const r = [...a]
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}

export type Antwoord = { juist: boolean; blanco: boolean }
export type Score = { juist: number; fout: number; blanco: number; punten: number; max: number; op20: number }

export function score(antw: Antwoord[], straf: number): Score {
  const juist = antw.filter((a) => a.juist).length
  const blanco = antw.filter((a) => a.blanco).length
  const fout = antw.length - juist - blanco
  const punten = juist - fout * straf
  return { juist, fout, blanco, punten: Math.round(punten * 100) / 100, max: antw.length, op20: antw.length ? Math.round(Math.max(0, punten / antw.length) * 200) / 10 : 0 }
}

/** Verwachte score op 20 bij een slaagkans p per vraag: alles invullen, of blanco laten als gokken niet loont. */
export function verwacht(p: number, straf: number, n = 20) {
  const perVraag = p - (1 - p) * straf
  return { allesInvullen: Math.max(0, (perVraag * n * 20) / n), loontGokken: 0.25 - 0.75 * straf > 0 }
}
