// De samenvatting van Medische praktijkvoering (uit scripts/mpv/extract_samenvatting.py) en hulpfuncties om erin te zoeken (kopie van zorgtraject/inhoud.ts).
import ruw from './inhoud/samenvatting.json'

type Basis = { m?: string[] }
export type Blok =
  | (Basis & { t: 'p' | 'kop4'; tekst: string })
  | { t: 'formule'; tekst: string; tex?: boolean }
  | (Basis & { t: 'ul' | 'ol'; items: string[]; start?: number; im?: string[][] })
  | (Basis & { t: 'tabel'; rijen: string[][]; im?: string[][] })
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | (Basis & { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string; /** "MP4-LO3" bij Let op-kaders */ lo?: string })
export type Sectie = { id: string; titel: string; groep?: string; blokken: Blok[] }
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk; oefenvragen: Hoofdstuk; nietverwerkt: Hoofdstuk }
/** MP0 inleiding, MP1–MP14 de leerstof; MPZ1–MPZ3 grote lijn, oefenvragen (Z2), niet verwerkt */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const OEFENVRAGEN = data.oefenvragen
export const NIET_VERWERKT = data.nietverwerkt
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN, OEFENVRAGEN, NIET_VERWERKT]
export const nummer = (code: string) => (/^MP\d+$/.test(code) ? Number(code.slice(2)) : -1)
export const LEERSTOF = HOOFDSTUKKEN.filter((h) => nummer(h.id) >= 1)
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))
export const HOOFDSTUK_VAN_SECTIE = new Map<string, string>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, h.id] as [string, string])))

export const kort = (code: string) => (nummer(code) >= 1 ? `H${nummer(code)}` : '')
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id
export const hoofdstukTitel = (nr: number) => HOOFDSTUKKEN.find((h) => h.id === `MP${nr}`)?.titel ?? `H${nr}`

export const plat = (t: string) => t.replace(/\*/g, '')
export const fragmenten = (b: Blok): string[] =>
  'items' in b ? b.items : 'rijen' in b ? b.rijen.map((r) => r.join(' · ')) : 'bijschrift' in b ? [b.bijschrift] : b.t === 'formule' ? [] : [b.tekst]
export const zinnen = (t: string) => t.split(/(?<=[.!?])\s+(?=[*(]*[A-Z0-9ΔαβÀ-Þ])/).filter(Boolean)

// herkomstmarkeringen zoals *(dia, niet besproken in de les)* tellen niet mee: de extractie haalt ze uit de titels
const MERK = /\*\((?:les|dia|aanvulling|werkzitting|concept check|proefexamen|syllabus|formularium|vragenforum|workshop|video|handboek|quiz)\b[^()*]*\)\*/gi
const norm = (t: string) => plat(t.replace(MERK, '')).normalize('NFC').toLowerCase().replace(/\s+/g, ' ').replace(/^[\s#]+|[\s.:]+$/g, '')

/** Sectie-id bij een kop (### of ####) van een hoofdstuk; null als de kop niet bestaat. */
export function sectieBijKop(hoofdstuk: number, kop: string): string | null {
  const h = HOOFDSTUKKEN.find((x) => x.id === `MP${hoofdstuk}`)
  if (!h) return null
  const doel = norm(kop)
  const direct = h.secties.find((s) => norm(s.titel) === doel) ?? h.secties.find((s) => s.groep && norm(s.groep) === doel)
  if (direct) return direct.id
  return h.secties.find((s) => s.blokken.some((b) => b.t === 'kop4' && norm(b.tekst) === doel))?.id ?? null
}
/** Zoals sectieBijKop, met de eerste sectie van het hoofdstuk als vangnet. */
export const sectieVoor = (hoofdstuk: number, kop: string) => sectieBijKop(hoofdstuk, kop) ?? HOOFDSTUKKEN.find((x) => x.id === `MP${hoofdstuk}`)!.secties[0].id

/** Alle "Let op"-kaders: MP<n>-LO<k> → sectie en tekst. */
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
