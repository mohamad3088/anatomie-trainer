// De samenvatting (uit scripts/chem/extract_samenvatting.py, zelfde formaat als celbiologie) en hulpfuncties om erin te zoeken.
// Opmaak in de tekst: **vet**, ~cursief~; herkomstmarkeringen staan er als ~(les)~, ~(dia)~ … in.
import ruw from './inhoud/samenvatting.json'

export type Blok =
  | { t: 'p' | 'kop4'; tekst: string }
  | { t: 'ul' | 'ol'; items: string[]; start?: number }
  | { t: 'tabel'; rijen: string[][] }
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | { t: 'formule'; tekst: string; tex: boolean }
  | { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string }

export type Sectie = { id: string; titel: string; blokken: Blok[] }
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk; oefenvragen: Hoofdstuk; nietverwerkt: Hoofdstuk }
/** CH0 inleiding (examen, bolletjes, markers), CH1–CH8 leerstof; CHZ1–CHZ3 grote lijn, oefenvragen (Z2), niet verwerkt */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const OEFENVRAGEN = data.oefenvragen
export const NIET_VERWERKT = data.nietverwerkt
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN, OEFENVRAGEN, NIET_VERWERKT]
export const nummer = (code: string) => (/^CH\d+$/.test(code) ? Number(code.slice(2)) : -1)
/** CH1–CH8: de leerstof (CH0 = vak en examen: wel lezen, geen vragen) */
export const LEERSTOF = HOOFDSTUKKEN.filter((h) => nummer(h.id) >= 1)
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))
export const HOOFDSTUK_VAN_SECTIE = new Map<string, string>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, h.id] as [string, string])))

export const kort = (code: string) => (nummer(code) >= 0 ? `H${nummer(code)}` : '')
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id
export const hoofdstukTitel = (code: string) => HOOFDSTUKKEN.find((h) => h.id === code)?.titel ?? code

export const plat = (t: string) => t.replace(/\*\*/g, '').replace(/~/g, '')
export const fragmenten = (b: Blok): string[] =>
  'items' in b ? b.items : 'rijen' in b ? b.rijen.map((r) => r.join(' · ')) : 'bijschrift' in b ? [b.bijschrift] : b.t === 'formule' ? [] : [b.tekst]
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
