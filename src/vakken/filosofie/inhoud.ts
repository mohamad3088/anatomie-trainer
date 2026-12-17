// De samenvatting (uit scripts/filo/extract_samenvatting.py) en hulpfuncties om erin te zoeken (zelfde opbouw als zorgtraject/inhoud.ts).
// Elke ###-kop is een sectie (fi<H>-<slug>); een ####-kop is een tussenkop (`kop4`) binnen die sectie.
import ruw from './inhoud/samenvatting.json'

type Basis = { m?: string[] }
export type Blok =
  | (Basis & { t: 'p' | 'kop4'; tekst: string })
  | { t: 'formule'; tekst: string; tex?: boolean }
  | (Basis & { t: 'ul' | 'ol'; items: string[]; start?: number; im?: string[][] })
  | (Basis & { t: 'tabel'; rijen: string[][]; im?: string[][] })
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | (Basis & { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string; /** "FI4-LO2" bij Let op-kaders */ lo?: string })
export type Sectie = { id: string; titel: string; blokken: Blok[] }
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk; oefenvragen: Hoofdstuk; nietverwerkt: Hoofdstuk }
/** FI0 vak en examen, FI1–FI11 de leerstof; FIZ1–FIZ3 grote lijn, oefenvragen (Z2), niet verwerkt */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const OEFENVRAGEN = data.oefenvragen
export const NIET_VERWERKT = data.nietverwerkt
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN, OEFENVRAGEN, NIET_VERWERKT]
export const nummer = (code: string) => (/^FI\d+$/.test(code) ? Number(code.slice(2)) : -1)
/** FI1–FI11: de leerstof van de dagelijkse sessie (FI0 = vak en examen: wel lezen en oefenen, niet in de sessie) */
export const LEERSTOF = HOOFDSTUKKEN.filter((h) => nummer(h.id) >= 1)
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))
export const HOOFDSTUK_VAN_SECTIE = new Map<string, string>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, h.id] as [string, string])))

export const kort = (code: string) => (nummer(code) >= 0 ? `H${nummer(code)}` : '')
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id

export const plat = (t: string) => t.replace(/\*/g, '')
export const fragmenten = (b: Blok): string[] =>
  'items' in b ? b.items : 'rijen' in b ? b.rijen.map((r) => r.join(' · ')) : 'bijschrift' in b ? [b.bijschrift] : b.t === 'formule' ? [] : [b.tekst]
export const zinnen = (t: string) => t.split(/(?<=[.!?])\s+(?=[*("]*[A-Z0-9À-Þ])/).filter(Boolean)

// herkomstmarkeringen zoals *(les)* of *(oud examen)* tellen niet mee bij het zoeken op een kop
const MERK = /\*\((?:les|dia|aanvulling|oud examen)\b[^()*]*\)\*/gi
const norm = (t: string) => plat(t.replace(MERK, '')).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').replace(/^[\s#]+|[\s.:]+$/g, '')

/** Sectie-id bij een kop (### of ####) van hoofdstuk H<n>, zoals in `bron: "H5 › 3. Karl Popper en falsificatie"`; null als de kop niet bestaat. */
export function sectieBijKop(hoofdstuk: number, kop: string): string | null {
  const h = HOOFDSTUKKEN.find((x) => x.id === `FI${hoofdstuk}`)
  if (!h) return null
  const doel = norm(kop)
  const direct = h.secties.find((s) => norm(s.titel) === doel)
  if (direct) return direct.id
  return h.secties.find((s) => s.blokken.some((b) => b.t === 'kop4' && norm(b.tekst) === doel))?.id ?? null
}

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
