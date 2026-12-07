// De samenvatting (uit scripts/anat/extract_samenvatting.py) en hulpfuncties om erin te zoeken.
import ruw from './inhoud/samenvatting.json'

export type Blok =
  | { t: 'p' | 'kop4'; tekst: string }
  | { t: 'ul' | 'ol'; items: string[]; start?: number }
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string }

export type Sectie = { id: string; titel: string; blokken: Blok[] }
export type Deel = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Deel[]; grotelijn: Deel }
export const DELEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const ALLE_DELEN = [...DELEN, GROTE_LIJN]
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))
export const deelVan = (sectie: string) => ALLE_DELEN.find((h) => h.secties.some((s) => s.id === sectie))
export const deelLabel = (d: Deel) => (d.id === 'an0' || d.id === 'grotelijn' ? d.titel : `${d.id} · ${d.titel}`)

export const plat = (t: string) => t.replace(/\*\*/g, '').replace(/~/g, '')
export const fragmenten = (b: Blok): string[] => ('items' in b ? b.items : 'bijschrift' in b ? [b.bijschrift] : [b.tekst])
export const zinnen = (t: string) => t.split(/(?<=[.!?])\s+(?=[*~(]*[A-Z0-9À-Þ])/).filter(Boolean)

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
