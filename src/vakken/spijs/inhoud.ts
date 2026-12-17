// De samenvatting (uit scripts/spijs/extract_samenvatting.py) en hulpfuncties om erin te zoeken.
import ruw from './inhoud/samenvatting.json'

type Basis = { m?: string[] }
export type Blok =
  | (Basis & { t: 'p' | 'kop4'; tekst: string })
  | { t: 'formule'; tekst: string; tex?: boolean }
  | (Basis & { t: 'ul' | 'ol'; items: string[]; start?: number; im?: string[][] })
  | (Basis & { t: 'tabel'; rijen: string[][]; im?: string[][] })
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | (Basis & { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string; /** "SP18-LO3" bij Let op-kaders */ lo?: string })
/** `kop` = de oorspronkelijke kop als er een markering in stond (bv. "Casuïstiek *(les)*"), `m` = die markering */
export type Sectie = { id: string; titel: string; groep?: string; kop?: string; m?: string[]; blokken: Blok[] }
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk; oefenvragen: Hoofdstuk; nietverwerkt: Hoofdstuk }
/** SP0 inleiding, SP1–SP24 de leerstof; SPZ1–SPZ3 grote lijn, oefenvragen, niet verwerkt */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const OEFENVRAGEN = data.oefenvragen
export const NIET_VERWERKT = data.nietverwerkt
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN, OEFENVRAGEN, NIET_VERWERKT]
export const nummer = (code: string) => (/^SP\d+$/.test(code) ? Number(code.slice(2)) : -1)
export const LEERSTOF = HOOFDSTUKKEN.filter((h) => nummer(h.id) >= 1)
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))
export const HOOFDSTUK_VAN_SECTIE = new Map<string, string>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, h.id] as [string, string])))

export const kort = (code: string) => (nummer(code) >= 1 ? `H${nummer(code)}` : '')
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id
export const hoofdstukTitel = (nr: number) => HOOFDSTUKKEN.find((h) => h.id === `SP${nr}`)?.titel ?? `H${nr}`

export const plat = (t: string) => t.replace(/\*/g, '')

/** Docent per hoofdstuk (vragen/FORMAAT.md); H6 ook Ferrante (klinisch college IBD). */
export const DOCENTEN = ['Tack', 'Topal', "D'Hoore", 'Ferrante', 'De Hertogh', 'Demedts', 'Konijn', 'Laleman', 'Roskams'] as const
export type Docent = (typeof DOCENTEN)[number]
const DOCENT_PER_H: Record<number, Docent> = {
  1: 'Tack', 2: 'Tack', 4: 'Tack', 5: 'Tack', 3: 'Topal', 21: 'Topal', 23: 'Topal', 6: "D'Hoore", 7: "D'Hoore", 8: "D'Hoore", 9: "D'Hoore", 10: "D'Hoore", 11: "D'Hoore", 12: "D'Hoore",
  13: 'De Hertogh', 14: 'Demedts', 15: 'Konijn', 24: 'Konijn', 16: 'Laleman', 17: 'Laleman', 18: 'Laleman', 19: 'Laleman', 22: 'Laleman', 20: 'Roskams',
}
export const docentVan = (h: number): Docent | '' => DOCENT_PER_H[h] ?? ''
export const fragmenten = (b: Blok): string[] =>
  'items' in b ? b.items : 'rijen' in b ? b.rijen.map((r) => r.join(' · ')) : 'bijschrift' in b ? [b.bijschrift] : b.t === 'formule' ? [] : [b.tekst]
export const zinnen = (t: string) => t.split(/(?<=[.!?])\s+(?=[*(]*[A-Z0-9ΔαβÀ-Þ])/).filter(Boolean)

const norm = (t: string) => plat(t.replace(/\*\([^()]*\)\*/g, '')).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').replace(/^[\s#]+|[\s.:]+$/g, '')

/** Sectie-id bij een kop (### of ####) van een hoofdstuk; null als de kop niet bestaat. */
export function sectieBijKop(hoofdstuk: number, kop: string): string | null {
  const h = HOOFDSTUKKEN.find((x) => x.id === `SP${hoofdstuk}`)
  if (!h) return null
  const doel = norm(kop)
  const direct = h.secties.find((s) => norm(s.titel) === doel) ?? h.secties.find((s) => s.groep && norm(s.groep) === doel)
  if (direct) return direct.id
  return h.secties.find((s) => s.blokken.some((b) => b.t === 'kop4' && norm(b.tekst) === doel))?.id ?? null
}
/** Zoals sectieBijKop, met de eerste sectie van het hoofdstuk als vangnet. */
export const sectieVoor = (hoofdstuk: number, kop: string) => sectieBijKop(hoofdstuk, kop) ?? HOOFDSTUKKEN.find((x) => x.id === `SP${hoofdstuk}`)!.secties[0].id

/** Alle "Let op"-kaders: SP<n>-LO<k> → sectie en tekst. */
export const LETOPS = new Map<string, { sectie: string; tekst: string }>(
  HOOFDSTUKKEN.flatMap((h) => h.secties.flatMap((s) => s.blokken.flatMap((b) => (b.t === 'callout' && b.lo ? [[b.lo, { sectie: s.id, tekst: b.tekst }] as [string, { sectie: string; tekst: string }]] : [])))),
)

/** Het eerste ezelsbruggetje in een sectie (getoond na twee keer fout op hetzelfde concept). */
export const ezelsbrugVan = (sectie: string) => {
  const b = SECTIES.get(sectie)?.blokken.find((x) => x.t === 'callout' && x.soort === 'ezelsbruggetje')
  return b && b.t === 'callout' ? b.tekst : undefined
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
