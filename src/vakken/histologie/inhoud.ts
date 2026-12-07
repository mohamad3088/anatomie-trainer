// De samenvatting (uit scripts/histo/extract_samenvatting.py) en hulpfuncties om erin te zoeken.
import ruw from './inhoud/samenvatting.json'

export type Blok =
  | { t: 'p' | 'kop4'; tekst: string }
  | { t: 'ul' | 'ol'; items: string[]; start?: number }
  | { t: 'tabel'; rijen: string[][] }
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string }

export type Sectie = { id: string; titel: string; blokken: Blok[] }
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk; oefenvragen: Hoofdstuk; intro: Hoofdstuk }
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const OEFENVRAGEN = data.oefenvragen
export const INTRO = data.intro
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN, OEFENVRAGEN, INTRO]
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))

/** "hs3-…" → 3 */
export const nummerVanSectie = (sectie: string) => Number(/^hs(\d)/.exec(sectie)?.[1] ?? 0)
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id
export const bronVan = (sectie: string) => {
  const n = nummerVanSectie(sectie)
  return n ? `Samenvatting H${n}, “${sectieTitel(sectie)}”` : sectieTitel(sectie)
}

export const plat = (t: string) => t.replace(/\*\*/g, '').replace(/~/g, '')
export const fragmenten = (b: Blok): string[] =>
  'items' in b ? b.items : 'rijen' in b ? b.rijen.map((r) => r.join(' · ')) : 'bijschrift' in b ? [b.bijschrift] : [b.tekst]
export const zinnen = (t: string) => t.split(/(?<=[.!?])\s+(?=[*~(]*[A-Z0-9ΔαβÀ-Þ])/).filter(Boolean)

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
