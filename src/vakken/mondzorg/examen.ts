// Proefexamen: standaard 20 meerkeuzevragen (+1 / 0 / −⅓, blanco mag), verdeeld volgens het hoofdstukgewicht
// (omvang in de samenvatting) met extra gewicht voor H10 en de klassiekers; hooguit 2 vragen per concept;
// geen open vragen, geen niet meer gedoceerde stof, geen vragen die nog te controleren zijn.
// Het echte aantal vragen en de duur zijn niet gekend (teControleren): daarom instelbaar.
import { shuffle, type Rng, type Vraag } from '../../lib/questions'
import { ITEMS, type PmzItem } from './alle'
import { HOOFDSTUK_GEWICHT } from './concepten'

export const EXAMEN_STANDAARD = { aantal: 20, minuten: 0, teControleren: true } as const
export const H10_FACTOR = 1.5
export const KLASSIEKER_FACTOR = 2
export const MAX_PER_CONCEPT = 2
/** Het echte examen heeft 4 opties met −⅓: een proefexamenvraag houdt 4 van de 5 opties. */
export const OPTIES = 4

export type ExamenVraag = { item: PmzItem; vraag: Vraag }

/** Aantal vragen per hoofdstuk (grootste rest), alleen over hoofdstukken waar examenvragen voor zijn. */
export function verdeling(n: number, hoofdstukken: number[]): Record<number, number> {
  const w = (h: number) => (HOOFDSTUK_GEWICHT[h] ?? 0) * (h === 10 ? H10_FACTOR : 1)
  const tot = hoofdstukken.reduce((s, h) => s + w(h), 0) || 1
  const ruw = hoofdstukken.map((h) => ({ h, x: (n * w(h)) / tot }))
  const uit: Record<number, number> = Object.fromEntries(ruw.map((r) => [r.h, Math.floor(r.x)]))
  let rest = n - Object.values(uit).reduce((s, x) => s + x, 0)
  for (const r of [...ruw].sort((a, b) => (b.x % 1) - (a.x % 1))) if (rest-- > 0) uit[r.h]++
  return uit
}

/** Haal één foute optie weg (4 opties, zoals op het examen). */
export function naarVierOpties(v: Vraag, rng: Rng): Vraag {
  if (!v.opties || v.opties.length <= OPTIES) return v
  const fout = v.opties.filter((o) => !v.juisteIds?.includes(o.id))
  const weg = new Set(shuffle(fout, rng).slice(0, v.opties.length - OPTIES).map((o) => o.id))
  return { ...v, opties: v.opties.filter((o) => !weg.has(o.id)), hints: v.hints && Object.fromEntries(Object.entries(v.hints).filter(([k]) => !weg.has(k))) }
}

export function kiesItems(n: number, rng: Rng, hoofdstukken: number[] | null = null, items: PmzItem[] = ITEMS, geldig: (it: PmzItem) => boolean = () => true): PmzItem[] {
  const pool = items.filter((it) => it.examen && it.concepten.length && (!hoofdstukken || hoofdstukken.includes(it.hoofdstuk)))
  const hs = [...new Set(pool.map((it) => it.hoofdstuk))].sort((a, b) => a - b)
  const doel = verdeling(n, hs)
  const perConcept = new Map<string, number>()
  const gekozen: PmzItem[] = []
  const afgekeurd = new Set<PmzItem>()
  const past = (it: PmzItem) => !gekozen.includes(it) && !afgekeurd.has(it) && it.concepten.every((c) => (perConcept.get(c) ?? 0) < MAX_PER_CONCEPT)
  const neem = (it: PmzItem) => {
    if (!geldig(it)) { afgekeurd.add(it); return }
    gekozen.push(it)
    for (const c of it.concepten) perConcept.set(c, (perConcept.get(c) ?? 0) + 1)
  }
  // gewogen trekking: klassiekers vaker
  const trek = (l: PmzItem[]) => {
    const w = l.map((it) => (it.klassieker ? KLASSIEKER_FACTOR : 1))
    let r = rng() * w.reduce((s, x) => s + x, 0)
    for (let i = 0; i < l.length; i++) if ((r -= w[i]) <= 0) return l[i]
    return l[l.length - 1]
  }
  for (const h of hs) {
    for (let k = 0; gekozen.filter((it) => it.hoofdstuk === h).length < doel[h] && k < doel[h] + 20; k++) {
      const kand = shuffle(pool.filter((it) => it.hoofdstuk === h && past(it)), rng)
      if (!kand.length) break
      neem(trek(kand))
    }
  }
  // tekort (te weinig vragen in een hoofdstuk): aanvullen uit de rest
  for (let k = 0; gekozen.length < n && k < n + 50; k++) {
    const kand = pool.filter(past)
    if (!kand.length) break
    neem(trek(shuffle(kand, rng)))
  }
  return shuffle(gekozen, rng)
}

/** Een gewone meerkeuzevraag (een kaart met varianten kan ook een tabel- of sorteervariant geven). */
const isMC = (v: Vraag) => v.vorm === 'mc' && (v.opties?.length ?? 0) >= OPTIES && v.juisteIds?.length === 1

export function bouwExamen(n: number, rng: Rng, hoofdstukken: number[] | null = null): ExamenVraag[] {
  const gemaakt = new Map<PmzItem, Vraag>()
  const geldig = (item: PmzItem) => {
    let v = item.maak(rng)
    for (let k = 0; k < 8 && !isMC(v); k++) v = item.maak(rng)
    if (isMC(v)) gemaakt.set(item, naarVierOpties(v, rng))
    return isMC(v)
  }
  return kiesItems(n, rng, hoofdstukken, ITEMS, geldig).map((item) => ({ item, vraag: gemaakt.get(item)! }))
}
