// De samenvatting Ontleedkunde THK (uit scripts/thk/extract_samenvatting.py) en hulpfuncties om erin te zoeken.
import ruw from './inhoud/samenvatting.json'

type Basis = { m?: string[] }
export type Blok =
  | (Basis & { t: 'p' | 'kop4'; tekst: string })
  | { t: 'formule'; tekst: string; tex?: boolean }
  | (Basis & { t: 'ul' | 'ol'; items: string[]; start?: number; im?: string[][] })
  | (Basis & { t: 'tabel'; rijen: string[][]; im?: string[][] })
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | (Basis & { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string; /** "OK3-LO2" of "OK3-EZ1" */ lo?: string })
export type Sectie = { id: string; titel: string; groep?: string; kop?: string; m?: string[]; blokken: Blok[] }
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk; oefenvragen: Hoofdstuk; nietverwerkt: Hoofdstuk }
/** OK0 inleiding, OK1–OK7 de leerstof; OKZ1–OKZ3 grote lijn, oefenvragen, niet verwerkt */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const OEFENVRAGEN = data.oefenvragen
export const NIET_VERWERKT = data.nietverwerkt
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN, OEFENVRAGEN, NIET_VERWERKT]
export const nummer = (code: string) => (/^OK\d+$/.test(code) ? Number(code.slice(2)) : -1)
export const LEERSTOF = HOOFDSTUKKEN.filter((h) => nummer(h.id) >= 1)
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))
export const HOOFDSTUK_VAN_SECTIE = new Map<string, string>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, h.id] as [string, string])))

export const kort = (code: string) => (nummer(code) >= 1 ? `H${nummer(code)}` : '')
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id
export const hoofdstukTitel = (h: string) => HOOFDSTUKKEN.find((x) => kort(x.id) === h)?.titel ?? h

/** Docent per hoofdstuk (H0 van de samenvatting). */
export const docentVan = (h: number) => (h === 1 || h === 2 ? 'Jacobs' : h >= 3 && h <= 7 ? 'Teughels' : '')
/** Deel van de leerstof: osteologie (H1–H2), myologie (H3–H5), angiologie (H6), neurologie (H7). */
export const DEEL: Record<string, string> = { H1: 'Osteologie', H2: 'Osteologie', H3: 'Myologie', H4: 'Myologie', H5: 'Myologie', H6: 'Angiologie', H7: 'Neurologie' }

export const plat = (t: string) => t.replace(/\*/g, '')
export const fragmenten = (b: Blok): string[] =>
  'items' in b ? b.items : 'rijen' in b ? b.rijen.map((r) => r.join(' · ')) : 'bijschrift' in b ? [b.bijschrift] : b.t === 'formule' ? [] : [b.tekst]
export const zinnen = (t: string) => t.split(/(?<=[.!?])\s+(?=[*(]*[A-Z0-9À-Þ])/).filter(Boolean)

const norm = (t: string) => plat(t.replace(/\*\([^()]*\)\*/g, '')).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').replace(/^[\s#]+|[\s.:]+$/g, '')

/** Sectie-id bij een kop (### of ####) van een hoofdstuk ("H3"); null als de kop niet bestaat. */
export function sectieBijKop(hoofdstuk: string, kop: string): string | null {
  const h = HOOFDSTUKKEN.find((x) => kort(x.id) === hoofdstuk)
  if (!h) return null
  const doel = norm(kop)
  const direct = h.secties.find((s) => norm(s.titel) === doel) ?? h.secties.find((s) => s.groep && norm(s.groep) === doel)
  if (direct) return direct.id
  return h.secties.find((s) => s.blokken.some((b) => b.t === 'kop4' && norm(b.tekst) === doel))?.id ?? null
}

/** "H3 › M. masseter" → sectie-id (of de eerste sectie van het hoofdstuk als vangnet; null als het hoofdstuk niet bestaat). */
export function sectieVanBron(bron: string): string | null {
  const m = /^(H\d)\s*›\s*(.+)$/.exec(bron.trim())
  if (!m) return null
  const kop = m[2].split('›').map((x) => x.trim()).pop()!
  return sectieBijKop(m[1], kop) ?? HOOFDSTUKKEN.find((x) => kort(x.id) === m[1])?.secties[0]?.id ?? null
}

/** Alle callouts (Let op en Ezelsbruggetje): OK<n>-LO<k>/EZ<k> → sectie, soort en tekst. */
export type Callout = { id: string; hoofdstuk: string; sectie: string; soort: 'letop' | 'ezelsbruggetje'; tekst: string }
export const CALLOUTS: Callout[] = HOOFDSTUKKEN.flatMap((h) =>
  h.secties.flatMap((s) => s.blokken.flatMap((b) => (b.t === 'callout' && b.lo ? [{ id: b.lo, hoofdstuk: kort(h.id) || 'H0', sectie: s.id, soort: b.soort, tekst: b.tekst }] : []))),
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
