// De samenvatting (uit scripts/nefro/extract.mjs) en hulpfuncties om erin te zoeken.
import ruw from './inhoud/samenvatting.json'

export type Blok =
  | { t: 'p' | 'kop4' | 'formule'; tekst: string }
  | { t: 'ul' | 'ol'; items: string[]; start?: number }
  | { t: 'tabel'; rijen: string[][] }
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string }

export type Sectie = { id: string; titel: string; /** tussenkop(pen) zonder eigen tekst waar deze sectie onder valt */ groep?: string; blokken: Blok[] }
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk }
/** NU0 inleiding, NU1–NU12 de leerstof, NU13 oefenvragen, NU14 wat niet verwerkt is */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN]
export const LEERSTOF = HOOFDSTUKKEN.filter((h) => { const n = Number(h.id.slice(2)); return n >= 1 && n <= 12 })
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))

export const nummer = (code: string) => Number(code.slice(2))
/** "NU3" → "H3"; de inleiding en de slotdelen hebben geen nummer */
export const kort = (code: string) => (nummer(code) >= 1 && nummer(code) <= 12 ? `H${nummer(code)}` : '')
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id
export const hoofdstukTitel = (code: string) => HOOFDSTUKKEN.find((h) => h.id === code)?.titel ?? code

export const plat = (t: string) => t.replace(/\*/g, '')
export const fragmenten = (b: Blok): string[] =>
  'items' in b ? b.items : 'rijen' in b ? b.rijen.map((r) => r.join(' · ')) : 'bijschrift' in b ? [b.bijschrift] : b.t === 'formule' ? [] : [b.tekst]
export const zinnen = (t: string) => t.split(/(?<=[.!?])\s+(?=[*(]*[A-Z0-9ΔαβÀ-Þ])/).filter(Boolean)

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
