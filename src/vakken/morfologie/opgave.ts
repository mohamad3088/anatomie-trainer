// Het vraagformaat van Morfologie der tanden (eigen weergave in ui/OpgaveKaart.tsx). Puur.
// Een opgave heeft 4–5 opties met precies één juiste (zelfde regel als vragen.json), een uitleg per foute optie
// (`waarom`) en een bron. `id` van een optie is het label dat in het logboek komt (`lab:<gekozen>@<juist>`):
// bij tandvragen het type-id ("t44"), zodat het rapport verwarringsparen kan tellen.
import type { Rng } from '../../lib/questions'
import { shuffle } from '../../lib/questions'

export const VRAAGSOORTEN = ['herkennen', 'regels', 'doorbraak', 'theorie', 'tekenen'] as const
export type VraagSoort = (typeof VRAAGSOORTEN)[number]
export const SOORT_LABEL: Record<VraagSoort, string> = {
  herkennen: 'Herkennen',
  regels: 'Regels en uitzonderingen',
  doorbraak: 'Doorbraak en leeftijd',
  theorie: 'Theorie en FDI',
  tekenen: 'Tekenen en open vragen',
}

export type Optie = { id: string; tekst: string; juist: boolean; waarom?: string }

export type Opgave = {
  /** kaart-id (mo:…) */
  kaart: string
  soort: VraagSoort
  hoofdstuk: string
  /** korte naam van de generator of de bron ("Bij welke tand…?", "Proefexamen") */
  titel: string
  vraag: string
  opties: Optie[]
  /** algemene uitleg na het antwoord */
  uitleg: string
  bron: string
  /** pad onder public/figs-morf/ */
  beeld?: string
  /** afdekvlakken over verklappende labels (relatief 0–1, vóór spiegeling) */
  maskers?: { x: number; y: number; w: number; h: number }[]
  /** beeld links-rechts gespiegeld tonen */
  gespiegeld?: boolean
  /** SVG-tandenboog bij de vraag */
  boog?: { aanwezig: number[]; inBot?: number[]; labels?: boolean; markeer?: number[] }
  /** klikvraag op het FDI-gebit: het juiste nummer (opties dan leeg) */
  klikGebit?: { gebit: 'definitief' | 'melk'; juist: number }
  tanden: string[]
  teControleren?: boolean
  twijfel?: string
  /** stellingen I en II (getoond boven de opties) */
  stellingen?: string[]
}

/** Opties schudden en nakijken: 4–5, precies één juist, geen dubbele teksten of id's. */
export function maakOpties(juist: Optie, fout: Optie[], rng: Rng, max = 5): Optie[] {
  const gezien = new Set([norm(juist.tekst)])
  const ids = new Set([juist.id])
  const uit: Optie[] = []
  for (const f of fout) {
    if (uit.length >= max - 1) break
    if (gezien.has(norm(f.tekst)) || ids.has(f.id)) continue
    gezien.add(norm(f.tekst))
    ids.add(f.id)
    uit.push({ ...f, juist: false })
  }
  return shuffle([{ ...juist, juist: true }, ...uit], rng)
}

export const norm = (t: string) => t.trim().toLowerCase().replace(/\s+/g, ' ')

/** Is de opgave geldig (4–5 opties, precies één juist, geen dubbele, waarom bij elke foute)? Leeg = in orde. */
export function controleer(o: Opgave): string[] {
  if (o.klikGebit) return o.opties.length ? ['klikvraag met opties'] : []
  const f: string[] = []
  if (o.opties.length < 4 || o.opties.length > 5) f.push(`${o.opties.length} opties`)
  if (o.opties.filter((x) => x.juist).length !== 1) f.push('niet precies één juist')
  if (new Set(o.opties.map((x) => norm(x.tekst))).size !== o.opties.length) f.push('dubbele optietekst')
  if (new Set(o.opties.map((x) => x.id)).size !== o.opties.length) f.push('dubbel optie-id')
  for (const x of o.opties) if (!x.juist && !x.waarom) f.push(`geen waarom bij "${x.tekst}"`)
  if (!o.bron) f.push('geen bron')
  return f
}

export const kies = <T,>(lijst: readonly T[], rng: Rng): T => lijst[Math.floor(rng() * lijst.length)]

/** Hoofdstuk van een tandtype: MO2 snijtanden, MO3 hoektanden, MO4 premolaren, MO5 molaren, MO6 melkgebit. */
export function hoofdstukVanTand(t: { gebit: string; groep: string }): string {
  if (t.gebit === 'melk') return 'MO6'
  return t.groep === 'snijtand' ? 'MO2' : t.groep === 'hoektand' ? 'MO3' : t.groep === 'premolaar' ? 'MO4' : 'MO5'
}
