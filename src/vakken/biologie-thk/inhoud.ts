// Biologie THK: de samenvatting (uit scripts/thkbio/extract_samenvatting.py) en hulpfuncties om erin te zoeken.
import ruw from './inhoud/samenvatting.json'

type Basis = { m?: string[] }
export type Blok =
  | (Basis & { t: 'p' | 'kop4'; tekst: string })
  | { t: 'formule'; tekst: string; tex?: boolean }
  | (Basis & { t: 'ul' | 'ol'; items: string[]; start?: number; im?: string[][] })
  | (Basis & { t: 'tabel'; rijen: string[][]; im?: string[][] })
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | (Basis & { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string; /** "BT4-LO3" bij Let op-kaders */ lo?: string })
/** `kop` = de oorspronkelijke kop als er een markering in stond, `m` = die markering */
export type Sectie = { id: string; titel: string; groep?: string; kop?: string; m?: string[]; blokken: Blok[] }
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk; oefenvragen: Hoofdstuk; nietverwerkt: Hoofdstuk }
/** BT0 inleiding (alleen lezen), BT1–BT11 de leerstof; BTZ1–BTZ3 grote lijn, oefenvragen, niet verwerkt */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const OEFENVRAGEN = data.oefenvragen
export const NIET_VERWERKT = data.nietverwerkt
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN, OEFENVRAGEN, NIET_VERWERKT]
export const nummer = (code: string) => (/^BT\d+$/.test(code) ? Number(code.slice(2)) : -1)
export const LEERSTOF = HOOFDSTUKKEN.filter((h) => nummer(h.id) >= 1)
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))
export const HOOFDSTUK_VAN_SECTIE = new Map<string, string>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, h.id] as [string, string])))

export const kort = (code: string) => (nummer(code) >= 1 ? `H${nummer(code)}` : '')
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id

/** Zonder ** en * (opmaak) */
export const plat = (t: string) => t.replace(/\*/g, '')

export const fragmenten = (b: Blok): string[] =>
  'items' in b ? b.items : 'rijen' in b ? b.rijen.map((r) => r.join(' · ')) : 'bijschrift' in b ? [b.bijschrift] : b.t === 'formule' ? [] : [b.tekst]
export const zinnen = (t: string) => t.split(/(?<=[.!?])\s+(?=[*(]*[A-Z0-9ΔαβÀ-Þ])/).filter(Boolean)

/** Platte tekst van een sectie (zonder opmaak, witruimte samengevoegd): om te controleren dat een citaat er echt in staat. */
export function sectieTekst(id: string): string {
  const s = SECTIES.get(id)
  if (!s) return ''
  return plat(s.blokken.flatMap((b) => (b.t === 'tabel' ? b.rijen.flat() : fragmenten(b))).join(' ')).replace(/\s+/g, ' ')
}

/** Alle "Let op"-kaders: BT<n>-LO<k> → sectie en tekst. */
export const LETOPS = new Map<string, { sectie: string; tekst: string }>(
  HOOFDSTUKKEN.flatMap((h) => h.secties.flatMap((s) => s.blokken.flatMap((b) => (b.t === 'callout' && b.lo ? [[b.lo, { sectie: s.id, tekst: b.tekst }] as [string, { sectie: string; tekst: string }]] : [])))),
)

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
