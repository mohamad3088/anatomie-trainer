// De samenvatting van Oncologie (uit scripts/onco/extract_samenvatting.py) en hulpfuncties om erin te zoeken.
import ruw from './inhoud/samenvatting.json'

/** Markers uit de samenvatting: (les) = mondeling gezegd, (dia), (aanvulling) = buiten de cursus, (studietip), letop, ezelsbruggetje. */
export type Marker = 'les' | 'dia' | 'aanvulling' | 'studietip' | 'werkzitting' | 'concept-check' | 'proefexamen' | 'letop' | 'ezelsbruggetje'

type Basis = { /** markers in dit blok */ m?: Marker[] }
export type Blok =
  | (Basis & { t: 'p' | 'kop4'; tekst: string })
  | { t: 'formule'; tekst: string; tex?: boolean }
  | (Basis & { t: 'ul' | 'ol'; items: string[]; start?: number; /** markers per item */ im?: Marker[][] })
  | (Basis & { t: 'tabel'; rijen: string[][]; im?: Marker[][] })
  | { t: 'figuur'; bestand: string; bijschrift: string; bron: string }
  | (Basis & { t: 'callout'; soort: 'letop' | 'ezelsbruggetje'; tekst: string })

export type Sectie = { id: string; titel: string; /** de ###-kop waar deze ####-sectie onder valt */ groep?: string; blokken: Blok[] }
export type Hoofdstuk = { id: string; titel: string; secties: Sectie[] }

const data = ruw as unknown as { hoofdstukken: Hoofdstuk[]; grotelijn: Hoofdstuk; oefenvragen: Hoofdstuk; nietverwerkt: Hoofdstuk }
/** ON0 inleiding, ON1–ON10 de leerstof */
export const HOOFDSTUKKEN = data.hoofdstukken
export const GROTE_LIJN = data.grotelijn
export const OEFENVRAGEN = data.oefenvragen
export const NIET_VERWERKT = data.nietverwerkt
export const ALLE_DELEN = [...HOOFDSTUKKEN, GROTE_LIJN, OEFENVRAGEN, NIET_VERWERKT]
export const nummer = (code: string) => (/^ON\d+$/.test(code) ? Number(code.slice(2)) : 0)
export const LEERSTOF = HOOFDSTUKKEN.filter((h) => nummer(h.id) >= 1)
export const SECTIES = new Map<string, Sectie>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, s] as [string, Sectie])))
export const HOOFDSTUK_VAN_SECTIE = new Map<string, string>(ALLE_DELEN.flatMap((h) => h.secties.map((s) => [s.id, h.id] as [string, string])))

/** "ON3" → "H3"; de inleiding en de slotdelen hebben geen nummer */
export const kort = (code: string) => (nummer(code) >= 1 ? `H${nummer(code)}` : '')
export const sectieTitel = (id: string) => SECTIES.get(id)?.titel ?? id
export const hoofdstukTitel = (code: string) => HOOFDSTUKKEN.find((h) => h.id === code)?.titel ?? code

/** Docent per hoofdstuk (FORMAAT.md): Schöffski H1–H2, Smeets H3/H6/H9, Pirenne H4–H5, Lambrecht H7 en H10 (beeldvorming), Clement H8. */
export const DOCENTEN = ['Schöffski', 'Smeets', 'Pirenne', 'Lambrecht', 'Clement'] as const
export type Docent = (typeof DOCENTEN)[number]
export const DOCENT_VAN: Record<number, Docent> = { 1: 'Schöffski', 2: 'Schöffski', 3: 'Smeets', 4: 'Pirenne', 5: 'Pirenne', 6: 'Smeets', 7: 'Lambrecht', 8: 'Clement', 9: 'Smeets', 10: 'Lambrecht' }
export const docentVan = (hoofdstuk: number): Docent => DOCENT_VAN[hoofdstuk] ?? 'Smeets'
export const hoofdstukkenVan = (d: Docent) => Object.entries(DOCENT_VAN).filter(([, x]) => x === d).map(([h]) => Number(h))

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

/** Hoofdstuknummer van een sectie-id ("on5-…" → 5). */
export const hoofdstukVanSectie = (sectie: string) => nummer(HOOFDSTUK_VAN_SECTIE.get(sectie) ?? '')

const norm = (t: string) => plat(t).replace(/\([^)]*\)/g, '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9α-ω]+/g, ' ').trim()
/** Zoek de sectie bij een kopnaam uit de vragenbank (exacte kop van een ###- of ####-kop). */
export function sectieBijKop(hoofdstuk: number, kop: string): string | undefined {
  const h = HOOFDSTUKKEN.find((x) => nummer(x.id) === hoofdstuk)
  if (!h) return undefined
  const k = norm(kop)
  const exact = h.secties.find((s) => norm(s.titel) === k)?.id ?? h.secties.find((s) => s.groep && norm(s.groep) === k)?.id
  if (exact || k.length < 5) return exact
  // een ingekorte kop ("Hallmark 1"): de enige sectie waarvan de titel ermee begint
  const begin = h.secties.filter((s) => norm(s.titel).startsWith(k))
  return begin.length === 1 ? begin[0].id : undefined
}
