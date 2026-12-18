// Onderwerpen die op oude examens terugkomen, uit het machineleesbare blok van EXAMENANALYSE_MONDZORG.md
// (scripts/pmz/import.mjs schrijft inhoud/klassiekers.json). De proefexamensamenstelling gebruikt dit.
import ruw from './inhoud/klassiekers.json'
import ruwOud from './inhoud/oudexamen.json'
import { HOOFDSTUK_VAN_SECTIE } from './inhoud'

export type Klassieker = { slug: string; naam: string; aantal: number; aantalJaren: number; laatsteJaar: string }
export const KLASSIEKERS = (ruw as Klassieker[]).slice().sort((a, b) => b.aantal - a.aantal)
const PER_SLUG = new Map(KLASSIEKERS.map((k) => [k.slug, k]))
export const klassiekerVan = (onderwerp: string) => PER_SLUG.get(onderwerp)
/** klassieker = kwam in minstens 2 zittingen terug */
export const isKlassieker = (onderwerp: string, minimum = 2) => (PER_SLUG.get(onderwerp)?.aantal ?? 0) >= minimum

/** Per hoofdstuk (PM<n>) de onderwerpen met hoe vaak ze terugkwamen, uit de oude examenvragen. */
export const KLASSIEKERS_PER_HOOFDSTUK: Record<string, Klassieker[]> = (() => {
  const uit: Record<string, Klassieker[]> = {}
  for (const v of ruwOud as { onderwerp: string; hoofdstuk: string; sectie: string }[]) {
    const h = /^PM\d+$/.test(v.hoofdstuk) ? v.hoofdstuk : HOOFDSTUK_VAN_SECTIE.get(v.sectie) ?? 'PM0'
    const k = PER_SLUG.get(v.onderwerp)
    if (!k) continue
    uit[h] = uit[h] ?? []
    if (!uit[h].includes(k)) uit[h].push(k)
  }
  for (const l of Object.values(uit)) l.sort((a, b) => b.aantal - a.aantal)
  return uit
})()
