// De samenvatting H0–H6 + Z1 (uit scripts/morf/extract_samenvatting.py) en hulpfuncties om erin te zoeken.
import ruw from './inhoud/samenvatting.json'

type Basis = { m?: string[] }
export type Blok =
  | (Basis & { t: 'p' | 'kop4'; tekst: string })
  | { t: 'formule'; tekst: string; tex?: boolean }
  | (Basis & { t: 'ul' | 'ol'; items: string[]; start?: number; im?: string[][] })
  | (Basis & { t: 'tabel'; rijen: string[][]; im?: string[][] })
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | (Basis & { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string; /** "MO6-LO3" bij Let op-kaders */ lo?: string })
/** `kop` = de oorspronkelijke kop als er een markering in stond, `m` = die markering */
export type Sectie = { id: string; titel: string; groep?: string; kop?: string; m?: string[]; blokken: Blok[] }
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk }
/** MO0 inleiding en examen, MO1–MO6 de leerstof; MOZ1 de grote lijn */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN: Hoofdstuk = { ...data.grotelijn, titel: data.grotelijn.titel.replace(/^Z\d:\s*/, '') }
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN]
export const nummer = (code: string) => (/^MO\d+$/.test(code) ? Number(code.slice(2)) : -1)
export const LEERSTOF = HOOFDSTUKKEN.filter((h) => nummer(h.id) >= 1)
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))
export const HOOFDSTUK_VAN_SECTIE = new Map<string, string>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, h.id] as [string, string])))

export const kort = (code: string) => (nummer(code) >= 0 ? `H${nummer(code)}` : code === 'MOZ1' ? 'Z1' : '')
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id
export const plat = (t: string) => t.replace(/\*/g, '')

export const fragmenten = (b: Blok): string[] =>
  'items' in b ? b.items : 'rijen' in b ? b.rijen.map((r) => r.join(' · ')) : 'bijschrift' in b ? [b.bijschrift] : b.t === 'formule' ? [] : [b.tekst]
export const zinnen = (t: string) => t.split(/(?<=[.!?])\s+(?=[*(]*[A-Z0-9ΔαβÀ-Þ])/).filter(Boolean)

/** Alle figuren in de tekst (bestandsnamen in public/figs-morf/fig/). */
export const FIGUREN = ALLE_DELEN.flatMap((h) => h.secties.flatMap((s) => s.blokken.flatMap((b) => (b.t === 'figuur' ? [b.bestand] : []))))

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
