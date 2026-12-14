// De samenvatting (uit scripts/adem/extract.mjs) en hulpfuncties om erin te zoeken.
import type { Blok, Hoofdstuk, Sectie } from '../nefro/inhoud'
import ruw from './inhoud/samenvatting.json'

export type { Blok, Hoofdstuk, Sectie }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk }
/** AD0 inleiding, AD1–AD15 de leerstof, AD16 oefenvragen, AD17 wat niet verwerkt is */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN]
export const nummer = (code: string) => Number(code.slice(2))
export const LEERSTOF = HOOFDSTUKKEN.filter((h) => { const n = nummer(h.id); return n >= 1 && n <= 15 })
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))

/** "AD3" → "H3"; de inleiding en de slotdelen hebben geen nummer */
export const kort = (code: string) => (nummer(code) >= 1 && nummer(code) <= 15 ? `H${nummer(code)}` : '')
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
