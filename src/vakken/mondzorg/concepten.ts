// De concepttags van Preventieve mondzorg (FSRS plant per concept, zoals biostatistiek: alleen `pm:concept:<slug>`
// heeft een schema). Bron: `../tandheelkunde/Preventieve mondzorg/vragen/concepten.json`, door `scripts/pmz/import.mjs`
// geschreven naar `inhoud/concepten.json`. Een slug nooit hernoemen: de voortgang hangt eraan.
import lijst from './inhoud/concepten.json'
import { HOOFDSTUKKEN, nummer } from './inhoud'

export type Concept = { slug: string; naam: string; hoofdstuk: string }
export const CONCEPTEN: Concept[] = lijst as Concept[]
export const CONCEPT = new Map(CONCEPTEN.map((c) => [c.slug, c]))
export const conceptKaartId = (slug: string) => `pm:concept:${slug}`
export const conceptNaam = (slug: string) => CONCEPT.get(slug)?.naam ?? slug
export const conceptHoofdstuk = (slug: string) => nummer(CONCEPT.get(slug)?.hoofdstuk ?? '')

/** Omvang van elk hoofdstuk in de samenvatting (tekens), als aandeel: het hoofdstukgewicht voor planning en examen. */
export const HOOFDSTUK_GEWICHT: Record<number, number> = (() => {
  const omvang = HOOFDSTUKKEN.filter((h) => nummer(h.id) >= 1).map((h) => [nummer(h.id), JSON.stringify(h.secties).length] as const)
  const totaal = omvang.reduce((s, [, n]) => s + n, 0)
  return Object.fromEntries(omvang.map(([h, n]) => [h, n / totaal]))
})()
