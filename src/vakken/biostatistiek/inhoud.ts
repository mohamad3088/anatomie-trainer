// De samenvatting (uit scripts/biostat/extract_samenvatting.py) en hulpfuncties om erin te zoeken.
import type { Blok, Hoofdstuk, Sectie } from '../nefro/inhoud'
import { CONCEPTEN, type Concept } from './concepten'
import ruw from './inhoud/samenvatting.json'

export type { Blok, Hoofdstuk, Sectie }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk }
/** BS0 inleiding, BS1–BS13 de leerstof, BS14 oefenvragen, BS15 wat niet verwerkt is */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN]
export const nummer = (code: string) => Number(code.slice(2))
export const LEERSTOF = HOOFDSTUKKEN.filter((h) => { const n = nummer(h.id); return n >= 1 && n <= 13 })
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))

/** "BS3" → "H3"; de inleiding en de slotdelen hebben geen nummer */
export const kort = (code: string) => (nummer(code) >= 1 && nummer(code) <= 13 ? `H${nummer(code)}` : '')
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id
export const hoofdstukTitel = (nr: number) => HOOFDSTUKKEN.find((h) => h.id === `BS${nr}`)?.titel ?? `H${nr}`

export const plat = (t: string) => t.replace(/\*/g, '')
export const fragmenten = (b: Blok): string[] =>
  'items' in b ? b.items : 'rijen' in b ? b.rijen.map((r) => r.join(' · ')) : 'bijschrift' in b ? [b.bijschrift] : b.t === 'formule' ? [] : [b.tekst]
export const zinnen = (t: string) => t.split(/(?<=[.!?])\s+(?=[*(]*[A-Z0-9ΔαβÀ-Þ])/).filter(Boolean)

/** Kopnaam vergelijken zonder opmaak, hoofdletters en leestekens aan de rand. */
const norm = (t: string) => plat(t).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').replace(/^[\s#]+|[\s.:]+$/g, '')

/** Sectie-id bij een kopnaam (### of ####) van een hoofdstuk; null als de kop niet bestaat. */
export function sectieBijKop(hoofdstuk: number, kop: string): string | null {
  const h = HOOFDSTUKKEN.find((x) => x.id === `BS${hoofdstuk}`)
  if (!h) return null
  const doel = norm(kop)
  const direct = h.secties.find((s) => norm(s.titel) === doel)
  if (direct) return direct.id
  return h.secties.find((s) => s.blokken.some((b) => b.t === 'kop4' && norm(b.tekst) === doel))?.id ?? null
}

/** Zoals sectieBijKop, met de eerste sectie van het hoofdstuk als vangnet. */
export const sectieVoor = (hoofdstuk: number, kop: string) => sectieBijKop(hoofdstuk, kop) ?? HOOFDSTUKKEN.find((x) => x.id === `BS${hoofdstuk}`)!.secties[0].id

export const conceptSectie = (c: Concept) => sectieVoor(CONCEPTEN[c].hoofdstuk, CONCEPTEN[c].sectie)

export function zoek(vraag: string, max = 60): { sectie: string; zin: string }[] {
  const q = vraag.trim().toLowerCase()
  if (q.length < 2) return []
  const uit: { sectie: string; zin: string }[] = []
  for (const h of ALLE_DELEN)
    for (const s of h.secties)
      for (const f of s.blokken.flatMap(fragmenten))
        for (const z of zinnen(f)) {
          const p = plat(z).trim()
          if (p.toLowerCase().includes(q)) uit.push({ sectie: s.id, zin: p })
          if (uit.length >= max) return uit
        }
  return uit
}
